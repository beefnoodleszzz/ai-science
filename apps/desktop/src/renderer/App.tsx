import React, { useState, useEffect } from "react";
import { 
  Folder, 
  FileText, 
  VideoCamera, 
  ShieldCheck, 
  Globe, 
  Plus, 
  Trash, 
  Coins,
  Sparkle,
  ShareNetwork,
  Terminal,
  X,
  Headphones
} from "@phosphor-icons/react";

interface Project {
  id: string;
  title: string;
  slug: string;
  status: string;
  contentType: string;
  platformTargets: string[];
  durationTarget: number;
  workspacePath: string;
  createdAt: string;
  updatedAt: string;
}

interface ScriptSegment {
  id: string;
  order: number;
  role: string;
  voiceText: string;
  subtitleText: string;
  visualIntent: string;
  evidenceRequired: boolean;
  estimatedSeconds: number;
  emotion: string;
}

interface Script {
  id: string;
  version: number;
  title: string;
  hook: string;
  corePoint: string;
  tone: string;
  estimatedDuration: number;
  segments: ScriptSegment[];
}

interface RenderJob {
  id: string;
  status: string;
  renderType: string;
  progress: number;
  errorMessage?: string;
  outputPath?: string;
  createdAt: string;
}

interface QACheck {
  name: string;
  category: string;
  status: "pass" | "warning" | "fail";
  message: string;
}

interface QAReport {
  id: string;
  finalStatus: string;
  checksJson: string; // Parse to QACheck[]
  createdAt: string;
}

interface Asset {
  id: string;
  type: string;
  filePath: string;
  originalFilePath?: string;
  hash: string;
  duration?: number;
  licenseStatus: string;
}

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Nested project collections
  const [projectScripts, setProjectScripts] = useState<Script[]>([]);
  const [projectAssets, setProjectAssets] = useState<Asset[]>([]);
  const [projectRenders, setProjectRenders] = useState<RenderJob[]>([]);
  const [projectQAs, setProjectQAs] = useState<QAReport[]>([]);

  // Action states
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"script" | "assets" | "sources" | "qa" | "render" | "publish">("script");
  
  // Modal / Form States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("tool_review");
  const [newTargets, _setNewTargets] = useState<string[]>(["douyin", "bilibili"]);
  const [newDuration, setNewDuration] = useState(60);

  // Asset Import Form
  const [importPath, setImportPath] = useState("");
  const [importType, setImportType] = useState("screen_record");
  const [importLicense, setImportLicense] = useState("owned");

  // Sources and Facts States
  const [projectSources, setProjectSources] = useState<any[]>([]);
  const [newSourceTitle, setNewSourceTitle] = useState("");
  const [newSourceUrl, setNewSourceUrl] = useState("");
  const [newSourceType, setNewSourceType] = useState("link");
  const [newSourceContent, setNewSourceContent] = useState("");
  const [newSourceSummary, setNewSourceSummary] = useState("");
  const [newSourceCredibility, setNewSourceCredibility] = useState("high");

  // Publish Package States
  const [publishPackagesList, setPublishPackagesList] = useState<any[]>([]);
  const [publishPlatform, setPublishPlatform] = useState("douyin");
  const [publishTitleInput, setPublishTitleInput] = useState("");
  const [publishDescription, setPublishDescription] = useState("");
  const [publishTagsInput, setPublishTagsInput] = useState("");
  const [publishChecklist, setPublishChecklist] = useState({
    coverClean: false,
    subtitlePerfect: false,
    voiceToneFit: false,
    bgmDuckingSmooth: false,
    evidenceSynced: false,
    humanReviewPassed: false
  });

  // Global Dashboard Metrics State
  const [metrics, setMetrics] = useState({
    totalProjects: 0,
    renderedVideos: 0,
    totalCost: 0,
    activeQueue: 0
  });

  // Script editing states
  const [showScriptEditor, setShowScriptEditor] = useState(false);
  const [scriptHook, setScriptHook] = useState("");
  const [scriptCore, setScriptCore] = useState("");
  const [scriptSegments, setScriptSegments] = useState<ScriptSegment[]>([
    {
      id: "1",
      order: 1,
      role: "hook",
      voiceText: "别再瞎折腾提示词了，这个工具让你直接快人一步！",
      subtitleText: "别再瞎折腾提示词了，这个工具让你直接快人一步！",
      visualIntent: "大字结论卡：【别再乱学提示词】",
      evidenceRequired: false,
      estimatedSeconds: 5,
      emotion: "excited",
    },
  ]);

  const API_URL = "http://127.0.0.1:3001";

  // Fetch all projects
  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API_URL}/projects`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    }
  };

  const fetchMetrics = async () => {
    try {
      const res = await fetch(`${API_URL}/metrics`);
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (err) {
      console.error("Failed to fetch metrics:", err);
    }
  };

  const fetchProjectSources = async (projectId: string) => {
    try {
      const res = await fetch(`${API_URL}/projects/${projectId}/sources`);
      if (res.ok) {
        const data = await res.json();
        setProjectSources(data);
      }
    } catch (err) {
      console.error("Failed to fetch project sources:", err);
    }
  };

  const fetchProjectPublishPackages = async (projectId: string) => {
    try {
      const res = await fetch(`${API_URL}/projects/${projectId}/publish-packages`);
      if (res.ok) {
        const data = await res.json();
        setPublishPackagesList(data);
      }
    } catch (err) {
      console.error("Failed to fetch project publish packages:", err);
    }
  };

  // Poll project list and metrics
  useEffect(() => {
    fetchProjects();
    fetchMetrics();
    const interval = setInterval(() => {
      fetchProjects();
      fetchMetrics();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Poll selected project details if a render is running
  useEffect(() => {
    if (!selectedProject) return;
    const isRendering = projectRenders.some(r => r.status === "queued" || r.status === "rendering_video");
    if (!isRendering) return;

    const interval = setInterval(() => {
      loadProjectDetails(selectedProject.id);
    }, 1500);

    return () => clearInterval(interval);
  }, [selectedProject, projectRenders]);

  // Fetch single project details
  const loadProjectDetails = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/projects/${id}`);
      if (res.ok) {
        const data = await res.json();
        
        // Split nesting
        setProjectScripts(data.scripts || []);
        setProjectAssets(data.assets || []);
        setProjectRenders(data.renders || []);
        setProjectQAs(data.qas || []);

        fetchProjectSources(id);
        fetchProjectPublishPackages(id);

        const activeProj = projects.find((p) => p.id === id) || {
          id: data.id,
          title: data.title,
          slug: data.slug,
          status: data.status,
          contentType: data.contentType,
          platformTargets: data.platformTargets,
          durationTarget: data.durationTarget,
          workspacePath: data.workspacePath,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt
        };
        setSelectedProject(activeProj);
      }
    } catch (err) {
      console.error("Failed to load project details:", err);
    }
  };

  // Create project
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          contentType: newType,
          platformTargets: newTargets,
          durationTarget: newDuration,
        }),
      });

      if (res.ok) {
        const newProj = await res.json();
        setProjects([newProj, ...projects]);
        setShowCreateModal(false);
        setNewTitle("");
        loadProjectDetails(newProj.id);
      }
    } catch (err) {
      console.error("Failed to create project:", err);
    }
  };

  // Transition status manually
  const handleStatusTransition = async (targetStatus: string) => {
    if (!selectedProject) return;

    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus }),
      });

      if (res.ok) {
        loadProjectDetails(selectedProject.id);
        fetchProjects();
      } else {
        const errData = await res.json();
        alert(`状态转换失败: ${errData.error}`);
      }
    } catch (err) {
      console.error("Failed to transition status:", err);
    }
  };

  // Save manual script edits
  const handleSaveScript = async () => {
    if (!selectedProject) return;

    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/scripts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: selectedProject.title,
          hook: scriptHook,
          corePoint: scriptCore,
          targetAudience: "AI爱好者",
          tone: "sharp",
          estimatedDuration: scriptSegments.reduce((sum, s) => sum + s.estimatedSeconds, 0),
          segments: scriptSegments,
        }),
      });

      if (res.ok) {
        setShowScriptEditor(false);
        loadProjectDetails(selectedProject.id);
      }
    } catch (err) {
      console.error("Failed to save script:", err);
    }
  };

  // AI Generation Scripts
  const handleAIGenerateScript = async () => {
    if (!selectedProject) return;
    setLoadingAction("generate_script");
    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/scripts/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        loadProjectDetails(selectedProject.id);
        fetchProjects();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  // AI Storyboard generate
  const handleAIGenerateStoryboard = async () => {
    if (!selectedProject) return;
    setLoadingAction("generate_storyboard");
    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/storyboards/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        loadProjectDetails(selectedProject.id);
        fetchProjects();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  // Synthesize TTS & Subtitles
  const handleGenerateTTS = async () => {
    if (!selectedProject) return;
    setLoadingAction("generate_tts");
    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/audio/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        loadProjectDetails(selectedProject.id);
        fetchProjects();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  // Run QA Audit Checklist
  const handleRunQA = async () => {
    if (!selectedProject) return;
    setLoadingAction("run_qa");
    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/qa/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        loadProjectDetails(selectedProject.id);
        fetchProjects();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleHumanReview = async (passed: boolean) => {
    if (!selectedProject) return;
    setLoadingAction("human_review");
    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/qa/human-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passed,
          reviewerNote: passed ? "人工审核通过，可以进入 final.mp4 导出。" : "人工审核未通过，需要回到前序步骤修改。",
        }),
      });
      if (res.ok) {
        loadProjectDetails(selectedProject.id);
        fetchProjects();
      } else {
        const errData = await res.json();
        alert(`人工审核失败: ${errData.error}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  // Render Video Preview
  const handleTriggerRender = async () => {
    if (!selectedProject) return;
    setLoadingAction("render_video");
    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/render/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        loadProjectDetails(selectedProject.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleTriggerFinalExport = async () => {
    if (!selectedProject) return;
    setLoadingAction("export_final");
    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/render/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        loadProjectDetails(selectedProject.id);
        fetchProjects();
      } else {
        const errData = await res.json();
        alert(`final.mp4 导出失败: ${errData.error}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  // Import Asset manually
  const handleImportAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !importPath) return;
    setLoadingAction("import_asset");

    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/assets/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          srcPath: importPath,
          type: importType,
          licenseStatus: importLicense
        })
      });

      if (res.ok) {
        setImportPath("");
        loadProjectDetails(selectedProject.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  const addSegment = () => {
    const nextOrder = scriptSegments.length + 1;
    setScriptSegments([
      ...scriptSegments,
      {
        id: Math.random().toString(),
        order: nextOrder,
        role: "explanation",
        voiceText: "这行指令的原理是通过给模型指定一个角色，使它能够在特定边界内给出精准回答。",
        subtitleText: "这行指令的原理是通过给模型指定角色，让它在特定边界内给出精准回答。",
        visualIntent: "屏录：展示指令输入与模型输出的真实对比",
        evidenceRequired: true,
        estimatedSeconds: 8,
        emotion: "neutral",
      },
    ]);
  };

  const updateSegment = (index: number, field: string, value: any) => {
    const updated = [...scriptSegments];
    if (updated[index]) {
      (updated[index] as any)[field] = value;
      setScriptSegments(updated);
    }
  };

  // Add Source Action
  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !newSourceTitle) return;
    setLoadingAction("add_source");

    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/sources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newSourceTitle,
          url: newSourceUrl,
          sourceType: newSourceType,
          content: newSourceContent,
          summary: newSourceSummary,
          credibilityLevel: newSourceCredibility
        })
      });

      if (res.ok) {
        setNewSourceTitle("");
        setNewSourceUrl("");
        setNewSourceContent("");
        setNewSourceSummary("");
        fetchProjectSources(selectedProject.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  // Delete Source Action
  const handleDeleteSource = async (sourceId: string) => {
    if (!selectedProject) return;
    setLoadingAction("delete_source");

    try {
      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/sources/${sourceId}`, {
        method: "DELETE"
      });

      if (res.ok) {
        fetchProjectSources(selectedProject.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  // Create Publish Package Action
  const handleCreatePublishPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    setLoadingAction("create_publish_package");

    const completedRender = projectRenders.find(r => r.status === "completed" && r.renderType === "export");
    const videoPath = completedRender?.outputPath || `renders/final.mp4`;

    try {
      const titleOptions = publishTitleInput.split("\n").map(t => t.trim()).filter(Boolean);
      const tags = publishTagsInput.split(",").map(t => t.trim()).filter(Boolean);

      const res = await fetch(`${API_URL}/projects/${selectedProject.id}/publish-package`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: publishPlatform,
          videoPath,
          coverPath: "covers/cover-a.png",
          coverOptions: ["covers/cover-a.png", "covers/cover-b.png"],
          titleOptions,
          description: publishDescription,
          tags,
          checklist: publishChecklist
        })
      });

      if (res.ok) {
        setPublishTitleInput("");
        setPublishDescription("");
        setPublishTagsInput("");
        setPublishChecklist({
          coverClean: false,
          subtitlePerfect: false,
          voiceToneFit: false,
          bgmDuckingSmooth: false,
          evidenceSynced: false,
          humanReviewPassed: false
        });
        loadProjectDetails(selectedProject.id);
        fetchProjects();
        fetchMetrics();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "topic_draft":
        return "var(--color-warning)";
      case "script_draft":
      case "script_approved":
      case "storyboard_draft":
      case "storyboard_approved":
        return "var(--color-accent)";
      case "voice_ready":
      case "rendered":
      case "qa_passed":
        return "var(--color-success)";
      case "finished":
        return "var(--color-primary)";
      default:
        return "var(--text-secondary)";
    }
  };

  const getQAChecks = (qa: QAReport): QACheck[] => {
    try {
      return JSON.parse(qa.checksJson) as QACheck[];
    } catch {
      return [];
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar glass" style={{ padding: "20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "35px" }}>
          <div style={{ background: "var(--color-primary-glow)", padding: "8px", borderRadius: "8px", border: "1px solid rgba(16,185,129,0.2)" }}>
            <Terminal size={20} color="var(--color-primary)" />
          </div>
          <h2 className="text-gradient" style={{ fontSize: "1.2rem", fontWeight: 700 }}>
            AI Science Studio
          </h2>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button className="btn btn-secondary" style={{ justifyContent: "flex-start", width: "100%", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-color)" }}>
            <Folder size={16} /> 视频工作台
          </button>
        </nav>

        <div style={{ marginTop: "auto", borderTop: "1px solid var(--border-color)", paddingTop: "15px" }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", fontWeight: 600 }}>
            服务状态
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", color: "#FFF" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--color-success)", boxShadow: "0 0 8px var(--color-success)" }}></span>
            SQLite / API 服务已连接
          </div>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h1 className="text-gradient" style={{ fontSize: "1.8rem", fontWeight: 700 }}>
              AI 科普短视频生产中台
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "4px" }}>
              高可信工程化短视频生产线：首帧痛点钩子 + 事实证据链 + 精准配音对齐
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} /> 新建视频项目
          </button>
        </div>

        {/* Bento Grid Metrics */}
        <div className="bento-grid">
          <div className="bento-card">
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span className="form-label">选题库总项目</span>
                <Folder size={18} color="var(--text-secondary)" />
              </div>
              <div style={{ fontSize: "1.6rem", fontFamily: "var(--font-display)", fontWeight: 700 }}>
                {metrics.totalProjects}
              </div>
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "10px" }}>
              本地项目目录库
            </div>
          </div>

          <div className="bento-card bento-card-highlight">
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span className="form-label" style={{ color: "var(--color-primary)" }}>已渲染视频</span>
                <VideoCamera size={18} color="var(--color-primary)" />
              </div>
              <div style={{ fontSize: "1.6rem", fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--color-primary)" }}>
                {metrics.renderedVideos}
              </div>
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--color-primary)", opacity: 0.8, marginTop: "10px" }}>
              已完成 Remotion 渲染
            </div>
          </div>

          <div className="bento-card">
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span className="form-label">累计 API 预估开销</span>
                <Coins size={18} color="var(--text-secondary)" />
              </div>
              <div style={{ fontSize: "1.6rem", fontFamily: "var(--font-display)", fontWeight: 700 }}>
                ${metrics.totalCost.toFixed(5)}
              </div>
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "10px" }}>
              基于 Mock / OpenAI 真实计费
            </div>
          </div>

          <div className={`bento-card ${metrics.activeQueue > 0 ? "bento-card-pulse" : ""}`}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span className="form-label">渲染排队任务</span>
                <Sparkle size={18} color={metrics.activeQueue > 0 ? "var(--color-primary)" : "var(--text-secondary)"} />
              </div>
              <div style={{ fontSize: "1.6rem", fontFamily: "var(--font-display)", fontWeight: 700, color: metrics.activeQueue > 0 ? "var(--color-primary)" : "inherit" }}>
                {metrics.activeQueue}
              </div>
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "10px" }}>
              后台视频合并管线队列
            </div>
          </div>
        </div>

        {/* Dashboard Grid Layout */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px", flex: 1 }}>
          
          {/* Left Column: Projects and Workspace Tabs */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            
            {/* Top row: Horizontal list of projects */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-secondary)" }}>
                所有视频项目 ({projects.length})
              </h3>
              {projects.length === 0 ? (
                <div className="glass animate-fade-in" style={{ padding: "30px", borderRadius: "var(--radius-md)", textAlign: "center", color: "var(--text-muted)" }}>
                  暂无项目，点击右上角 “新建项目” 开启！
                </div>
              ) : (
                <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "8px" }}>
                  {projects.map((p) => {
                    const isSelected = selectedProject?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        className="glass-interactive animate-fade-in"
                        style={{
                          padding: "12px 16px",
                          borderRadius: "var(--radius-md)",
                          cursor: "pointer",
                          borderLeft: `4px solid ${getStatusColor(p.status)}`,
                          minWidth: "200px",
                          background: isSelected ? "rgba(22, 29, 43, 0.8)" : undefined,
                          borderColor: isSelected ? "var(--color-primary)" : undefined
                        }}
                        onClick={() => loadProjectDetails(p.id)}
                      >
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: isSelected ? "#FFF" : "var(--text-secondary)" }}>
                          {p.title}
                        </h4>
                        <div style={{ fontSize: "0.7rem", color: getStatusColor(p.status), marginTop: "6px", fontWeight: 700 }}>
                          {p.status.toUpperCase().replace("_", " ")}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom row: Tabbed Panel for selected project */}
            {selectedProject ? (
              <div className="glass animate-fade-in" style={{ borderRadius: "var(--radius-md)", display: "flex", flexDirection: "column", border: "1px solid var(--border-color)" }}>
                
                {/* Tabs Headers */}
                <div style={{ display: "flex", borderBottom: "1px solid var(--border-color)", overflowX: "auto" }}>
                  <button
                    className={`tab-btn ${activeTab === "script" ? "active" : ""}`}
                    onClick={() => setActiveTab("script")}
                  >
                    <FileText size={14} /> 脚本与分镜
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "assets" ? "active" : ""}`}
                    onClick={() => setActiveTab("assets")}
                  >
                    <Headphones size={14} /> 素材管理
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "sources" ? "active" : ""}`}
                    onClick={() => setActiveTab("sources")}
                  >
                    <Globe size={14} /> 证据链
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "qa" ? "active" : ""}`}
                    onClick={() => setActiveTab("qa")}
                  >
                    <ShieldCheck size={14} /> QA 审计
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "render" ? "active" : ""}`}
                    onClick={() => setActiveTab("render")}
                  >
                    <VideoCamera size={14} /> 渲染与配音
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "publish" ? "active" : ""}`}
                    onClick={() => setActiveTab("publish")}
                  >
                    <ShareNetwork size={14} /> 发布包装
                  </button>
                </div>

                {/* Tabs Body */}
                <div style={{ padding: "20px" }}>
                  
                  {/* TAB 1: SCRIPT & STORYBOARD */}
                  {activeTab === "script" && (
                    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          className="btn btn-secondary"
                          onClick={() => {
                            const activeScript = projectScripts[0];
                            setScriptHook(activeScript?.hook || "");
                            setScriptCore(activeScript?.corePoint || "");
                            if (activeScript?.segments) setScriptSegments(activeScript.segments);
                            setShowScriptEditor(true);
                          }}
                        >
                          手工编辑脚本
                        </button>
                        <button
                          className="btn btn-primary"
                          disabled={loadingAction === "generate_script"}
                          onClick={handleAIGenerateScript}
                        >
                          {loadingAction === "generate_script" ? "AI 正在创作脚本..." : "✦ AI 一键生成口播"}
                        </button>
                        <button
                          className="btn btn-secondary"
                          disabled={loadingAction === "generate_storyboard" || projectScripts.length === 0}
                          onClick={handleAIGenerateStoryboard}
                          style={{ border: "1px solid rgba(16,185,129,0.3)", color: "var(--color-primary)" }}
                        >
                          {loadingAction === "generate_storyboard" ? "AI 正在生成分镜..." : "✦ AI 匹配 Remotion 分镜"}
                        </button>
                      </div>

                      {projectScripts.length > 0 ? (
                        <div style={{ background: "rgba(0,0,0,0.15)", padding: "18px", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                            <div>
                              <h4 style={{ fontSize: "1rem", fontWeight: 700 }}>
                                {projectScripts[0]?.title}
                              </h4>
                              <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                                版本: v{projectScripts[0]?.version}
                              </p>
                            </div>
                            <span style={{ fontSize: "0.7rem", color: "var(--color-primary)", background: "var(--color-primary-glow)", padding: "2px 6px", borderRadius: "4px", border: "1px solid rgba(16,185,129,0.2)" }}>
                              口播脚本已生成
                            </span>
                          </div>

                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {projectScripts[0]?.segments?.map((seg) => (
                              <div key={seg.id} style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: "12px", borderBottom: "1px solid rgba(255,255,255,0.02)", paddingBottom: "8px" }}>
                                <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase" }}>
                                  {seg.role}
                                </span>
                                <div>
                                  <div style={{ fontSize: "0.85rem", color: "#FFF", lineHeight: "1.4" }}>{seg.voiceText}</div>
                                  <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" }}>
                                    <VideoCamera size={12} /> 画面意图: {seg.visualIntent}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "40px", border: "1px dashed var(--border-color)", borderRadius: "8px" }}>
                          当前项目无可用脚本。请点击上方的 “AI 一键生成口播” 按钮。
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: ASSETS IMPORT */}
                  {activeTab === "assets" && (
                    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                      
                      <form onSubmit={handleImportAsset} className="glass" style={{ padding: "16px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                          <Plus size={14} /> 导入本地素材资产 (哈希防重复制)
                        </h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">素材绝对文件路径</label>
                            <input
                              type="text"
                              required
                              className="form-input"
                              placeholder="/Users/username/Desktop/evidence_clip.mp4"
                              value={importPath}
                              onChange={(e) => setImportPath(e.target.value)}
                            />
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">资产类型</label>
                              <select
                                className="form-select"
                                value={importType}
                                onChange={(e) => setImportType(e.target.value)}
                              >
                                <option value="screen_record">实操录屏 (screen_record)</option>
                                <option value="screenshot">数据截图 (screenshot)</option>
                                <option value="bgm">背景音乐 (bgm)</option>
                              </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">授权状态</label>
                              <select
                                className="form-select"
                                value={importLicense}
                                onChange={(e) => setImportLicense(e.target.value)}
                              >
                                <option value="owned">自主录制/拥有 (owned)</option>
                                <option value="licensed">授权协议 (licensed)</option>
                                <option value="generated">AI 生成占位 (generated)</option>
                              </select>
                            </div>
                          </div>
                          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "4px" }} disabled={loadingAction === "import_asset"}>
                            {loadingAction === "import_asset" ? "正在执行哈希校验与物理拷贝..." : "导入资产"}
                          </button>
                        </div>
                      </form>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                        <div>
                          <h4 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "10px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}>
                            <VideoCamera size={14} color="var(--color-primary)" /> 实证画面素材 ({projectAssets.filter(a => a.type !== 'bgm' && a.type !== 'voice').length})
                          </h4>
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {projectAssets.filter(a => a.type !== 'bgm' && a.type !== 'voice').length === 0 ? (
                              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", padding: "12px", background: "rgba(0,0,0,0.1)", border: "1px dashed var(--border-color)", borderRadius: "6px", textAlign: "center" }}>
                                暂无画面实证资产
                              </div>
                            ) : (
                              projectAssets.filter(a => a.type !== 'bgm' && a.type !== 'voice').map((asset) => (
                                <div key={asset.id} style={{ background: "rgba(0,0,0,0.1)", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", fontSize: "0.75rem" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px" }}>
                                    <strong style={{ color: "var(--color-primary)" }}>{asset.type.toUpperCase()}</strong>
                                    <span style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>{asset.licenseStatus}</span>
                                  </div>
                                  <div style={{ wordBreak: "break-all", color: "var(--text-secondary)", fontSize: "0.7rem", marginTop: "2px" }}>
                                    {asset.filePath}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "10px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}>
                            <Headphones size={14} color="var(--color-primary)" /> 音频素材轨道 ({projectAssets.filter(a => a.type === 'bgm' || a.type === 'voice').length})
                          </h4>
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {projectAssets.filter(a => a.type === 'bgm' || a.type === 'voice').length === 0 ? (
                              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", padding: "12px", background: "rgba(0,0,0,0.1)", border: "1px dashed var(--border-color)", borderRadius: "6px", textAlign: "center" }}>
                                暂无背景音乐/配音文件
                              </div>
                            ) : (
                              projectAssets.filter(a => a.type === 'bgm' || a.type === 'voice').map((asset) => (
                                <div key={asset.id} style={{ background: "rgba(0,0,0,0.1)", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", fontSize: "0.75rem" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px" }}>
                                    <strong style={{ color: asset.type === 'voice' ? 'var(--color-accent)' : 'var(--color-primary)' }}>{asset.type.toUpperCase()}</strong>
                                    <span style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>{asset.duration ? `${Math.round(asset.duration)}s` : "N/A"}</span>
                                  </div>
                                  <div style={{ wordBreak: "break-all", color: "var(--text-secondary)", fontSize: "0.7rem", marginTop: "2px" }}>
                                    {asset.filePath}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: SOURCES & FACTS */}
                  {activeTab === "sources" && (
                    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                      
                      <form onSubmit={handleAddSource} className="glass" style={{ padding: "16px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                          <Plus size={14} /> 导入科普证据链 / 事实查证 (Facts)
                        </h4>
                        
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">事实查证文献简称 / 标题</label>
                              <input
                                type="text"
                                required
                                className="form-input"
                                placeholder="例如：OpenAI Sora 技术分析白皮书"
                                value={newSourceTitle}
                                onChange={(e) => setNewSourceTitle(e.target.value)}
                              />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">来源类型</label>
                              <select
                                className="form-select"
                                value={newSourceType}
                                onChange={(e) => setNewSourceType(e.target.value)}
                              >
                                <option value="link">外部网页超链接 (link)</option>
                                <option value="document">离线PDF/参考书目 (document)</option>
                                <option value="text_scrap">人工收集事实记录 (text_scrap)</option>
                              </select>
                            </div>
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "12px" }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">引用网页超链接 (URL，可选)</label>
                              <input
                                type="url"
                                className="form-input"
                                placeholder="https://arxiv.org/abs/..."
                                value={newSourceUrl}
                                onChange={(e) => setNewSourceUrl(e.target.value)}
                              />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">证据链可信级别 (Credibility)</label>
                              <select
                                className="form-select"
                                value={newSourceCredibility}
                                onChange={(e) => setNewSourceCredibility(e.target.value)}
                              >
                                <option value="high">🌟 官方认证 / 第一手学术资料 (High)</option>
                                <option value="medium">⚡ 中立媒体报道 / 评测拆解 (Medium)</option>
                                <option value="low">❓ 论坛讨论 / 网传爆料 (Low)</option>
                              </select>
                            </div>
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">详细原文事实陈述</label>
                              <textarea
                                rows={2}
                                className="form-textarea"
                                placeholder="输入引用来源里的原话，如：【Sora支持生成长达60秒的连贯视频】"
                                value={newSourceContent}
                                onChange={(e) => setNewSourceContent(e.target.value)}
                              />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">提炼科普查证结论 (Summary)</label>
                              <textarea
                                rows={2}
                                className="form-textarea"
                                placeholder="一句话提炼：如【实证了Sora可以维持长周期时间一致性】"
                                value={newSourceSummary}
                                onChange={(e) => setNewSourceSummary(e.target.value)}
                              />
                            </div>
                          </div>

                          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "4px" }} disabled={loadingAction === "add_source"}>
                            {loadingAction === "add_source" ? "保存中..." : "保存证据链节点"}
                          </button>
                        </div>
                      </form>

                      <div>
                        <h4 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "10px", color: "var(--text-secondary)" }}>
                          当前项目引用的证据链 ({projectSources.length})
                        </h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          {projectSources.length === 0 ? (
                            <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "30px", border: "1px dashed var(--border-color)", borderRadius: "8px" }}>
                              当前项目未关联事实证据。建议至少添加一条首尾自洽的证据链以保证科普的可信度。
                            </div>
                          ) : (
                            projectSources.map((source) => (
                              <div key={source.id} className="glass" style={{ padding: "14px", borderRadius: "var(--radius-md)", display: "flex", justifyContent: "space-between", alignItems: "flex-start", border: "1px solid var(--border-color)" }}>
                                <div style={{ flex: 1, marginRight: "16px" }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                    <span style={{
                                      fontSize: "0.65rem",
                                      fontWeight: 700,
                                      padding: "2px 6px",
                                      borderRadius: "4px",
                                      background: source.credibilityLevel === 'high' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                      color: source.credibilityLevel === 'high' ? 'var(--color-primary)' : 'var(--color-warning)'
                                    }}>
                                      {source.credibilityLevel?.toUpperCase()}
                                    </span>
                                    <h5 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#FFF" }}>{source.title}</h5>
                                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>({source.sourceType})</span>
                                  </div>
                                  {source.url && (
                                    <div style={{ fontSize: "0.7rem", color: "var(--color-primary)", marginTop: "4px", wordBreak: "break-all" }}>
                                      🔗 {source.url}
                                    </div>
                                  )}
                                  {source.summary && (
                                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", background: "rgba(0,0,0,0.15)", padding: "6px 10px", borderRadius: "4px", marginTop: "8px" }}>
                                      <strong>提炼结论:</strong> {source.summary}
                                    </div>
                                  )}
                                </div>
                                <button className="btn btn-danger" style={{ padding: "4px 8px", fontSize: "0.75rem" }} onClick={() => handleDeleteSource(source.id)}>
                                  <Trash size={12} />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: QA AUDITING */}
                  {activeTab === "qa" && (
                    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                        <button
                          className="btn btn-primary"
                          disabled={loadingAction === "run_qa"}
                          onClick={handleRunQA}
                        >
                          {loadingAction === "run_qa" ? "自动核实中..." : "🛡️ 启动自动化 QA 合规审计"}
                        </button>
                        <button
                          className="btn btn-secondary"
                          disabled={loadingAction === "human_review" || !projectQAs.some((qa) => qa.finalStatus === "pass")}
                          onClick={() => handleHumanReview(true)}
                        >
                          人工审核通过
                        </button>
                        <button
                          className="btn btn-danger"
                          disabled={loadingAction === "human_review" || projectQAs.length === 0}
                          onClick={() => handleHumanReview(false)}
                        >
                          退回修改
                        </button>
                      </div>

                      {projectQAs.length > 0 ? (
                        <div style={{ background: "rgba(0,0,0,0.15)", padding: "18px", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                            <h4 style={{ fontSize: "0.95rem", fontWeight: 700 }}>最近一次合规与格式审核报告</h4>
                            <span style={{
                              fontWeight: 700,
                              fontSize: "0.85rem",
                              color: projectQAs[0]?.finalStatus === "pass" ? "var(--color-success)" : "var(--color-danger)"
                            }}>
                              {projectQAs[0]?.finalStatus === "pass" ? "✓ AUDIT PASSED" : "✗ AUDIT FAILED (警告/拦截)"}
                            </span>
                          </div>

                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {getQAChecks(projectQAs[0]!).map((check, idx) => (
                              <div key={idx} style={{
                                padding: "10px 14px",
                                borderRadius: "6px",
                                borderLeft: `4px solid ${
                                  check.status === "pass" ? "var(--color-success)" :
                                  check.status === "warning" ? "var(--color-warning)" : "var(--color-danger)"
                                }`,
                                background: "rgba(255,255,255,0.01)",
                                border: "1px solid var(--border-color)",
                                borderLeftWidth: "4px"
                              }}>
                                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "0.8rem" }}>
                                  <span>{check.name}</span>
                                  <span style={{
                                    color: check.status === "pass" ? "var(--color-success)" :
                                    check.status === "warning" ? "var(--color-warning)" : "var(--color-danger)"
                                  }}>
                                    {check.status.toUpperCase()}
                                  </span>
                                </div>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                                  {check.message}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "40px", border: "1px dashed var(--border-color)", borderRadius: "8px" }}>
                          暂无审核报告，请点击上方按钮启动自动合规及格式审计。
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 5: REMOTION VIDEO RENDER */}
                  {activeTab === "render" && (
                    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                      
                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          className="btn btn-primary"
                          disabled={selectedProject.status !== "topic_draft" && selectedProject.status !== "researching" && selectedProject.status !== "script_draft" && selectedProject.status !== "script_approved" && selectedProject.status !== "storyboard_draft" && selectedProject.status !== "storyboard_approved" && selectedProject.status !== "voice_ready"}
                          onClick={handleGenerateTTS}
                        >
                          🔉 1. 自动配音与字幕对齐 (TTS/SRT)
                        </button>
                        
                        <button
                          className="btn btn-primary"
                          disabled={loadingAction === "render_video" || (selectedProject.status !== "voice_ready" && selectedProject.status !== "qa_passed" && selectedProject.status !== "rendered" && selectedProject.status !== "exported")}
                          onClick={handleTriggerRender}
                        >
                          🎬 2. 启动 Remotion 渲染预览 (preview.mp4)
                        </button>
                        <button
                          className="btn btn-secondary"
                          disabled={loadingAction === "export_final" || selectedProject.status !== "qa_passed"}
                          onClick={handleTriggerFinalExport}
                          style={{ border: "1px solid rgba(16,185,129,0.35)", color: "var(--color-primary)" }}
                        >
                          3. 导出 final.mp4 + cover.png
                        </button>
                      </div>

                      {/* Render progress queue */}
                      {projectRenders.length > 0 && (
                        <div>
                          <h4 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "10px", color: "var(--text-secondary)" }}>本地渲染管道任务队列 ({projectRenders.length})</h4>
                          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {projectRenders.map((job) => (
                              <div key={job.id} style={{ background: "rgba(0,0,0,0.15)", padding: "14px", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "6px" }}>
                                  <strong>类型: {job.renderType.toUpperCase()}</strong>
                                  <span style={{
                                    fontWeight: 700,
                                    color: job.status === "completed" ? "var(--color-success)" :
                                    job.status === "failed" ? "var(--color-danger)" : "var(--color-warning)"
                                  }}>
                                    {job.status.toUpperCase()}
                                  </span>
                                </div>

                                <div style={{ height: "6px", width: "100%", background: "rgba(255,255,255,0.03)", borderRadius: "3px", overflow: "hidden", marginBottom: "6px", border: "1px solid rgba(255,255,255,0.02)" }}>
                                  <div style={{ height: "100%", width: `${job.progress}%`, background: "var(--color-primary)", transition: "width 0.2s ease" }}></div>
                                </div>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-secondary)" }}>
                                  <span>进度: {job.progress}%</span>
                                  <span>{job.createdAt.split("T")[1]?.substring(0, 8)}</span>
                                </div>
                                {job.errorMessage && (
                                  <div style={{ color: "#FCA5A5", fontSize: "0.7rem", marginTop: "8px", wordBreak: "break-all", background: "rgba(239,68,68,0.1)", padding: "8px", borderRadius: "4px", border: "1px solid rgba(239,68,68,0.2)" }}>
                                    错误: {job.errorMessage}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 6: PUBLISH PACKAGE EXPORT */}
                  {activeTab === "publish" && (
                    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                      
                      <form onSubmit={handleCreatePublishPackage} className="glass" style={{ padding: "16px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                          <ShareNetwork size={14} /> 导出并包装发布资产 (Packager)
                        </h4>
                        
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">发布平台</label>
                              <select
                                className="form-select"
                                value={publishPlatform}
                                onChange={(e) => setPublishPlatform(e.target.value)}
                              >
                                <option value="douyin">抖音 (Douyin)</option>
                                <option value="bilibili">Bilibili</option>
                                <option value="xiaohongshu">小红书 (Xiaohongshu)</option>
                                <option value="youtube">YouTube</option>
                              </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">输出视频路径</label>
                              <input
                                type="text"
                                disabled
                                className="form-input"
                                style={{ opacity: 0.6 }}
                                value={projectRenders.find(r => r.status === "completed" && r.renderType === "export")?.outputPath || "renders/final.mp4 (请先导出 final)"}
                              />
                            </div>
                          </div>

                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">推荐视频标题选项 (一行一个，用于A/B测试)</label>
                            <textarea
                              rows={2}
                              required
                              className="form-input"
                              placeholder="例：
为什么90%的开发者都会用错提示词？
原来提示词还可以这么写，效率瞬间提升10倍！"
                              value={publishTitleInput}
                              onChange={(e) => setPublishTitleInput(e.target.value)}
                            />
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">发布文案描述 (Description)</label>
                              <textarea
                                rows={2}
                                className="form-textarea"
                                placeholder="输入发布简介文案..."
                                value={publishDescription}
                                onChange={(e) => setPublishDescription(e.target.value)}
                              />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label">发布标签 (Tags，用英文逗号分隔)</label>
                              <textarea
                                rows={2}
                                className="form-textarea"
                                placeholder="AI, 提效, 开发者, 生产力"
                                value={publishTagsInput}
                                onChange={(e) => setPublishTagsInput(e.target.value)}
                              />
                            </div>
                          </div>

                          <div style={{ background: "rgba(0,0,0,0.15)", padding: "10px 14px", borderRadius: "6px", border: "1px solid var(--border-color)" }}>
                            <label className="form-label" style={{ marginBottom: "6px", display: "block" }}>发布前合规自查清单 (Release Checklist)</label>
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.75rem", cursor: "pointer" }}>
                                <input
                                  type="checkbox"
                                  checked={publishChecklist.coverClean}
                                  onChange={(e) => setPublishChecklist({ ...publishChecklist, coverClean: e.target.checked })}
                                />
                                <span>封面大字清晰，具备强点击引导性</span>
                              </label>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.75rem", cursor: "pointer" }}>
                                <input
                                  type="checkbox"
                                  checked={publishChecklist.subtitlePerfect}
                                  onChange={(e) => setPublishChecklist({ ...publishChecklist, subtitlePerfect: e.target.checked })}
                                />
                                <span>双行字幕核对完成，无低级拼写/别字错误</span>
                              </label>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.75rem", cursor: "pointer" }}>
                                <input
                                  type="checkbox"
                                  checked={publishChecklist.voiceToneFit}
                                  onChange={(e) => setPublishChecklist({ ...publishChecklist, voiceToneFit: e.target.checked })}
                                />
                                <span>TTS 配音情绪自然，停顿停连符合中文语序</span>
                              </label>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.75rem", cursor: "pointer" }}>
                                <input
                                  type="checkbox"
                                  checked={publishChecklist.bgmDuckingSmooth}
                                  onChange={(e) => setPublishChecklist({ ...publishChecklist, bgmDuckingSmooth: e.target.checked })}
                                />
                                <span>背景音乐有自动闪避避让，口播无 clashing</span>
                              </label>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.75rem", cursor: "pointer" }}>
                                <input
                                  type="checkbox"
                                  checked={publishChecklist.evidenceSynced}
                                  onChange={(e) => setPublishChecklist({ ...publishChecklist, evidenceSynced: e.target.checked })}
                                />
                                <span>视频画面中事实证据链展示时间与口播完美对齐</span>
                              </label>
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.75rem", cursor: "pointer" }}>
                                <input
                                  type="checkbox"
                                  checked={publishChecklist.humanReviewPassed}
                                  onChange={(e) => setPublishChecklist({ ...publishChecklist, humanReviewPassed: e.target.checked })}
                                />
                                <span>人工审核已通过，确认可以生成最终发布包</span>
                              </label>
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: "100%", marginTop: "4px" }}
                            disabled={loadingAction === "create_publish_package" || !projectRenders.some(r => r.status === "completed" && r.renderType === "export")}
                          >
                            {projectRenders.some(r => r.status === "completed" && r.renderType === "export") 
                              ? "打包并导出资产" 
                              : "请先去 渲染与配音 标签下导出 final.mp4"}
                          </button>
                        </div>
                      </form>

                      <div>
                        <h4 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "10px", color: "var(--text-secondary)" }}>
                          已导出的发布包 ({publishPackagesList.length})
                        </h4>
                        
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          {publishPackagesList.length === 0 ? (
                            <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "30px", border: "1px dashed var(--border-color)", borderRadius: "8px" }}>
                              当前项目无已打包导出的发布包。
                            </div>
                          ) : (
                            publishPackagesList.map((pkg) => (
                              <div key={pkg.id} className="glass animate-fade-in" style={{ padding: "14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                                  <strong style={{ color: "var(--color-primary)", fontSize: "0.85rem" }}>
                                    🚀 {pkg.platform.toUpperCase()} 发布资产包
                                  </strong>
                                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                                    导出时间: {pkg.exportedAt.replace("T", " ").substring(0, 19)}
                                  </span>
                                </div>

                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", fontSize: "0.8rem" }}>
                                  <div>
                                    <div style={{ fontWeight: 700, marginBottom: "4px", color: "var(--text-secondary)" }}>
                                      A/B 标题备选项
                                    </div>
                                    <ul style={{ paddingLeft: "15px", color: "#FFF", fontSize: "0.75rem" }}>
                                      {pkg.titleOptions.map((title: string, index: number) => (
                                        <li key={index} style={{ marginBottom: "2px" }}>{title}</li>
                                      ))}
                                    </ul>
                                    <div style={{ fontWeight: 700, marginTop: "10px", marginBottom: "4px", color: "var(--text-secondary)" }}>
                                      发布描述文案
                                    </div>
                                    <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                                      {pkg.description || "无文案描述"}
                                    </p>
                                  </div>

                                  <div>
                                    <div style={{ fontWeight: 700, marginBottom: "4px", color: "var(--text-secondary)" }}>
                                      发布标签 (Tags)
                                    </div>
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
                                      {pkg.tags.map((tag: string, index: number) => (
                                        <span key={index} style={{ background: "rgba(255, 255, 255, 0.04)", padding: "2px 6px", borderRadius: "4px", fontSize: "0.65rem", border: "1px solid var(--border-color)" }}>
                                          #{tag}
                                        </span>
                                      ))}
                                    </div>

                                    <div style={{ fontWeight: 700, marginBottom: "4px", color: "var(--text-secondary)" }}>
                                      物理视频路径
                                    </div>
                                    <div style={{ fontSize: "0.7rem", color: "var(--color-primary)", background: "rgba(0,0,0,0.2)", padding: "6px", borderRadius: "4px", wordBreak: "break-all" }}>
                                      {selectedProject.workspacePath}/{pkg.videoPath}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              </div>
            ) : (
              <div className="glass" style={{ padding: "40px", borderRadius: "var(--radius-md)", textAlign: "center", color: "var(--text-muted)", border: "1px dashed var(--border-color)" }}>
                请选择顶部的一个视频项目以展开其生产流水线。
              </div>
            )}
          </div>

          {/* Right Column: Project Status and Transitions Panel */}
          <div>
            {selectedProject ? (
              <div className="glass animate-fade-in" style={{ padding: "20px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", position: "sticky", top: "20px" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "2px" }}>流程状态面板</h3>
                <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "16px" }}>SLUG: {selectedProject.slug}</p>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
                  <div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>当前生产节点</div>
                    <div style={{ fontSize: "0.9rem", fontWeight: 700, color: getStatusColor(selectedProject.status), marginTop: "2px" }}>
                      ● {selectedProject.status.toUpperCase().replace("_", " ")}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>本地工作区物理路径</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", background: "rgba(0,0,0,0.2)", padding: "8px", borderRadius: "4px", marginTop: "4px", wordBreak: "break-all" }}>
                      {selectedProject.workspacePath}
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "12px" }}>
                  <h4 style={{ fontSize: "0.8rem", fontWeight: 700, marginBottom: "8px", color: "var(--text-secondary)" }}>节点手动跃迁 (Override)</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <button className="btn btn-secondary" style={{ width: "100%", fontSize: "0.75rem", padding: "6px" }} onClick={() => handleStatusTransition("researching")}>
                      → 跃迁至资料收集 (researching)
                    </button>
                    <button className="btn btn-secondary" style={{ width: "100%", fontSize: "0.75rem", padding: "6px" }} onClick={() => handleStatusTransition("script_draft")}>
                      → 跃迁至脚本草稿 (script_draft)
                    </button>
                    <button className="btn btn-secondary" style={{ width: "100%", fontSize: "0.75rem", padding: "6px" }} onClick={() => handleStatusTransition("script_approved")}>
                      → 跃迁至脚本审核 (script_approved)
                    </button>
                    <button className="btn btn-secondary" style={{ width: "100%", fontSize: "0.75rem", padding: "6px" }} onClick={() => handleStatusTransition("storyboard_approved")}>
                      → 跃迁至分镜审核 (storyboard_approved)
                    </button>
                    <button className="btn btn-secondary" style={{ width: "100%", fontSize: "0.75rem", padding: "6px" }} onClick={() => handleStatusTransition("voice_ready")}>
                      → 跃迁至配音就绪 (voice_ready)
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Modal: Create New Project */}
        {showCreateModal && (
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", justifyContent: "center", alignItems: "center", backdropFilter: "blur(4px)" }}>
            <form onSubmit={handleCreateProject} className="glass animate-fade-in" style={{ width: "400px", padding: "20px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", boxShadow: "var(--shadow-lg)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>新建科普视频项目</h3>
                <button type="button" className="btn btn-secondary" style={{ padding: "4px", borderRadius: "50%" }} onClick={() => setShowCreateModal(false)}>
                  <X size={14} />
                </button>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">视频选题标题</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="如：5个颠覆工作的AI提效神技"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">科普品类定位 (ContentType)</label>
                  <select
                    className="form-select"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                  >
                    <option value="tool_review">AI工具快评</option>
                    <option value="workflow_tutorial">AI工作流拆解</option>
                    <option value="case_demo">AI产品深度实测</option>
                    <option value="concept_explainer">AI趋势前沿科普</option>
                    <option value="developer_lab">AI开发者实验室</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">期望目标时长 (秒)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  确认创建
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal: Script Editor */}
        {showScriptEditor && (
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", justifyContent: "center", alignItems: "center", overflowY: "auto", backdropFilter: "blur(4px)" }}>
            <div className="glass animate-fade-in" style={{ width: "700px", maxHeight: "85vh", display: "flex", flexDirection: "column", padding: "20px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", boxShadow: "var(--shadow-lg)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>手工编辑脚本</h3>
                <button type="button" className="btn btn-secondary" style={{ padding: "4px", borderRadius: "50%" }} onClick={() => setShowScriptEditor(false)}>
                  <X size={14} />
                </button>
              </div>
              
              <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px", paddingRight: "6px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">开场 3 秒强痛点钩子 (Hook)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={scriptHook}
                      onChange={(e) => setScriptHook(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">核心收益结论要点</label>
                    <input
                      type="text"
                      className="form-input"
                      value={scriptCore}
                      onChange={(e) => setScriptCore(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-secondary)" }}>主配音口播与画面分镜切片</h4>
                    <button type="button" className="btn btn-secondary" style={{ padding: "4px 8px", fontSize: "0.7rem" }} onClick={addSegment}>
                      + 添加分镜切片
                    </button>
                  </div>

                  {scriptSegments.map((seg, idx) => (
                    <div key={seg.id} className="glass" style={{ padding: "10px", borderRadius: "6px", marginBottom: "8px", background: "rgba(0,0,0,0.1)", border: "1px solid var(--border-color)" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "90px 1fr 1fr", gap: "10px", alignItems: "center" }}>
                        <div>
                          <span style={{ fontSize: "0.7rem", color: "var(--color-primary)", fontWeight: 700 }}>
                            分镜 {seg.order} ({seg.role})
                          </span>
                          <select
                            className="form-select"
                            style={{ padding: "2px 4px", fontSize: "0.65rem", marginTop: "4px" }}
                            value={seg.role}
                            onChange={(e) => updateSegment(idx, "role", e.target.value)}
                          >
                            <option value="hook">钩子 (Hook)</option>
                            <option value="problem">痛点 (Problem)</option>
                            <option value="explanation">科普 (Explain)</option>
                            <option value="evidence">实证 (Evidence)</option>
                            <option value="conclusion">结论 (Conclusion)</option>
                            <option value="cta">片尾 (CTA)</option>
                          </select>
                        </div>
                        <div>
                          <label className="form-label" style={{ fontSize: "0.65rem" }}>配音口播词</label>
                          <textarea
                            rows={1}
                            className="form-textarea"
                            style={{ padding: "4px", fontSize: "0.75rem", marginTop: "2px" }}
                            value={seg.voiceText}
                            onChange={(e) => updateSegment(idx, "voiceText", e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="form-label" style={{ fontSize: "0.65rem" }}>视觉画面意图</label>
                          <textarea
                            rows={1}
                            className="form-textarea"
                            style={{ padding: "4px", fontSize: "0.75rem", marginTop: "2px" }}
                            value={seg.visualIntent}
                            onChange={(e) => updateSegment(idx, "visualIntent", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowScriptEditor(false)}>
                  取消
                </button>
                <button type="button" className="btn btn-primary" onClick={handleSaveScript}>
                  保存脚本
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
