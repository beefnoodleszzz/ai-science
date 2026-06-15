import fastify from "fastify";
import cors from "@fastify/cors";
import * as path from "path";
import * as fs from "fs/promises";
import * as crypto from "crypto";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { getDb, projects, scripts, scriptSegments, assets, storyboards, storyboardScenes, renderJobs, qaReports, sources, factCards, publishPackages, costLogs } from "@studio/db";
import { createProjectWorkspace, createPublishAssetFiles, importAssetToProject } from "@studio/file-store";
import { canTransition } from "@studio/core";
import type { ProjectStatus, ContentType, PlatformTarget } from "@studio/core";
import { eq, desc, and } from "drizzle-orm";

// AI and rendering package imports
import { MockLLMProvider, MockTTSProvider, OpenAILLMProvider, OpenAITTSProvider, GeminiLLMProvider } from "@studio/ai-providers";
import { generateScript, generateStoryboard } from "@studio/content-engine";
import { splitTextToCues, generateSrt, generateAss } from "@studio/subtitle";
import { generateTTSForSegments, concatAudioFiles, getAudioDuration, normalizeSpeech } from "@studio/audio";
import { runAutoQA, runPublishQA, validatePublishReadiness } from "@studio/qa";
import { extractCoverFrame, renderRemotionVideo, renderQueue, resolveSceneAssetPaths } from "@studio/render-core";
import { assertPublishable, probeMedia } from "@studio/media";

const PORT = 3001;
const WORKSPACE_ROOT = path.resolve(__dirname, "../../../workspace");
const DB_PATH = path.join(WORKSPACE_ROOT, "studio.db");

const app = fastify({ logger: true });

// Declare DB client globally in api
let db: ReturnType<typeof getDb>;

type RenderKind = "preview" | "export";

// Helper to select providers based on request configs
function getLLM(apiKey?: string, model?: string) {
  const key = apiKey || process.env.OPENAI_API_KEY;
  if (key) {
    return new OpenAILLMProvider(key, model || "gpt-4o-mini");
  }
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    return new GeminiLLMProvider(geminiKey, model || "gemini-1.5-flash");
  }
  return new MockLLMProvider();
}

function getTTS(apiKey?: string) {
  const key = apiKey || process.env.OPENAI_API_KEY;
  if (key) {
    return new OpenAITTSProvider(key);
  }
  return new MockTTSProvider();
}

async function enqueueProjectRender(projectId: string, kind: RenderKind) {
  const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
  if (!proj) {
    return { statusCode: 404, body: { error: "Project not found" } };
  }

  const activeScript = db
    .select()
    .from(scripts)
    .where(eq(scripts.projectId, projectId))
    .orderBy(desc(scripts.version))
    .get();

  const storyboard = db
    .select()
    .from(storyboards)
    .where(eq(storyboards.projectId, projectId))
    .orderBy(desc(storyboards.version))
    .get();

  if (!activeScript || !storyboard) {
    return { statusCode: 400, body: { error: "Script and Storyboard must exist before rendering" } };
  }

  let subtitles: any[] = [];
  try {
    const subContent = await fs.readFile(path.join(proj.workspacePath, "subtitles", "subtitle.json"), "utf8");
    subtitles = JSON.parse(subContent);
  } catch {
    subtitles = [];
  }

  const scenesList = db
    .select()
    .from(storyboardScenes)
    .where(eq(storyboardScenes.storyboardId, storyboard.id))
    .orderBy(storyboardScenes.sceneOrder)
    .all();

  const projectAssets = db
    .select()
    .from(assets)
    .where(eq(assets.projectId, projectId))
    .all();
  const scenesWithAssetPaths = resolveSceneAssetPaths(proj.workspacePath, scenesList, projectAssets);

  const voiceAsset = db
    .select()
    .from(assets)
    .where(and(eq(assets.projectId, projectId), eq(assets.type, "voice")))
    .get();

  const voiceAssetPath = voiceAsset ? path.join(proj.workspacePath, voiceAsset.filePath) : "";

  const bgmAsset = db
    .select()
    .from(assets)
    .where(and(eq(assets.projectId, projectId), eq(assets.type, "bgm")))
    .get();
  const bgmAssetPath = bgmAsset ? path.join(proj.workspacePath, bgmAsset.filePath) : "";

  const remotionProps = {
    voiceAudioPath: voiceAssetPath,
    bgmAudioPath: bgmAssetPath,
    subtitles,
    scenes: scenesWithAssetPaths.map((s) => ({
      id: s.id,
      segmentId: s.segmentId,
      order: s.sceneOrder,
      startTime: s.startTime,
      endTime: s.endTime,
      visualType: s.visualType,
      templateId: s.templateId,
      assetPath: s.assetPath,
      layoutConfig: JSON.parse(s.layoutConfig || "{}"),
    })),
  };

  const propsPath = path.join(proj.workspacePath, "storyboard", "remotion_props.json");
  await fs.writeFile(propsPath, JSON.stringify(remotionProps, null, 2), "utf8");

  const renderId = crypto.randomUUID();
  const fileName = kind === "export" ? "final.mp4" : "preview.mp4";
  const outputVideoPath = path.join(proj.workspacePath, "renders", fileName);
  const entryPoint = path.resolve(__dirname, "../../remotion-renderer/src/index.ts");

  db.insert(renderJobs)
    .values({
      id: renderId,
      projectId,
      status: "queued",
      renderType: kind,
      progress: 0,
      outputPath: path.relative(proj.workspacePath, outputVideoPath),
      createdAt: new Date().toISOString(),
    })
    .run();

  app.log.info(`Enqueuing ${kind} Remotion CLI render job...`);
  renderQueue.enqueue({
    id: renderId,
    projectId,
    kind,
    run: async () => {
      db.update(renderJobs)
        .set({ status: "rendering_video", startedAt: new Date().toISOString() })
        .where(eq(renderJobs.id, renderId))
        .run();

      await renderRemotionVideo(
        entryPoint,
        "ScienceVideo",
        propsPath,
        outputVideoPath,
        (progress: number) => {
          db.update(renderJobs)
            .set({
              progress,
              status: progress === 100 ? "completed" : "rendering_video",
              finishedAt: progress === 100 ? new Date().toISOString() : undefined,
            })
            .where(eq(renderJobs.id, renderId))
            .run();
        }
      );

      if (kind === "export") {
        assertPublishable(await probeMedia(outputVideoPath));
        const coversDir = path.join(proj.workspacePath, "covers");
        await fs.mkdir(coversDir, { recursive: true });
        await extractCoverFrame("", outputVideoPath, path.join(coversDir, "cover-a.png"), "00:00:01");
        await extractCoverFrame("", outputVideoPath, path.join(coversDir, "cover-b.png"), "00:00:03");
      }

      db.update(projects)
        .set({ status: kind === "export" ? "exported" : "rendered", updatedAt: new Date().toISOString() })
        .where(eq(projects.id, projectId))
        .run();
    }
  }).catch((err: Error) => {
    db.update(renderJobs)
      .set({ status: "failed", errorMessage: err.message, finishedAt: new Date().toISOString() })
      .where(eq(renderJobs.id, renderId))
      .run();
  });

  return { statusCode: 200, body: { renderJobId: renderId, status: "queued", renderType: kind, outputPath: path.relative(proj.workspacePath, outputVideoPath) } };
}

async function bootstrap() {
  // Ensure workspace directory exists
  await fs.mkdir(WORKSPACE_ROOT, { recursive: true });

  // Initialize DB connection
  db = getDb(DB_PATH);

  // Run migrations with automatic pre-migration backup
  try {
    const migrationsFolder = path.resolve(__dirname, "../../../packages/db/migrations");
    
    try {
      await fs.access(DB_PATH);
      const backupPath = `${DB_PATH}.bak`;
      app.log.info(`Backing up database to ${backupPath}...`);
      await fs.copyFile(DB_PATH, backupPath);
    } catch {
      app.log.info("No database file found to backup, skipping.");
    }

    app.log.info(`Running migrations from: ${migrationsFolder}`);
    migrate(db, { migrationsFolder });
    app.log.info("Migrations completed successfully!");
  } catch (err) {
    app.log.error(err as Error, "Migration execution failed");
  }

  // Register CORS
  await app.register(cors, {
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  });

  // --- API Routes ---

  // 1. GET /projects
  app.get("/projects", async (_request, reply) => {
    try {
      const allProjects = db.select().from(projects).all();
      return allProjects.map((p) => ({
        ...p,
        platformTargets: JSON.parse(p.platformTargets) as PlatformTarget[],
      }));
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 2. GET /projects/:id
  app.get("/projects/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      const proj = db.select().from(projects).where(eq(projects.id, id)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      // Fetch related scripts
      const projectScripts = db.select().from(scripts).where(eq(scripts.projectId, id)).all();
      // Fetch related assets
      const projectAssets = db.select().from(assets).where(eq(assets.projectId, id)).all();
      // Fetch related storyboards
      const projectStoryboards = db.select().from(storyboards).where(eq(storyboards.projectId, id)).all();
      // Fetch render jobs
      const projectRenders = db.select().from(renderJobs).where(eq(renderJobs.projectId, id)).all();
      // Fetch QA reports
      const projectQAs = db.select().from(qaReports).where(eq(qaReports.projectId, id)).all();

      return {
        ...proj,
        platformTargets: JSON.parse(proj.platformTargets) as PlatformTarget[],
        scripts: projectScripts,
        assets: projectAssets.map((a) => ({
          ...a,
          metadata: JSON.parse(a.metadata || "{}"),
        })),
        storyboards: projectStoryboards,
        renders: projectRenders,
        qas: projectQAs,
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 3. POST /projects
  app.post("/projects", async (request, reply) => {
    const body = request.body as {
      title: string;
      contentType: ContentType;
      platformTargets: PlatformTarget[];
      durationTarget: number;
    };

    if (!body.title || !body.contentType) {
      return reply.status(400).send({ error: "Missing required fields" });
    }

    try {
      const id = crypto.randomUUID();
      const dateStr = new Date().toISOString().split("T")[0] || "2026-06-15";
      const slug = `${dateStr}-${body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
      const status: ProjectStatus = "topic_draft";
      
      const projectPath = await createProjectWorkspace(WORKSPACE_ROOT, slug);

      const newProj = {
        id,
        title: body.title,
        slug,
        status,
        contentType: body.contentType,
        platformTargets: JSON.stringify(body.platformTargets || []),
        durationTarget: body.durationTarget || 60,
        workspacePath: projectPath,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      db.insert(projects).values(newProj).run();

      return {
        ...newProj,
        platformTargets: body.platformTargets || [],
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 4. PATCH /projects/:id
  app.patch("/projects/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Partial<{
      title: string;
      contentType: ContentType;
      platformTargets: PlatformTarget[];
      durationTarget: number;
    }>;

    try {
      const proj = db.select().from(projects).where(eq(projects.id, id)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const updates: any = {
        updatedAt: new Date().toISOString(),
      };
      if (body.title !== undefined) updates.title = body.title;
      if (body.contentType !== undefined) updates.contentType = body.contentType;
      if (body.platformTargets !== undefined) updates.platformTargets = JSON.stringify(body.platformTargets);
      if (body.durationTarget !== undefined) updates.durationTarget = body.durationTarget;

      db.update(projects).set(updates).where(eq(projects.id, id)).run();

      const updatedProj = db.select().from(projects).where(eq(projects.id, id)).get();
      return {
        ...updatedProj!,
        platformTargets: JSON.parse(updatedProj!.platformTargets),
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 5. POST /projects/:id/status
  app.post("/projects/:id/status", async (request, reply) => {
    const { id } = request.params as { id: string };
    const { status: targetStatus } = request.body as { status: ProjectStatus };

    try {
      const proj = db.select().from(projects).where(eq(projects.id, id)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const currentStatus = proj.status as ProjectStatus;
      if (!canTransition(currentStatus, targetStatus)) {
        return reply.status(400).send({
          error: `Invalid status transition from ${currentStatus} to ${targetStatus}`,
        });
      }

      db.update(projects)
        .set({ status: targetStatus, updatedAt: new Date().toISOString() })
        .where(eq(projects.id, id))
        .run();

      return { id, status: targetStatus };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 6. POST /projects/:id/scripts (Manual)
  app.post("/projects/:id/scripts", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const body = request.body as {
      title: string;
      hook: string;
      corePoint: string;
      targetAudience: string;
      tone: "sharp" | "calm" | "excited" | "professional" | "storytelling";
      estimatedDuration: number;
      segments: Array<{
        role: any;
        voiceText: string;
        subtitleText: string;
        visualIntent: string;
        evidenceRequired: boolean;
        sourceIds?: string[];
        estimatedSeconds: number;
        emphasisWords?: string[];
        emotion: any;
      }>;
    };

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const existing = db
        .select()
        .from(scripts)
        .where(eq(scripts.projectId, projectId))
        .orderBy(desc(scripts.version))
        .get();
      const nextVersion = existing ? existing.version + 1 : 1;

      const scriptId = crypto.randomUUID();
      const newScript = {
        id: scriptId,
        projectId,
        version: nextVersion,
        title: body.title || proj.title,
        hook: body.hook || "",
        corePoint: body.corePoint || "",
        targetAudience: body.targetAudience || "",
        tone: body.tone || "professional",
        estimatedDuration: body.estimatedDuration || 60,
        reviewStatus: "draft",
        createdAt: new Date().toISOString(),
      };

      db.insert(scripts).values(newScript).run();

      // Insert segments
      if (body.segments && body.segments.length > 0) {
        for (let i = 0; i < body.segments.length; i++) {
          const seg = body.segments[i]!;
          db.insert(scriptSegments)
            .values({
              id: crypto.randomUUID(),
              scriptId,
              projectId,
              segmentOrder: i + 1,
              role: seg.role,
              voiceText: seg.voiceText,
              subtitleText: seg.subtitleText,
              visualIntent: seg.visualIntent || "",
              evidenceRequired: seg.evidenceRequired || false,
              sourceIds: JSON.stringify(seg.sourceIds || []),
              estimatedSeconds: seg.estimatedSeconds || 10,
              emphasisWords: JSON.stringify(seg.emphasisWords || []),
              emotion: seg.emotion || "neutral",
            })
            .run();
        }
      }

      if (proj.status === "topic_draft" || proj.status === "researching" || proj.status === "research_done") {
        db.update(projects)
          .set({ status: "script_draft", updatedAt: new Date().toISOString() })
          .where(eq(projects.id, projectId))
          .run();
      }

      return { scriptId, version: nextVersion };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 7. GET /projects/:id/scripts
  app.get("/projects/:id/scripts", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    try {
      const activeScript = db
        .select()
        .from(scripts)
        .where(eq(scripts.projectId, projectId))
        .orderBy(desc(scripts.version))
        .get();

      if (!activeScript) {
        return reply.status(404).send({ error: "Script not found for this project" });
      }

      const segments = db
        .select()
        .from(scriptSegments)
        .where(eq(scriptSegments.scriptId, activeScript.id))
        .orderBy(scriptSegments.segmentOrder)
        .all();

      return {
        ...activeScript,
        segments: segments.map((s) => ({
          ...s,
          sourceIds: JSON.parse(s.sourceIds || "[]"),
          emphasisWords: JSON.parse(s.emphasisWords || "[]"),
        })),
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 8. POST /projects/:id/scripts/generate (AI Generation)
  app.post("/projects/:id/scripts/generate", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const { apiKey, model } = (request.body as { apiKey?: string; model?: string }) || {};

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      db.update(projects)
        .set({ status: "researching", updatedAt: new Date().toISOString() })
        .where(eq(projects.id, projectId))
        .run();

      const llm = getLLM(apiKey, model);
      const generated = await generateScript(llm, proj.title, proj.contentType);

      // Log LLM script generation cost
      try {
        const providerName = llm.name || "mock-llm";
        const inputUnits = proj.title.length;
        const outputUnits = JSON.stringify(generated).length;
        const isMock = providerName.includes("mock");
        const rateInput = isMock ? 0 : 0.15 / 1000000;
        const rateOutput = isMock ? 0 : 0.60 / 1000000;
        const estimatedCost = (inputUnits * rateInput) + (outputUnits * rateOutput);

        db.insert(costLogs)
          .values({
            id: crypto.randomUUID(),
            projectId,
            providerName,
            taskType: "llm_script",
            inputUnits,
            outputUnits,
            estimatedCost,
            createdAt: new Date().toISOString(),
          })
          .run();
      } catch (costErr) {
        app.log.error(costErr, "Failed to log LLM script cost");
      }

      const nextVersion = 1;
      const scriptId = crypto.randomUUID();
      db.insert(scripts)
        .values({
          id: scriptId,
          projectId,
          version: nextVersion,
          title: generated.title || proj.title,
          hook: generated.hook || "",
          corePoint: generated.corePoint || "",
          targetAudience: "短视频受众",
          tone: "sharp",
          estimatedDuration: generated.segments.reduce((sum: number, s: any) => sum + (s.estimatedSeconds || 6), 0),
          reviewStatus: "draft",
          createdAt: new Date().toISOString(),
        })
        .run();

      for (let i = 0; i < generated.segments.length; i++) {
        const seg = generated.segments[i]!;
        db.insert(scriptSegments)
          .values({
            id: crypto.randomUUID(),
            scriptId,
            projectId,
            segmentOrder: i + 1,
            role: seg.role,
            voiceText: seg.voiceText,
            subtitleText: seg.subtitleText,
            visualIntent: seg.visualIntent,
            evidenceRequired: seg.evidenceRequired || false,
            sourceIds: JSON.stringify(seg.sourceIds || []),
            estimatedSeconds: seg.estimatedSeconds || 8,
            emphasisWords: JSON.stringify(seg.emphasisWords || []),
            emotion: seg.emotion || "neutral",
          })
          .run();
      }

      db.update(projects)
        .set({ status: "script_draft", updatedAt: new Date().toISOString() })
        .where(eq(projects.id, projectId))
        .run();

      return { scriptId, version: nextVersion };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 9. POST /projects/:id/storyboards/generate
  app.post("/projects/:id/storyboards/generate", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const { apiKey, model } = (request.body as { apiKey?: string; model?: string }) || {};

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const activeScript = db
        .select()
        .from(scripts)
        .where(eq(scripts.projectId, projectId))
        .orderBy(desc(scripts.version))
        .get();

      if (!activeScript) {
        return reply.status(400).send({ error: "Create a script first" });
      }

      const segments = db
        .select()
        .from(scriptSegments)
        .where(eq(scriptSegments.scriptId, activeScript.id))
        .all();

      const llm = getLLM(apiKey, model);
      const generated = await generateStoryboard(llm, JSON.stringify(segments));

      // Log LLM storyboard generation cost
      try {
        const providerName = llm.name || "mock-llm";
        const inputUnits = JSON.stringify(segments).length;
        const outputUnits = JSON.stringify(generated).length;
        const isMock = providerName.includes("mock");
        const rateInput = isMock ? 0 : 0.15 / 1000000;
        const rateOutput = isMock ? 0 : 0.60 / 1000000;
        const estimatedCost = (inputUnits * rateInput) + (outputUnits * rateOutput);

        db.insert(costLogs)
          .values({
            id: crypto.randomUUID(),
            projectId,
            providerName,
            taskType: "llm_storyboard",
            inputUnits,
            outputUnits,
            estimatedCost,
            createdAt: new Date().toISOString(),
          })
          .run();
      } catch (costErr) {
        app.log.error(costErr, "Failed to log LLM storyboard cost");
      }

      const storyboardId = crypto.randomUUID();
      db.insert(storyboards)
        .values({
          id: storyboardId,
          projectId,
          scriptId: activeScript.id,
          version: 1,
          status: "draft",
          createdAt: new Date().toISOString(),
        })
        .run();

      let currentTime = 0;
      for (let i = 0; i < generated.scenes.length; i++) {
        const scene = generated.scenes[i]!;
        const segment = segments.find((s) => s.id === scene.segmentId) || segments[i];
        const sceneDuration = segment ? (segment.estimatedSeconds || 5) : 5;

        db.insert(storyboardScenes)
          .values({
            id: crypto.randomUUID(),
            storyboardId,
            projectId,
            segmentId: scene.segmentId || segment?.id || crypto.randomUUID(),
            sceneOrder: i + 1,
            startTime: currentTime,
            endTime: currentTime + sceneDuration,
            visualType: scene.visualType || "info_card",
            templateId: scene.templateId || "info_card_simple_v1",
            layoutConfig: JSON.stringify(scene.layoutConfig || {}),
            motionConfig: JSON.stringify(scene.motionConfig || {}),
            assetIds: JSON.stringify([]),
          })
          .run();

        currentTime += sceneDuration;
      }

      db.update(projects)
        .set({ status: "storyboard_draft", updatedAt: new Date().toISOString() })
        .where(eq(projects.id, projectId))
        .run();

      return { storyboardId };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 10. POST /projects/:id/audio/generate (Orchestrates TTS, Concatenation, Subtitle Splitting, and ASS/SRT writing)
  app.post("/projects/:id/audio/generate", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const { apiKey, voiceId } = (request.body as { apiKey?: string; voiceId?: string }) || {};

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const activeScript = db
        .select()
        .from(scripts)
        .where(eq(scripts.projectId, projectId))
        .orderBy(desc(scripts.version))
        .get();

      if (!activeScript) {
        return reply.status(400).send({ error: "Create a script first" });
      }

      const segments = db
        .select()
        .from(scriptSegments)
        .where(eq(scriptSegments.scriptId, activeScript.id))
        .orderBy(scriptSegments.segmentOrder)
        .all();

      const tts = getTTS(apiKey);
      const voiceDir = path.join(proj.workspacePath, "audio", "voice");
      
      // Step 1: Synthesize voice for each segment
      app.log.info("Generating segment voice files using TTS...");
      const ttsSegments = segments.map((s) => ({
        id: s.id,
        voiceText: s.voiceText,
        emotion: s.emotion || undefined,
      }));
      const voiceResults = await generateTTSForSegments(tts, ttsSegments, voiceId || "alloy", voiceDir);

      // Log TTS synthesis cost
      try {
        const providerName = tts.name || "mock-tts";
        const totalVoiceText = ttsSegments.map((s) => s.voiceText).join("");
        const inputUnits = totalVoiceText.length;
        const isMock = providerName.includes("mock");
        const rateChar = isMock ? 0 : 15.00 / 1000000;
        const estimatedCost = inputUnits * rateChar;

        db.insert(costLogs)
          .values({
            id: crypto.randomUUID(),
            projectId,
            providerName,
            taskType: "tts",
            inputUnits,
            outputUnits: 0,
            estimatedCost,
            createdAt: new Date().toISOString(),
          })
          .run();
      } catch (costErr) {
        app.log.error(costErr, "Failed to log TTS cost");
      }

      // Step 2: Measure exact duration of each audio segment and update segment values
      app.log.info("Measuring exact durations of audio segments...");
      const finalInputPaths: string[] = [];
      let currentStartTime = 0;
      const allCues: any[] = [];

      for (const voiceRes of voiceResults) {
        const duration = await getAudioDuration("", voiceRes.filePath);
        const seg = segments.find((s) => s.id === voiceRes.segmentId)!;
        
        // Update estimated duration in script_segments
        db.update(scriptSegments)
          .set({ estimatedSeconds: Math.ceil(duration) })
          .where(eq(scriptSegments.id, seg.id))
          .run();

        finalInputPaths.push(voiceRes.filePath);

        // Step 3: Split segment voice text to subtitle cues
        const emphasis = JSON.parse(seg.emphasisWords || "[]");
        const cues = splitTextToCues(seg.subtitleText, currentStartTime, duration, emphasis);
        allCues.push(...cues);

        currentStartTime += duration;
      }

      // Step 4: Merge audio files to mixed/voice_merged.aac and normalize loudness
      const mixedDir = path.join(proj.workspacePath, "audio", "mixed");
      await fs.mkdir(mixedDir, { recursive: true });
      const mergedVoicePath = path.join(mixedDir, "voice_merged.aac");
      const normalizedVoicePath = path.join(mixedDir, "voice_normalized.aac");

      app.log.info("Merging audio segments into single track...");
      await concatAudioFiles("", finalInputPaths, mergedVoicePath);

      app.log.info("Applying EBU R128 loudness normalization to the voice track...");
      await normalizeSpeech(mergedVoicePath, normalizedVoicePath);

      // Register voice track asset
      const assetId = crypto.randomUUID();
      db.insert(assets)
        .values({
          id: assetId,
          projectId,
          type: "voice",
          filePath: path.relative(proj.workspacePath, normalizedVoicePath),
          hash: crypto.createHash("md5").update(normalizedVoicePath).digest("hex"),
          duration: currentStartTime,
          createdAt: new Date().toISOString(),
          metadata: JSON.stringify({}),
        })
        .run();

      // Step 5: Export subtitles (SRT, ASS)
      const subtitlesDir = path.join(proj.workspacePath, "subtitles");
      await fs.mkdir(subtitlesDir, { recursive: true });
      
      const srtPath = path.join(subtitlesDir, "subtitle.srt");
      const assPath = path.join(subtitlesDir, "subtitle.ass");
      const jsonPath = path.join(subtitlesDir, "subtitle.json");

      await fs.writeFile(srtPath, generateSrt(allCues), "utf8");
      await fs.writeFile(assPath, generateAss(allCues), "utf8");
      await fs.writeFile(jsonPath, JSON.stringify(allCues, null, 2), "utf8");

      db.update(projects)
        .set({ status: "voice_ready", updatedAt: new Date().toISOString() })
        .where(eq(projects.id, projectId))
        .run();

      return { success: true, totalDuration: currentStartTime, cuesCount: allCues.length };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 11. POST /projects/:id/render/preview (Triggers Remotion Video Render Pipeline)
  app.post("/projects/:id/render/preview", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };

    try {
      const result = await enqueueProjectRender(projectId, "preview");
      return reply.status(result.statusCode).send(result.body);
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 11.5 POST /projects/:id/render/export (Triggers final Remotion export)
  app.post("/projects/:id/render/export", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }
      if (proj.status !== "qa_passed" && proj.status !== "exported") {
        return reply.status(400).send({ error: "Final export requires qa_passed status." });
      }

      const result = await enqueueProjectRender(projectId, "export");
      return reply.status(result.statusCode).send(result.body);
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 12. POST /projects/:id/qa/run
  app.post("/projects/:id/qa/run", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const script = db
        .select()
        .from(scripts)
        .where(eq(scripts.projectId, projectId))
        .orderBy(desc(scripts.version))
        .get();

      const assetsList = db.select().from(assets).where(eq(assets.projectId, projectId)).all();

      // Run automated checks
      const checks = runAutoQA(proj as any, script as any, assetsList as any);
      const failures = checks.filter((c: any) => c.status === "fail").length;
      const finalStatus = failures > 0 ? "fail" : "pass";

      const reportId = crypto.randomUUID();
      db.insert(qaReports)
        .values({
          id: reportId,
          projectId,
          renderJobId: "direct-qa",
          finalStatus,
          checksJson: JSON.stringify(checks),
          createdAt: new Date().toISOString(),
        })
        .run();

      // Automated checks move the project into manual review, but do not replace human approval.
      if (finalStatus === "pass") {
        db.update(projects)
          .set({ status: "qa_pending", updatedAt: new Date().toISOString() })
          .where(eq(projects.id, projectId))
          .run();
      }

      return { reportId, status: finalStatus, checks };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 12.5 POST /projects/:id/qa/human-review
  app.post("/projects/:id/qa/human-review", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const body = request.body as { passed: boolean; reviewerNote?: string };

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const latestQa = db
        .select()
        .from(qaReports)
        .where(eq(qaReports.projectId, projectId))
        .orderBy(desc(qaReports.createdAt))
        .get();

      if (!latestQa || latestQa.finalStatus !== "pass") {
        return reply.status(400).send({ error: "Automated QA must pass before human review." });
      }

      const nextStatus: ProjectStatus = body.passed ? "qa_passed" : "qa_pending";
      db.update(qaReports)
        .set({
          reviewerNote: body.reviewerNote || (body.passed ? "Human review passed." : "Human review requested changes."),
          finalStatus: body.passed ? "pass" : "warning",
        })
        .where(eq(qaReports.id, latestQa.id))
        .run();

      db.update(projects)
        .set({ status: nextStatus, updatedAt: new Date().toISOString() })
        .where(eq(projects.id, projectId))
        .run();

      return { projectId, status: nextStatus };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 13. POST /projects/:id/assets/import
  app.post("/projects/:id/assets/import", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const { srcPath, type, licenseStatus } = request.body as {
      srcPath: string;
      type: any;
      licenseStatus?: any;
    };

    if (!srcPath || !type) {
      return reply.status(400).send({ error: "Missing srcPath or type" });
    }

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      const destFolder = type === "screen_record" ? "screen-records/raw" : `${type}s`;
      const importResult = await importAssetToProject(srcPath, proj.workspacePath, destFolder);

      // Deduplicate asset database records based on file hash
      const existingAsset = db
        .select()
        .from(assets)
        .where(and(eq(assets.projectId, projectId), eq(assets.hash, importResult.hash)))
        .get();

      if (existingAsset) {
        return {
          ...existingAsset,
          metadata: JSON.parse(existingAsset.metadata || "{}"),
        };
      }

      const assetId = crypto.randomUUID();
      const newAsset = {
        id: assetId,
        projectId,
        type,
        filePath: importResult.filePath,
        originalFilePath: srcPath,
        hash: importResult.hash,
        licenseStatus: licenseStatus || "unknown",
        createdAt: new Date().toISOString(),
        metadata: JSON.stringify({}),
      };

      db.insert(assets).values(newAsset).run();

      return {
        ...newAsset,
        metadata: {},
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 14. GET /metrics - global dashboard metrics
  app.get("/metrics", async (_request, reply) => {
    try {
      const allProjects = db.select().from(projects).all();
      const totalProjects = allProjects.length;

      const completedRenders = db
        .select()
        .from(renderJobs)
        .where(eq(renderJobs.status, "completed"))
        .all().length;

      const allCosts = db.select().from(costLogs).all();
      const totalCost = allCosts.reduce((sum, log) => sum + (log.estimatedCost || 0), 0);

      const activeQueue = db
        .select()
        .from(renderJobs)
        .all()
        .filter((job) => job.status === "queued" || job.status === "rendering_video" || job.status.startsWith("rendering")).length;

      return {
        totalProjects,
        renderedVideos: completedRenders,
        totalCost,
        activeQueue,
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 15. GET /projects/:id/sources - fetch all sources for a project
  app.get("/projects/:id/sources", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    try {
      const projectSources = db
        .select()
        .from(sources)
        .where(eq(sources.projectId, projectId))
        .all();
      return projectSources;
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 16. POST /projects/:id/sources - add a source to a project
  app.post("/projects/:id/sources", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const body = request.body as {
      title: string;
      url?: string;
      sourceType: string;
      content?: string;
      summary?: string;
      credibilityLevel?: string;
    };

    if (!body.title || !body.sourceType) {
      return reply.status(400).send({ error: "Missing title or sourceType" });
    }

    try {
      const sourceId = crypto.randomUUID();
      const newSource = {
        id: sourceId,
        projectId,
        title: body.title,
        url: body.url || null,
        sourceType: body.sourceType,
        content: body.content || null,
        summary: body.summary || null,
        credibilityLevel: body.credibilityLevel || "unknown",
        createdAt: new Date().toISOString(),
      };

      db.insert(sources).values(newSource).run();
      return newSource;
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 17. DELETE /projects/:id/sources/:sourceId - delete a source from a project
  app.delete("/projects/:id/sources/:sourceId", async (request, reply) => {
    const { id: projectId, sourceId } = request.params as { id: string; sourceId: string };
    try {
      db.delete(sources)
        .where(and(eq(sources.id, sourceId), eq(sources.projectId, projectId)))
        .run();
      return { success: true };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 17.5 GET /projects/:id/fact-cards - fetch all fact cards for a project
  app.get("/projects/:id/fact-cards", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    try {
      const cards = db
        .select()
        .from(factCards)
        .where(eq(factCards.projectId, projectId))
        .all();
      return cards.map((card) => ({
        ...card,
        sourceIds: JSON.parse(card.sourceIds || "[]") as string[],
      }));
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 17.6 POST /projects/:id/fact-cards - add a fact card with source bindings
  app.post("/projects/:id/fact-cards", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const body = request.body as {
      claim: string;
      sourceIds: string[];
      evidenceType: string;
      confidence: string;
      canShowOnVideo?: boolean;
      displayText?: string;
    };

    if (!body.claim || !body.sourceIds || body.sourceIds.length === 0) {
      return reply.status(400).send({ error: "Fact card requires claim and at least one source id." });
    }

    try {
      const card = {
        id: crypto.randomUUID(),
        projectId,
        claim: body.claim,
        sourceIds: JSON.stringify(body.sourceIds),
        evidenceType: body.evidenceType || "self_test",
        confidence: body.confidence || "medium",
        canShowOnVideo: body.canShowOnVideo ?? true,
        displayText: body.displayText || body.claim,
        createdAt: new Date().toISOString(),
      };

      db.insert(factCards).values(card).run();
      return { ...card, sourceIds: body.sourceIds };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 18. POST /projects/:id/publish-package - create a publish package
  app.post("/projects/:id/publish-package", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const body = request.body as {
      platform: string;
      videoPath: string;
      coverPath?: string;
      coverOptions?: string[];
      titleOptions: string[];
      description?: string;
      tags: string[];
      checklist?: any;
    };

    if (!body || !body.platform || !body.videoPath) {
      return reply.status(400).send({ error: "Missing platform or videoPath" });
    }

    try {
      const proj = db.select().from(projects).where(eq(projects.id, projectId)).get();
      if (!proj) {
        return reply.status(404).send({ error: "Project not found" });
      }

      // Resolve absolute paths for video and cover
      const absVideoPath = path.isAbsolute(body.videoPath) ? body.videoPath : path.join(proj.workspacePath, body.videoPath);
      const absCoverPath = body.coverPath ? (path.isAbsolute(body.coverPath) ? body.coverPath : path.join(proj.workspacePath, body.coverPath)) : null;
      const coverOptions = body.coverOptions || (body.coverPath ? [body.coverPath] : []);

      const readiness = validatePublishReadiness({
        projectStatus: proj.status,
        titleOptions: body.titleOptions || [],
        coverOptions,
        checklist: body.checklist || {},
      });
      if (!readiness.passed) {
        return reply.status(400).send({
          error: "Publish readiness validation failed.",
          errors: readiness.errors,
          warnings: readiness.warnings,
        });
      }

      // Run publish-time QA validation gate (ffprobe metadata + file access check)
      const qaReport = await runPublishQA(absVideoPath, absCoverPath);
      if (!qaReport.passed) {
        return reply.status(400).send({
          error: "Publish QA validation failed.",
          errors: qaReport.errors,
          warnings: qaReport.warnings,
        });
      }

      const publishFiles = await createPublishAssetFiles(proj.workspacePath, {
        titleOptions: body.titleOptions || [],
        description: body.description || "",
        tags: body.tags || [],
        checklist: body.checklist || {},
        videoPath: body.videoPath,
        coverPath: body.coverPath || null,
      });

      const packageId = crypto.randomUUID();
      const newPackage = {
        id: packageId,
        projectId,
        platform: body.platform,
        videoPath: body.videoPath,
        coverPath: body.coverPath || null,
        titleOptions: JSON.stringify(body.titleOptions || []),
        description: body.description || null,
        tags: JSON.stringify(body.tags || []),
        checklistJson: JSON.stringify({ ...(body.checklist || {}), coverOptions, publishFiles }),
        exportedAt: new Date().toISOString(),
      };

      db.insert(publishPackages).values(newPackage).run();

      // Update project status to the canonical lifecycle value.
      db.update(projects)
        .set({ status: "published", updatedAt: new Date().toISOString() })
        .where(eq(projects.id, projectId))
        .run();

      return {
        ...newPackage,
        titleOptions: body.titleOptions || [],
        tags: body.tags || [],
        checklistJson: { ...(body.checklist || {}), coverOptions, publishFiles },
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 19. GET /projects/:id/publish-packages - fetch all publish packages for a project
  app.get("/projects/:id/publish-packages", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    try {
      const pkgs = db
        .select()
        .from(publishPackages)
        .where(eq(publishPackages.projectId, projectId))
        .all();
      return pkgs.map((pkg) => ({
        ...pkg,
        titleOptions: JSON.parse(pkg.titleOptions || "[]") as string[],
        tags: JSON.parse(pkg.tags || "[]") as string[],
        checklistJson: JSON.parse(pkg.checklistJson || "{}"),
      }));
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 19.5 GET /projects/:id/publish-package - fetch the latest publish package for a project
  app.get("/projects/:id/publish-package", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    try {
      const pkg = db
        .select()
        .from(publishPackages)
        .where(eq(publishPackages.projectId, projectId))
        .orderBy(desc(publishPackages.exportedAt))
        .get();
      if (!pkg) {
        return reply.status(404).send({ error: "Publish package not found" });
      }
      return {
        ...pkg,
        titleOptions: JSON.parse(pkg.titleOptions || "[]") as string[],
        tags: JSON.parse(pkg.tags || "[]") as string[],
        checklistJson: JSON.parse(pkg.checklistJson || "{}"),
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // 19.6 PATCH /projects/:id/publish-record - update a publish package/record
  app.patch("/projects/:id/publish-record", async (request, reply) => {
    const { id: projectId } = request.params as { id: string };
    const body = request.body as Partial<{
      platform: string;
      videoPath: string;
      coverPath: string;
      titleOptions: string[];
      description: string;
      tags: string[];
      checklist: any;
    }>;

    try {
      const pkg = db
        .select()
        .from(publishPackages)
        .where(eq(publishPackages.projectId, projectId))
        .orderBy(desc(publishPackages.exportedAt))
        .get();
      if (!pkg) {
        return reply.status(404).send({ error: "Publish package not found" });
      }

      const updates: any = {};
      if (body.platform !== undefined) updates.platform = body.platform;
      if (body.videoPath !== undefined) updates.videoPath = body.videoPath;
      if (body.coverPath !== undefined) updates.coverPath = body.coverPath;
      if (body.description !== undefined) updates.description = body.description;
      if (body.titleOptions !== undefined) updates.titleOptions = JSON.stringify(body.titleOptions);
      if (body.tags !== undefined) updates.tags = JSON.stringify(body.tags);
      if (body.checklist !== undefined) updates.checklistJson = JSON.stringify(body.checklist);

      db.update(publishPackages)
        .set(updates)
        .where(eq(publishPackages.id, pkg.id))
        .run();

      const updated = db.select().from(publishPackages).where(eq(publishPackages.id, pkg.id)).get();
      return {
        ...updated!,
        titleOptions: JSON.parse(updated!.titleOptions || "[]") as string[],
        tags: JSON.parse(updated!.tags || "[]") as string[],
        checklistJson: JSON.parse(updated!.checklistJson || "{}"),
      };
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // Start fastify listening
  try {
    await app.listen({ port: PORT, host: "127.0.0.1" });
    app.log.info(`Server is running at http://127.0.0.1:${PORT}`);
  } catch (err) {
    app.log.error(err as Error, "Failed to start fastify");
    process.exit(1);
  }
}

bootstrap();
