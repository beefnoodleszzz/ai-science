# AI科普视频生产平台完整搭建计划

版本：V1.0
定位：本地优先的商业级 AI 科普短视频生产系统
目标：稳定产出接近真实头部博主标准的 AI 科普视频，而不是模板化玩具
适用账号方向：AI工具快评、AI工作流拆解、AI产品实测、AI案例演示、AI趋势科普、AI开发者实验室

---

## 1. 项目总目标

本项目要搭建的不是一个“输入标题自动生成视频”的玩具工具，而是一个面向真实内容生产的本地化 AI 科普视频生产平台。

平台的核心目标是：

1. 每天稳定产出可发布的 AI 科普短视频。
2. 视频质量接近真实头部账号的内容结构。
3. 支持屏录实证、信息卡、字幕、配音、封面、BGM、事实审核、发布文案的一体化生产。
4. 支持多种栏目模板和多平台导出。
5. 支持人工审核与人工补丁，避免纯自动化导致低质、失真、重复。
6. 后续可扩展为团队协作、云端部署、多账号矩阵、商业化内容工厂。

本平台的本质不是“AI视频生成器”，而是：

> AI科普内容生产中台 + 屏录证据系统 + 视频模板渲染系统 + 人工审核工作流 + 发布资产管理系统。

---

## 2. 核心判断

真实头部 AI 科普视频的质量来源，不是单纯 AI 画面，而是以下几个要素：

1. 首 3 秒强钩子。
2. 结论前置。
3. 屏录或实拍实证。
4. 真人信任感或高自然度声音。
5. 高密度但清晰的信息卡。
6. 大字字幕与关键词高亮。
7. 有明确收益、避坑、结论、对比。
8. 有人设和持续栏目记忆点。
9. 每条视频有真实可验证的内容，不是空泛讲道理。
10. 发布后能复盘标题、封面、完播、评论和转化。

所以，本平台必须围绕“证据链 + 结构化表达 + 批量稳定生产”来设计。

---

## 3. 产品定位

### 3.1 一句话定位

一个专门为 AI 科普账号打造的本地化短视频生产系统，用工程化方式稳定生成“可发布、可复盘、可迭代”的高质量 AI 科普视频。

### 3.2 不做什么

平台不追求：

1. 完全无人参与。
2. 一键生成爆款。
3. 纯 AI 电影级视频。
4. 替代真人判断。
5. 替代内容选题能力。
6. 无事实来源地生成 AI 新闻。
7. 批量制造重复低质视频。

### 3.3 必须做到什么

平台必须做到：

1. 每条视频都有结构化脚本。
2. 每条视频都有至少一个证据素材，例如屏录、截图、数据卡、来源卡。
3. 每条视频都有可控的字幕、配音、节奏和视觉风格。
4. 每条视频都能导出完整发布资产包。
5. 每条视频都能记录版本、成本、素材来源和审核结果。
6. 每条视频都能复盘效果，反向优化模板和选题。

---

## 4. 内容方向规划

### 4.1 主赛道

平台优先服务以下内容类型：

1. AI工具快评
   例如：某个新工具到底值不值得用、适合谁用、能解决什么问题。

2. AI工作流拆解
   例如：如何用 AI 做一条短视频、如何用 AI 自动整理资料、如何用 AI 辅助写代码。

3. AI产品实测
   例如：同一个任务分别交给 3 个 AI 工具，谁效果最好。

4. AI案例演示
   例如：用 AI 搭一个个人网站、做一个自动化表格、生成一段短视频。

5. AI趋势科普
   例如：Agent 是什么、RAG 是什么、MCP 是什么、AI 视频为什么容易穿帮。

6. AI开发者实验室
   例如：前端开发者如何用 AI 做一个小产品、如何搭建本地自动化工作流。

### 4.2 不建议一开始主攻的方向

1. 纯 AI 广播剧。
2. 纯 AI 视觉大片。
3. 完全虚构 AI 新闻。
4. 强剧情连续短剧。
5. 纯情绪鸡汤类 AI 文案。
6. 无屏录、无实证、无观点的工具搬运。

这些方向不是不能做，而是它们对人设、剧本、演技、声音、IP、连续运营要求更高，不适合作为平台第一阶段的主生产方向。

---

## 5. 视频产品标准

### 5.1 视频基础规格

默认短视频规格：

```text
画幅：9:16
分辨率：1080x1920
帧率：30fps
编码：H.264
音频：AAC
时长：45-90 秒
字幕：硬字幕
封面：1080x1920
导出格式：mp4
```

兼容扩展规格：

```text
B站中视频：1920x1080，3-8 分钟
YouTube Shorts：1080x1920，60 秒内优先
小红书视频：1080x1440 或 1080x1920
抖音视频：1080x1920
公众号视频号：1080x1920
```

### 5.2 单条视频结构标准

每条 AI 科普短视频建议使用 6 段式结构：

```text
0-3秒：强钩子
3-8秒：问题/痛点
8-25秒：核心解释
25-45秒：屏录/案例/证据
45-65秒：结论/对比/避坑
65-90秒：行动建议/关注理由
```

### 5.3 每条视频必须具备的元素

1. 首屏大字结论。
2. 至少一个屏录、截图、数据卡或来源卡。
3. 至少一处关键词高亮字幕。
4. 至少一张信息卡。
5. 结尾明确给出观点或行动建议。
6. 发布文案和标题至少 2 个备选。
7. 封面至少 2 个备选。
8. 人工审核通过后才能导出最终发布包。

---

## 6. 平台整体架构

### 6.1 架构总览

```text
┌──────────────────────────────────────────────┐
│                 Desktop App                   │
│       选题 / 脚本 / 分镜 / 预览 / 审核           │
└──────────────────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│                Local API Layer                │
│      项目管理 / 任务调度 / 文件管理 / Provider    │
└──────────────────────────────────────────────┘
                      │
        ┌─────────────┼────────────────┐
        ▼             ▼                ▼
┌────────────┐ ┌──────────────┐ ┌────────────────┐
│ SQLite DB  │ │ Local Files  │ │ Provider Adapters │
│ 元数据      │ │ 素材与产物     │ │ LLM/TTS/Image等 │
└────────────┘ └──────────────┘ └────────────────┘
        │             │                │
        └─────────────┼────────────────┘
                      ▼
┌──────────────────────────────────────────────┐
│              Production Pipeline              │
│  选题→资料→脚本→分镜→素材→配音→字幕→渲染→QA      │
└──────────────────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│              Render Engine                    │
│        Remotion + FFmpeg + Audio Pipeline      │
└──────────────────────────────────────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│              Publish Package                  │
│   final.mp4 / cover.png / title.md / assets    │
└──────────────────────────────────────────────┘
```

---

## 7. 推荐技术栈

### 7.1 总体技术选型

```text
语言：TypeScript
包管理：pnpm
Monorepo：Turborepo
桌面端：Electron
前端 UI：React + Vite
视频渲染：Remotion
音视频处理：FFmpeg
本地服务：Fastify / tRPC
数据库：SQLite
ORM：Drizzle ORM
文件处理：Node.js fs + sharp
队列：SQLite Job Queue + PQueue
录屏：Electron desktopCapturer + FFmpeg
浏览器自动化：Playwright
字幕：ASS / SRT / Remotion Text Layer
日志：pino
测试：Vitest + Playwright
打包：electron-builder
配置管理：dotenv + 本地设置表
密钥存储：keytar
```

### 7.2 为什么选 Electron

选择 Electron 而不是纯 Web 的原因：

1. 需要访问本地文件系统。
2. 需要调用 FFmpeg。
3. 需要本地录屏。
4. 需要管理大量素材文件。
5. 需要本地队列和渲染任务。
6. 未来可打包成桌面软件。
7. 与前端开发能力匹配。

### 7.3 为什么选 React + Remotion

Remotion 基于 React，非常适合代码化视频生产。平台的 UI 和视频模板都使用 React 生态，可以复用组件思想。

例如：

```text
普通 UI 组件：Button、Card、Timeline
视频组件：HookCard、SubtitleLayer、ScreenRecordFrame、CompareTable
```

这样可以把视频当成“可编程页面”来开发。

### 7.4 为什么选 SQLite

本项目是本地优先平台，SQLite 足够稳定，适合保存：

1. 项目元数据。
2. 脚本版本。
3. 分镜数据。
4. 素材引用。
5. 渲染任务。
6. QA记录。
7. 发布记录。
8. 成本记录。

后续如果变成云端协作平台，可以迁移到 PostgreSQL。

---

## 8. Monorepo 项目结构

推荐目录结构：

```text
ai-science-video-studio/
├── apps/
│   ├── desktop/                 # Electron 桌面端
│   ├── local-api/               # 本地 API 服务
│   └── remotion-renderer/        # Remotion 视频模板与渲染入口
│
├── packages/
│   ├── core/                    # 核心类型、状态机、业务规则
│   ├── db/                      # 数据库 schema、migration、DAO
│   ├── ai-providers/            # LLM/TTS/Image/Video Provider 抽象层
│   ├── recorder/                # 录屏、截图、裁切、标注
│   ├── render-core/             # 渲染任务、FFmpeg 封装、导出逻辑
│   ├── templates/               # 视频模板、封面模板、字幕模板
│   ├── subtitle/                # 字幕切分、ASS/SRT生成、关键词高亮
│   ├── audio/                   # TTS、BGM、混音、响度处理
│   ├── qa/                      # 质量检查、合规检查、发布前检查
│   ├── content-engine/          # 选题、脚本、分镜、发布文案生成
│   ├── file-store/              # 本地素材目录、hash、缓存
│   └── shared-ui/               # UI组件库
│
├── workspace/                   # 默认工作区
│   ├── projects/
│   ├── assets/
│   ├── templates/
│   ├── exports/
│   └── logs/
│
├── scripts/
│   ├── dev.ts
│   ├── render.ts
│   ├── migrate.ts
│   └── seed.ts
│
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
└── README.md
```

---

## 9. 本地工作区目录设计

每条视频都应该独立成一个项目目录。

```text
workspace/
└── projects/
    └── 2026-06-15-ai-agent-explained/
        ├── project.json
        ├── sources/
        │   ├── source-001.md
        │   └── source-002.md
        ├── scripts/
        │   ├── script-v1.json
        │   ├── script-v2.json
        │   └── final-script.json
        ├── storyboard/
        │   └── storyboard.json
        ├── screen-records/
        │   ├── raw/
        │   ├── clips/
        │   └── annotations/
        ├── images/
        │   ├── generated/
        │   ├── screenshots/
        │   └── edited/
        ├── audio/
        │   ├── voice/
        │   ├── bgm/
        │   └── mixed/
        ├── subtitles/
        │   ├── subtitle.srt
        │   ├── subtitle.ass
        │   └── subtitle.json
        ├── renders/
        │   ├── preview.mp4
        │   ├── final.mp4
        │   └── final-compressed.mp4
        ├── covers/
        │   ├── cover-a.png
        │   └── cover-b.png
        ├── publish/
        │   ├── title-options.md
        │   ├── description.md
        │   ├── tags.md
        │   └── publish-checklist.md
        └── qa/
            ├── qa-report.json
            └── human-review.md
```

---

## 10. 核心数据模型

### 10.1 Project

```ts
type Project = {
  id: string;
  title: string;
  slug: string;
  status: ProjectStatus;
  contentType: ContentType;
  platformTargets: PlatformTarget[];
  durationTarget: number;
  createdAt: string;
  updatedAt: string;
  workspacePath: string;
};
```

### 10.2 ProjectStatus

```ts
type ProjectStatus =
  | "topic_draft"
  | "researching"
  | "research_done"
  | "script_draft"
  | "script_approved"
  | "storyboard_draft"
  | "storyboard_approved"
  | "assets_pending"
  | "assets_ready"
  | "voice_pending"
  | "voice_ready"
  | "subtitle_ready"
  | "render_pending"
  | "rendered"
  | "qa_pending"
  | "qa_passed"
  | "exported"
  | "published"
  | "archived";
```

### 10.3 ContentType

```ts
type ContentType =
  | "tool_review"
  | "workflow_tutorial"
  | "case_demo"
  | "concept_explainer"
  | "ai_news_commentary"
  | "comparison"
  | "myth_busting"
  | "developer_lab";
```

### 10.4 Script

```ts
type Script = {
  id: string;
  projectId: string;
  version: number;
  title: string;
  hook: string;
  corePoint: string;
  targetAudience: string;
  tone: "sharp" | "calm" | "excited" | "professional" | "storytelling";
  estimatedDuration: number;
  segments: ScriptSegment[];
  reviewStatus: "draft" | "approved" | "rejected";
};
```

### 10.5 ScriptSegment

```ts
type ScriptSegment = {
  id: string;
  order: number;
  role:
    | "hook"
    | "problem"
    | "explanation"
    | "evidence"
    | "demo"
    | "comparison"
    | "conclusion"
    | "cta";

  voiceText: string;
  subtitleText: string;
  visualIntent: string;
  evidenceRequired: boolean;
  sourceIds: string[];
  estimatedSeconds: number;

  emphasisWords: string[];
  emotion: "neutral" | "surprise" | "serious" | "warning" | "excited";
};
```

### 10.6 Storyboard

```ts
type Storyboard = {
  id: string;
  projectId: string;
  scriptId: string;
  scenes: StoryboardScene[];
};
```

### 10.7 StoryboardScene

```ts
type StoryboardScene = {
  id: string;
  segmentId: string;
  order: number;
  startTime: number;
  endTime: number;

  visualType:
    | "hook_card"
    | "info_card"
    | "screen_record"
    | "screenshot"
    | "comparison_table"
    | "timeline"
    | "ai_image"
    | "ai_video"
    | "facecam"
    | "ending_card";

  templateId: string;
  assetIds: string[];
  layoutConfig: Record<string, any>;
  motionConfig: Record<string, any>;
};
```

### 10.8 Asset

```ts
type Asset = {
  id: string;
  projectId: string;
  type:
    | "screen_record"
    | "screenshot"
    | "ai_image"
    | "ai_video"
    | "voice"
    | "bgm"
    | "sfx"
    | "cover"
    | "source_doc";

  filePath: string;
  originalFilePath?: string;
  hash: string;
  duration?: number;
  width?: number;
  height?: number;
  metadata: Record<string, any>;
  licenseStatus: "owned" | "generated" | "licensed" | "unknown";
  createdAt: string;
};
```

### 10.9 QAReport

```ts
type QAReport = {
  id: string;
  projectId: string;
  renderId: string;
  checks: QACheck[];
  finalStatus: "pass" | "warning" | "fail";
  reviewerNote: string;
};
```

### 10.10 QACheck

```ts
type QACheck = {
  name: string;
  category: "content" | "visual" | "audio" | "subtitle" | "compliance" | "export";
  status: "pass" | "warning" | "fail";
  message: string;
  autoFixAvailable: boolean;
};
```

---

## 11. 数据库表设计

### 11.1 projects

```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  status TEXT NOT NULL,
  content_type TEXT NOT NULL,
  platform_targets TEXT NOT NULL,
  duration_target INTEGER NOT NULL,
  workspace_path TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### 11.2 sources

```sql
CREATE TABLE sources (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT,
  source_type TEXT NOT NULL,
  content TEXT,
  summary TEXT,
  credibility_level TEXT,
  created_at TEXT NOT NULL
);
```

### 11.3 scripts

```sql
CREATE TABLE scripts (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  hook TEXT NOT NULL,
  core_point TEXT NOT NULL,
  target_audience TEXT,
  tone TEXT,
  estimated_duration INTEGER,
  review_status TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

### 11.4 script_segments

```sql
CREATE TABLE script_segments (
  id TEXT PRIMARY KEY,
  script_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  segment_order INTEGER NOT NULL,
  role TEXT NOT NULL,
  voice_text TEXT NOT NULL,
  subtitle_text TEXT NOT NULL,
  visual_intent TEXT,
  evidence_required INTEGER DEFAULT 0,
  source_ids TEXT,
  estimated_seconds INTEGER,
  emphasis_words TEXT,
  emotion TEXT
);
```

### 11.5 storyboards

```sql
CREATE TABLE storyboards (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  script_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

### 11.6 storyboard_scenes

```sql
CREATE TABLE storyboard_scenes (
  id TEXT PRIMARY KEY,
  storyboard_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  segment_id TEXT NOT NULL,
  scene_order INTEGER NOT NULL,
  start_time REAL,
  end_time REAL,
  visual_type TEXT NOT NULL,
  template_id TEXT,
  asset_ids TEXT,
  layout_config TEXT,
  motion_config TEXT
);
```

### 11.7 assets

```sql
CREATE TABLE assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  type TEXT NOT NULL,
  file_path TEXT NOT NULL,
  original_file_path TEXT,
  hash TEXT NOT NULL,
  duration REAL,
  width INTEGER,
  height INTEGER,
  metadata TEXT,
  license_status TEXT,
  created_at TEXT NOT NULL
);
```

### 11.8 render_jobs

```sql
CREATE TABLE render_jobs (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  status TEXT NOT NULL,
  render_type TEXT NOT NULL,
  progress REAL DEFAULT 0,
  error_message TEXT,
  output_path TEXT,
  started_at TEXT,
  finished_at TEXT,
  created_at TEXT NOT NULL
);
```

### 11.9 qa_reports

```sql
CREATE TABLE qa_reports (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  render_job_id TEXT NOT NULL,
  final_status TEXT NOT NULL,
  checks_json TEXT NOT NULL,
  reviewer_note TEXT,
  created_at TEXT NOT NULL
);
```

### 11.10 publish_packages

```sql
CREATE TABLE publish_packages (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  video_path TEXT NOT NULL,
  cover_path TEXT,
  title_options TEXT,
  description TEXT,
  tags TEXT,
  checklist_json TEXT,
  exported_at TEXT NOT NULL
);
```

### 11.11 provider_configs

```sql
CREATE TABLE provider_configs (
  id TEXT PRIMARY KEY,
  provider_type TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  config_json TEXT NOT NULL,
  enabled INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### 11.12 cost_logs

```sql
CREATE TABLE cost_logs (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  provider_name TEXT NOT NULL,
  task_type TEXT NOT NULL,
  input_units REAL,
  output_units REAL,
  estimated_cost REAL,
  created_at TEXT NOT NULL
);
```

---

## 12. 核心模块设计

## 12.1 选题管理模块

### 功能目标

选题管理模块负责保存、筛选、评分和排期所有视频选题。

### 核心功能

1. 新建选题。
2. 选题分类。
3. 选题评分。
4. 热度标记。
5. 难度标记。
6. 预计制作成本。
7. 预计转化价值。
8. 关联来源资料。
9. 生成脚本草稿。
10. 标记发布结果。

### 选题评分维度

```text
热点程度：1-10
实用程度：1-10
争议程度：1-10
演示可行性：1-10
屏录素材可获得性：1-10
账号定位匹配度：1-10
制作成本：1-10
商业转化潜力：1-10
```

### 选题优先级公式

```text
总分 =
热点程度 * 0.15 +
实用程度 * 0.20 +
演示可行性 * 0.20 +
屏录素材可获得性 * 0.15 +
账号定位匹配度 * 0.20 +
商业转化潜力 * 0.10 -
制作成本 * 0.10
```

---

## 12.2 资料与事实卡模块

### 功能目标

防止 AI 科普视频变成“幻觉科普”。每条视频里的事实、结论、排名、数据、工具能力，都必须能追溯到来源或实测证据。

### 核心功能

1. 添加资料来源。
2. 粘贴网页内容。
3. 保存截图证据。
4. 保存工具实测结果。
5. 生成资料摘要。
6. 标记可信等级。
7. 将资料绑定到脚本片段。
8. 生成事实卡。
9. 发布前检查“无来源断言”。

### 来源类型

```text
official_doc       官方文档
product_page       产品官网
paper              论文
news               新闻
video_reference    视频参考
self_test          自己实测
screenshot         截图
screen_record      录屏
manual_note        人工笔记
```

### 事实卡字段

```ts
type FactCard = {
  id: string;
  claim: string;
  sourceIds: string[];
  evidenceType: "official" | "self_test" | "third_party" | "opinion";
  confidence: "high" | "medium" | "low";
  canShowOnVideo: boolean;
  displayText: string;
};
```

### 关键规则

1. 没有来源的强断言必须标红。
2. 工具排名类内容必须保留测试依据。
3. 涉及价格、模型能力、政策、更新日期的内容必须人工确认。
4. AI 生成内容只能作为草稿，不能直接作为事实。
5. 视频里出现的“第一”“最强”“完全免费”等词必须进入 QA 检查。

---

## 12.3 脚本导演模块

### 功能目标

脚本导演模块负责把选题变成短视频脚本，不只是生成文案，而是生成可拍、可剪、可渲染的结构化脚本。

### 支持的脚本模板

#### 模板一：工具快评型

```text
1. 这个工具最近很火，但我试完发现它只适合三类人。
2. 先说结论。
3. 它最强的地方是什么。
4. 实测演示。
5. 最大问题是什么。
6. 值不值得用。
7. 适合谁，不适合谁。
```

#### 模板二：工作流拆解型

```text
1. 我用 AI 把一个复杂任务拆成了 5 步。
2. 普通人原来怎么做。
3. AI 介入后流程怎么变。
4. 屏录演示核心步骤。
5. 关键提示词/工具组合。
6. 最终结果展示。
7. 可复制建议。
```

#### 模板三：概念解释型

```text
1. 很多人听过这个词，但其实理解错了。
2. 用一句话解释。
3. 用生活类比解释。
4. 用真实 AI 场景解释。
5. 常见误区。
6. 普通人怎么用。
7. 一句话总结。
```

#### 模板四：对比测评型

```text
1. 同一个任务，我交给 3 个 AI 工具。
2. 先看最终结果。
3. 第一个工具表现。
4. 第二个工具表现。
5. 第三个工具表现。
6. 对比表。
7. 结论和推荐。
```

#### 模板五：避坑型

```text
1. 这个 AI 用法看起来很爽，但很容易踩坑。
2. 常见错误是什么。
3. 为什么会错。
4. 正确做法。
5. 实操演示。
6. 避坑清单。
7. 总结。
```

### 脚本质量评分

脚本生成后必须自动评分：

```text
首 3 秒钩子强度：0-10
结论是否前置：0-10
是否有实证画面：0-10
是否有冲突/反差：0-10
是否适合短视频节奏：0-10
是否过度抽象：0-10
是否有发布价值：0-10
是否存在事实风险：0-10
```

### 脚本验收标准

1. 开头 3 秒必须能独立成立。
2. 前 8 秒必须告诉观众为什么要继续看。
3. 每 10-15 秒必须有一次视觉变化。
4. 至少一段必须绑定证据素材。
5. 字幕不能像文章朗读。
6. 结尾必须有一句可传播的总结。

---

## 12.4 分镜模块

### 功能目标

把脚本转成可渲染的视频场景。

### 分镜生成原则

素材优先级：

```text
屏录 > 实拍 > 截图 > 数据卡 > 信息卡 > AI图 > AI视频
```

原因：

1. 屏录和实拍最能证明真实。
2. 截图和数据卡能提升可信度。
3. 信息卡适合解释复杂概念。
4. AI 图适合氛围和辅助理解。
5. AI 视频不稳定，不应作为主要证据。

### 分镜类型

```text
hook_card          首屏钩子卡
screen_record      屏录片段
screenshot_zoom    截图放大
info_card          信息卡
compare_table      对比表
step_list          步骤卡
timeline           时间线
myth_card          误区卡
warning_card       警告卡
result_card        结果卡
facecam_clip       真人补丁
ending_card        结尾卡
```

### 分镜字段

```json
{
  "scene_id": "scene_001",
  "segment_id": "seg_001",
  "visual_type": "hook_card",
  "duration": 3,
  "template": "hook_big_text_v1",
  "main_text": "别再乱学 AI 工具了",
  "sub_text": "真正有用的是这 3 类",
  "motion": "fast_zoom_in",
  "sound_effect": "hit_01",
  "evidence_required": false
}
```

---

## 12.5 屏录证据模块

### 功能目标

这是平台最重要的升级点。真实 AI 科普视频必须让观众看到“你真的试过”。

### 核心功能

1. 选择窗口录制。
2. 选择区域录制。
3. 浏览器页面录制。
4. 鼠标轨迹高亮。
5. 按键显示。
6. 自动裁切无效区域。
7. 自动生成局部放大镜头。
8. 添加步骤标记。
9. 截取短片段。
10. 绑定到分镜场景。

### 技术实现方案

#### 方案一：Electron desktopCapturer

适合手动录屏。

```text
优点：集成简单，适合本地桌面应用
缺点：高级裁切、音频控制、编码参数需要额外处理
```

#### 方案二：FFmpeg 录屏

适合稳定录制固定区域。

```text
优点：可控性强，编码稳定
缺点：不同系统命令不同
```

#### 方案三：Playwright 自动录屏

适合录制网页工具操作流程。

```text
优点：可重复、可自动化、适合批量工具演示
缺点：对复杂交互和登录态处理更麻烦
```

### 推荐组合

```text
手动实测：Electron desktopCapturer
网页工具演示：Playwright
裁切转码：FFmpeg
标注放大：Remotion
```

### 屏录片段结构

```ts
type ScreenRecordClip = {
  id: string;
  projectId: string;
  rawPath: string;
  clipPath: string;
  startTime: number;
  endTime: number;
  crop: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  annotations: Annotation[];
};
```

### 标注类型

```ts
type Annotation =
  | { type: "cursor_highlight"; time: number; x: number; y: number }
  | { type: "zoom"; start: number; end: number; rect: Rect }
  | { type: "text_callout"; time: number; text: string; position: Position }
  | { type: "arrow"; time: number; from: Position; to: Position };
```

---

## 12.6 视频模板系统

### 功能目标

用 Remotion 建立一套可复用、可组合、可配置的视频模板系统。

### 模板层级

```text
Composition
├── Scene
│   ├── Background
│   ├── MainVisual
│   ├── SubtitleLayer
│   ├── InfoOverlay
│   ├── MotionEffects
│   └── Watermark
└── AudioTrack
```

### 必须开发的模板

#### 1. 首帧钩子模板

```text
hook_big_text_v1
hook_warning_v1
hook_question_v1
hook_vs_v1
hook_result_first_v1
hook_myth_busting_v1
```

#### 2. 信息卡模板

```text
info_card_simple_v1
info_card_definition_v1
info_card_three_points_v1
info_card_pros_cons_v1
info_card_score_v1
```

#### 3. 屏录模板

```text
screen_record_full_v1
screen_record_phone_frame_v1
screen_record_zoom_callout_v1
screen_record_before_after_v1
screen_record_step_demo_v1
```

#### 4. 对比模板

```text
compare_two_columns_v1
compare_three_tools_v1
compare_score_table_v1
compare_before_after_v1
```

#### 5. 结论模板

```text
conclusion_one_sentence_v1
conclusion_who_should_use_v1
conclusion_checklist_v1
conclusion_warning_v1
```

#### 6. 封面模板

```text
cover_big_claim_v1
cover_tool_review_v1
cover_warning_v1
cover_ranking_v1
cover_before_after_v1
cover_question_v1
```

### 模板配置示例

```json
{
  "templateId": "hook_big_text_v1",
  "theme": "dark_tech",
  "mainText": "AI 科普号别再做成新闻搬运了",
  "subText": "真正有用的是实测和证据",
  "accentWords": ["别再", "实测", "证据"],
  "duration": 3,
  "motion": {
    "type": "zoom_in",
    "intensity": 0.4
  },
  "background": {
    "type": "gradient_grid",
    "color": "blue"
  }
}
```

---

## 12.7 字幕系统

### 功能目标

字幕不是简单显示文案，而是短视频节奏的一部分。

### 字幕规则

```text
单行建议：8-14 个中文字符
最多两行
关键词高亮
不要整段堆满屏幕
每 1.2-2.5 秒切换一次字幕
重要词提前出现
疑问句可以单独成行
结论句必须加重
```

### 字幕类型

```text
normal_subtitle       普通字幕
keyword_subtitle      关键词高亮
karaoke_subtitle      逐词高亮
big_claim_subtitle    大字强调
side_note_subtitle    旁注字幕
warning_subtitle      警告字幕
```

### 字幕数据结构

```ts
type SubtitleCue = {
  id: string;
  start: number;
  end: number;
  text: string;
  highlightedWords: string[];
  style: "normal" | "big" | "warning" | "keyword" | "karaoke";
  position: "bottom" | "middle" | "top";
};
```

### 字幕生成流程

```text
脚本文案
  ↓
断句
  ↓
生成字幕 cue
  ↓
关键词识别
  ↓
时间粗分配
  ↓
TTS 音频生成
  ↓
根据音频时长微调
  ↓
生成 ASS / Remotion 字幕层
```

---

## 12.8 TTS 与声音系统

### 功能目标

让配音从“能听”升级到“像人在讲”。

### 声音策略

推荐准备 3 套声音：

```text
主声音：稳定、清晰、可信
情绪声音：适合爆点、吐槽、惊讶
正式声音：适合硬核解释和教程
```

### 情绪标签

```text
neutral       普通解释
serious       严肃提醒
excited       兴奋发现
warning       避坑警告
surprise      反差爆点
calm          总结沉淀
```

### 停连词规则

平台必须支持自动插入停顿：

```text
但是，
问题来了，
真正关键的是，
先说结论，
这就是坑点，
注意看这里，
最后给你一句话总结。
```

### 配音生成流程

```text
脚本分段
  ↓
按 segment 生成 TTS
  ↓
失败重试
  ↓
人工试听
  ↓
单段替换
  ↓
统一响度
  ↓
合成主音轨
```

### 音频处理标准

```text
人声响度：优先清晰
BGM 永远低于人声
重要结论处降低 BGM
开头可加短音效
结尾可加品牌记忆音
避免全程轰炸式音效
```

---

## 12.9 BGM 与音效系统

### 功能目标

BGM 不只是背景，它决定视频节奏和情绪。

### BGM 分类

```text
tech_fast       快节奏科技感
tech_calm       冷静科普感
warning         避坑警告感
case_demo       实操演示感
future          未来趋势感
light_fun       轻松吐槽感
```

### 音效分类

```text
hit             开头重击
whoosh          转场
click           按钮/步骤
pop             关键词出现
error           避坑警告
success         结果展示
```

### 混音规则

1. 人声优先。
2. BGM 自动 ducking。
3. 强音效只放在转折点。
4. 结论句不叠复杂音效。
5. 不使用无授权热门音乐。

---

## 12.10 AI Provider 抽象层

### 功能目标

不同 AI 服务会变化，平台不能和某一个模型绑定。

### Provider 类型

```text
LLMProvider        文案、脚本、摘要、标题
ImageProvider      图片生成
VideoProvider      视频生成，可选
TTSProvider        配音
ASRProvider        字幕对齐
MusicProvider      BGM生成，可选
SearchProvider     资料检索，可选
```

### Provider 接口示例

```ts
interface LLMProvider {
  name: string;
  generateScript(input: ScriptGenerateInput): Promise<ScriptGenerateOutput>;
  generateStoryboard(input: StoryboardGenerateInput): Promise<StoryboardGenerateOutput>;
  generateTitles(input: TitleGenerateInput): Promise<TitleGenerateOutput>;
  summarizeSource(input: SourceSummarizeInput): Promise<SourceSummarizeOutput>;
}
```

```ts
interface TTSProvider {
  name: string;
  synthesize(input: TTSInput): Promise<TTSOutput>;
}
```

```ts
interface ImageProvider {
  name: string;
  generateImage(input: ImageGenerateInput): Promise<ImageGenerateOutput>;
}
```

### Provider 调用必须记录

```text
调用时间
模型名称
输入摘要
输出文件
失败原因
重试次数
估算成本
是否进入最终视频
```

---

## 13. 渲染系统设计

### 13.1 渲染流程

```text
Project
  ↓
读取 final-script.json
  ↓
读取 storyboard.json
  ↓
检查素材是否齐全
  ↓
生成 Remotion Composition Props
  ↓
渲染视频画面
  ↓
合成人声
  ↓
混入 BGM 和 SFX
  ↓
烧录字幕
  ↓
压缩转码
  ↓
写入元数据
  ↓
生成预览版和发布版
```

### 13.2 渲染任务状态

```ts
type RenderJobStatus =
  | "queued"
  | "preflight"
  | "rendering_video"
  | "mixing_audio"
  | "burning_subtitle"
  | "encoding"
  | "completed"
  | "failed"
  | "cancelled";
```

### 13.3 渲染前检查

```text
脚本是否通过审核
分镜是否通过审核
所有素材是否存在
所有音频是否生成
字幕是否生成
封面是否生成
时长是否在目标范围
是否存在无来源强断言
是否存在版权未知素材
```

### 13.4 导出规格

```text
preview.mp4              低码率预览
final.mp4                标准发布版
final_high_quality.mp4   高质量存档版
cover.png                默认封面
cover-a.png              A版封面
cover-b.png              B版封面
publish.md               发布文案
qa-report.json           审核报告
```

---

## 14. QA 审核系统

### 14.1 为什么必须有 QA

AI 科普视频的最大风险不是画面差，而是：

1. 事实错。
2. 工具能力夸大。
3. 标题误导。
4. 字幕读不清。
5. 配音像机器人。
6. 素材没有版权。
7. 视频模板重复。
8. 开头没有吸引力。
9. 没有实证画面。
10. 导出后音量或字幕出错。

所以，QA 是核心生产环节，不是可选功能。

### 14.2 自动 QA 项

```text
是否超过目标时长
是否低于最低时长
是否缺少首帧钩子
是否缺少证据素材
是否缺少字幕
字幕是否过长
字幕是否超出安全区
人声音量是否过低
BGM 是否盖过人声
是否存在 unknown license 素材
是否存在无来源强断言
是否存在敏感夸张词
是否缺少封面
是否缺少发布文案
是否缺少 AI 标识说明
```

### 14.3 人工 QA 项

```text
开头是否想继续看
结论是否清楚
讲解是否像人话
屏录是否看得清
有没有废话
有没有误导
有没有可信度
有没有账号记忆点
有没有值得评论的点
```

### 14.4 QA 评分

```text
Hook Score：首 3 秒
Proof Score：证据强度
Clarity Score：清晰度
Pacing Score：节奏
Voice Score：声音自然度
Visual Score：视觉完成度
Compliance Score：合规度
Publish Score：发布价值
```

建议每条视频 QA 总分低于 75 不导出最终发布包。

---

## 15. 发布资产包系统

### 15.1 发布包内容

每条视频最终生成：

```text
final.mp4
cover-a.png
cover-b.png
title-options.md
description.md
hashtags.md
comment-pinned.md
qa-report.json
source-summary.md
```

### 15.2 标题生成规则

标题必须生成不同风格版本：

```text
结论型
避坑型
悬念型
对比型
收益型
教程型
吐槽型
```

示例：

```text
结论型：普通人学 AI，最该先学的不是提示词
避坑型：别再乱试 AI 工具了，真正有用的是这 3 类
悬念型：我试了 10 个 AI 工具，最后只留下 3 个
对比型：同一个任务，3 个 AI 工具差距太明显了
收益型：这个 AI 工作流，能直接省掉一半剪辑时间
教程型：用 AI 做短视频，其实只需要这 5 步
吐槽型：AI 科普号最大的问题，就是都在装懂
```

### 15.3 发布文案结构

```text
第一行：一句强观点
第二行：解释这条视频解决什么
第三行：引导评论
第四行：标签
```

### 15.4 平台适配

#### 抖音

```text
强钩子
短标题
少废话
评论引导强
适合 45-60 秒
```

#### B站

```text
标题可以更信息化
简介可放工具和资料
适合 1-5 分钟扩展版
评论区可放补充资料
```

#### 小红书

```text
封面更重要
标题更像笔记
适合清单、避坑、教程
文案要可收藏
```

#### YouTube Shorts

```text
节奏更快
开头更直接
英文字幕可扩展
注意 AI 内容标识
```

---

## 16. UI 页面规划

### 16.1 首页 Dashboard

功能：

1. 今日待生产视频。
2. 当前项目状态。
3. 渲染队列。
4. QA 待审核。
5. 发布待处理。
6. 最近 7 天产出。
7. 成本统计。
8. 视频表现记录。

### 16.2 选题库页面

功能：

1. 新建选题。
2. 选题评分。
3. 选题分类。
4. 筛选高优先级选题。
5. 生成脚本。
6. 绑定资料。
7. 标记已发布。

### 16.3 项目详情页面

Tabs：

```text
概览
资料
脚本
分镜
素材
录屏
配音
字幕
渲染
QA
发布
复盘
```

### 16.4 脚本编辑页

功能：

1. 结构化脚本编辑。
2. 分段编辑。
3. 字幕预览。
4. 情绪标签。
5. 绑定来源。
6. 一键重写某段。
7. 脚本评分。
8. 版本对比。

### 16.5 分镜编辑页

功能：

1. 时间线视图。
2. 场景卡片。
3. 场景模板选择。
4. 素材绑定。
5. 动效配置。
6. 预览单个场景。
7. 拖拽调整顺序。
8. 自动检查缺失素材。

### 16.6 录屏页面

功能：

1. 选择窗口。
2. 选择区域。
3. 开始录制。
4. 停止录制。
5. 裁切片段。
6. 添加放大。
7. 添加箭头和标注。
8. 绑定到分镜。

### 16.7 配音页面

功能：

1. 选择声音。
2. 分段生成。
3. 分段试听。
4. 替换某句。
5. 调整语速。
6. 调整停顿。
7. 导出整条 voice track。

### 16.8 字幕页面

功能：

1. 自动断句。
2. 调整时间。
3. 关键词高亮。
4. 字幕样式预览。
5. 安全区检查。
6. 导出 ASS/SRT。

### 16.9 渲染页面

功能：

1. 预渲染检查。
2. 低清预览。
3. 高清导出。
4. 查看日志。
5. 失败重试。
6. 打开导出目录。

### 16.10 QA 页面

功能：

1. 自动 QA 报告。
2. 人工审核 checklist。
3. 问题定位。
4. 一键回到对应模块修改。
5. 通过/驳回。
6. 生成最终发布包。

### 16.11 发布页面

功能：

1. 查看最终视频。
2. 选择封面。
3. 选择标题。
4. 复制发布文案。
5. 复制标签。
6. 标记发布平台。
7. 记录发布时间。
8. 后续填写数据表现。

### 16.12 数据复盘页面

功能：

1. 播放量。
2. 点赞。
3. 评论。
4. 收藏。
5. 转发。
6. 完播率。
7. 3 秒留存。
8. 标题表现。
9. 封面表现。
10. 模板表现。

---

## 17. 开发阶段规划

## 阶段一：工程底座

### 目标

搭好项目基础，不急着接 AI。

### 任务

1. 初始化 pnpm monorepo。
2. 建立 Electron + React + Vite。
3. 建立 local-api。
4. 建立 SQLite + Drizzle。
5. 建立 workspace 文件目录。
6. 建立项目状态机。
7. 建立日志系统。
8. 建立基础 UI 框架。

### 产物

```text
可启动桌面端
可创建项目
可保存项目到数据库
可生成项目目录
可查看项目状态
```

### 验收标准

1. 新建项目后数据库有记录。
2. 本地目录自动创建。
3. 项目状态可以流转。
4. 应用重启后数据不丢失。

---

## 阶段二：脚本与分镜系统

### 目标

把内容生产从“文本”变成“结构化视频工程”。

### 任务

1. 创建选题库。
2. 创建脚本编辑器。
3. 创建脚本 JSON schema。
4. 创建脚本模板库。
5. 创建分镜编辑器。
6. 创建分镜 JSON schema。
7. 建立脚本评分系统。
8. 建立分镜素材缺失检查。

### 产物

```text
一个选题可以生成脚本
脚本可以拆成多个 segment
segment 可以生成 storyboard scene
scene 可以绑定模板
```

### 验收标准

1. 可以手动创建一条完整 60 秒脚本。
2. 可以把脚本拆成 6-8 个分镜。
3. 每个分镜有明确 visualType。
4. 分镜能被后续渲染系统读取。

---

## 阶段三：Remotion 模板系统

### 目标

先做出稳定、统一、可复用的视频画面。

### 任务

1. 建立 Remotion 项目。
2. 开发 HookCard 模板。
3. 开发 InfoCard 模板。
4. 开发 CompareTable 模板。
5. 开发 ScreenRecordFrame 模板。
6. 开发 SubtitleLayer。
7. 开发 EndingCard。
8. 接入 storyboard props。

### 产物

```text
可以根据 storyboard 渲染一条无配音测试视频
```

### 验收标准

1. 一个项目可以渲染出 preview.mp4。
2. 画面比例正确。
3. 字幕安全区正确。
4. 模板风格统一。
5. 修改 JSON 后画面变化正确。

---

## 阶段四：屏录证据系统

### 目标

补齐平台最重要的“真实感”和“可信度”。

### 任务

1. 接入 Electron 录屏。
2. 支持窗口选择。
3. 支持区域录制。
4. 保存 raw screen record。
5. 支持裁切。
6. 支持片段截取。
7. 支持局部放大。
8. 支持箭头和文字标注。
9. 支持绑定到分镜。

### 产物

```text
可以录制一个 AI 工具操作过程
可以裁成 5-10 秒片段
可以放入视频分镜中
```

### 验收标准

1. 屏录文件正常保存。
2. 录屏片段可以裁切。
3. 裁切后可预览。
4. 屏录片段能进入 Remotion 模板。
5. 最终视频里屏录清晰可读。

---

## 阶段五：TTS、字幕和音频系统

### 目标

完成视频声音层。

### 任务

1. 建立 TTS Provider 接口。
2. 支持分段 TTS。
3. 支持语速、情绪、停顿配置。
4. 建立字幕断句器。
5. 生成 subtitle.json。
6. 生成 ASS/SRT。
7. 接入 BGM。
8. 接入音效。
9. FFmpeg 混音。
10. 音量自动检查。

### 产物

```text
有配音、有字幕、有BGM、有音效的完整视频
```

### 验收标准

1. 人声清晰。
2. 字幕和人声基本同步。
3. BGM 不压人声。
4. 可以替换单段配音。
5. 可以重新生成字幕。

---

## 阶段六：AI Provider 与内容生成

### 目标

让平台具备 AI 辅助生产能力，但不把 AI 输出当最终成品。

### 任务

1. 建立 LLM Provider。
2. 建立 Image Provider。
3. 建立 TTS Provider。
4. 建立 Provider 配置页。
5. API Key 本地安全存储。
6. 生成脚本草稿。
7. 生成分镜草稿。
8. 生成标题候选。
9. 生成封面文案。
10. 生成发布文案。

### 产物

```text
输入选题后，AI 可以辅助生成脚本、分镜、标题和发布文案
```

### 验收标准

1. AI 生成内容可编辑。
2. 所有 AI 输出都有版本记录。
3. 所有 AI 调用有日志。
4. AI 失败不会破坏项目状态。
5. 可切换不同 Provider。

---

## 阶段七：QA 与发布资产包

### 目标

让平台产出的东西达到发布标准。

### 任务

1. 自动 QA 检查。
2. 人工 QA checklist。
3. QA 评分。
4. QA 问题定位。
5. 最终发布包导出。
6. 标题候选导出。
7. 封面候选导出。
8. 标签和简介导出。
9. 发布状态记录。

### 产物

```text
每条视频都有完整 publish package
```

### 验收标准

1. QA 不通过不能导出 final。
2. 发布包文件完整。
3. 标题、封面、文案可复制。
4. 可以记录发布平台和发布时间。

---

## 阶段八：复盘与优化系统

### 目标

让平台从“生成工具”升级为“内容增长系统”。

### 任务

1. 手动录入播放数据。
2. 记录标题版本。
3. 记录封面版本。
4. 记录模板版本。
5. 记录内容类型。
6. 统计不同模板效果。
7. 统计不同标题类型效果。
8. 统计不同选题类型效果。
9. 生成复盘报告。
10. 反向推荐选题方向。

### 产物

```text
可以知道什么内容、模板、标题更有效
```

### 验收标准

1. 每条视频有发布数据。
2. 可以按栏目筛选表现。
3. 可以按模板筛选表现。
4. 可以根据数据调整下一批选题。

---

## 18. API 设计

### 18.1 Project API

```text
POST   /projects
GET    /projects
GET    /projects/:id
PATCH  /projects/:id
DELETE /projects/:id
POST   /projects/:id/status
```

### 18.2 Topic API

```text
POST   /topics
GET    /topics
PATCH  /topics/:id
POST   /topics/:id/score
POST   /topics/:id/create-project
```

### 18.3 Script API

```text
POST   /projects/:id/scripts
GET    /projects/:id/scripts
GET    /scripts/:scriptId
PATCH  /scripts/:scriptId
POST   /scripts/:scriptId/approve
POST   /scripts/:scriptId/regenerate-segment
```

### 18.4 Storyboard API

```text
POST   /projects/:id/storyboards
GET    /projects/:id/storyboards
PATCH  /storyboards/:id
POST   /storyboards/:id/approve
POST   /storyboards/:id/reorder-scenes
```

### 18.5 Asset API

```text
POST   /projects/:id/assets/import
POST   /projects/:id/assets/generate-image
POST   /projects/:id/assets/record-screen
GET    /projects/:id/assets
DELETE /assets/:assetId
```

### 18.6 Render API

```text
POST   /projects/:id/render/preview
POST   /projects/:id/render/final
GET    /render-jobs
GET    /render-jobs/:id
POST   /render-jobs/:id/cancel
POST   /render-jobs/:id/retry
```

### 18.7 QA API

```text
POST   /projects/:id/qa/run
GET    /projects/:id/qa
POST   /projects/:id/qa/pass
POST   /projects/:id/qa/reject
```

### 18.8 Publish API

```text
POST   /projects/:id/publish-package
GET    /projects/:id/publish-package
PATCH  /projects/:id/publish-record
```

---

## 19. 核心 Prompt 模板

## 19.1 选题转脚本 Prompt

```text
你是一个资深 AI 科普短视频编导。

请基于以下选题，生成一条 45-90 秒的短视频结构化脚本。

要求：
1. 首 3 秒必须有强钩子。
2. 结论前置，不要铺垫太长。
3. 必须包含至少一个可屏录或可截图证明的实证点。
4. 不要写成文章，要像短视频口播。
5. 每 10-15 秒必须有画面变化。
6. 必须输出 JSON。
7. 每个 segment 都要说明适合什么视觉素材。
8. 不确定的事实必须标记 need_source。
9. 不允许编造工具能力。
10. 结尾必须给出一句可传播的总结。

选题：
{{topic}}

目标观众：
{{audience}}

视频类型：
{{contentType}}

输出 JSON 格式：
{
  "title": "",
  "hook": "",
  "corePoint": "",
  "segments": [
    {
      "role": "",
      "voiceText": "",
      "subtitleText": "",
      "visualIntent": "",
      "evidenceRequired": true,
      "needSource": true,
      "estimatedSeconds": 0,
      "emphasisWords": [],
      "emotion": ""
    }
  ]
}
```

## 19.2 脚本转分镜 Prompt

```text
你是一个短视频分镜导演。

请把下面的结构化脚本转成可渲染分镜。

要求：
1. 优先使用屏录、截图、信息卡，不要过度使用 AI 图。
2. 每个分镜必须有 visualType。
3. 每个分镜必须有模板建议。
4. 每个分镜必须有动效建议。
5. 如果需要屏录，请明确录什么。
6. 如果需要信息卡，请给出卡片主文案。
7. 如果需要 AI 图，请给出画面提示词。
8. 输出 JSON。

脚本：
{{scriptJson}}
```

## 19.3 标题生成 Prompt

```text
你是短视频标题策划。

请基于视频内容生成 12 个标题。

要求：
1. 分成结论型、避坑型、悬念型、对比型、收益型、教程型。
2. 不要虚假夸张。
3. 不要过度标题党。
4. 每个标题不超过 26 个中文字符。
5. 给出推荐排序。

视频内容：
{{summary}}
```

## 19.4 QA 检查 Prompt

```text
你是 AI 科普短视频审核员。

请检查以下脚本是否适合发布。

重点检查：
1. 是否有事实风险。
2. 是否有夸大。
3. 是否有无来源强断言。
4. 是否开头无聊。
5. 是否缺少实证。
6. 是否像文章朗读。
7. 是否有观众继续看的理由。
8. 是否适合目标平台。

脚本：
{{scriptJson}}

请输出：
{
  "score": 0,
  "problems": [],
  "fixSuggestions": [],
  "canPublish": false
}
```

---

## 20. 渲染模板主题系统

### 20.1 主题变量

```ts
type Theme = {
  id: string;
  name: string;
  background: string;
  primaryText: string;
  secondaryText: string;
  accent: string;
  warning: string;
  success: string;
  fontFamily: string;
  borderRadius: number;
  shadow: string;
};
```

### 20.2 默认主题

```text
dark_tech        黑底科技风
clean_white      白底知识卡
blue_lab         蓝色实验室
warning_red      避坑警告
creator_black    工具博主风
```

### 20.3 字体规范

```text
标题：粗体、大字、强对比
正文：清晰可读，不要细字
字幕：移动端优先，抗锯齿强
数字：等宽或强识别字体
```

---

## 21. 内容栏目系统

### 栏目一：AI工具真测

```text
定位：测工具，不吹不黑
标准结构：
1. 这个工具解决什么
2. 我实际测试了什么
3. 结果如何
4. 最大优点
5. 最大问题
6. 适合谁
```

### 栏目二：一分钟讲懂 AI

```text
定位：概念科普
标准结构：
1. 很多人误解了这个词
2. 一句话解释
3. 类比解释
4. 真实使用场景
5. 一句话总结
```

### 栏目三：AI工作流拆解

```text
定位：能复制的生产力流程
标准结构：
1. 原来怎么做
2. AI 后怎么做
3. 工具组合
4. 屏录演示
5. 输出结果
6. 可复制清单
```

### 栏目四：AI翻车现场

```text
定位：反差、避坑、真实感
标准结构：
1. 我以为 AI 能完成
2. 实测翻车
3. 为什么翻车
4. 正确做法
5. 结论
```

### 栏目五：AI开发者实验室

```text
定位：结合前端开发能力做差异化
标准结构：
1. 我想用 AI 做一个小工具
2. 需求是什么
3. 技术路线
4. 过程演示
5. 成品展示
6. 源码/模板引导
```

---

## 22. 平台质量标准

### 22.1 内容质量标准

一条视频达到发布标准，必须满足：

```text
开头 3 秒能吸引人
观众 8 秒内知道看下去的理由
至少有一个真实证据素材
没有明显事实错误
讲解足够口语化
结论足够清晰
结尾有记忆点
```

### 22.2 视觉质量标准

```text
字幕不遮挡主体
核心文字 1 秒内可读
屏录内容清晰
信息卡不拥挤
颜色统一
动效克制
没有廉价模板感
```

### 22.3 音频质量标准

```text
人声清楚
BGM 不盖人声
停顿自然
没有机械连读
没有突兀爆音
结论处声音有强调
```

### 22.4 平台生产标准

```text
项目状态可追踪
素材来源可追踪
AI 调用可追踪
渲染失败可恢复
发布包完整
QA 有记录
数据可复盘
```

---

## 23. 开发优先级

### P0 必须优先完成

```text
项目管理
脚本结构化
分镜结构化
Remotion 基础模板
屏录导入与裁切
TTS 分段生成
字幕系统
FFmpeg 合成
QA 检查
发布包导出
```

### P1 第二批完成

```text
AI 脚本生成
AI 分镜生成
AI 图片生成
封面 A/B
录屏标注
BGM 自动混音
事实卡系统
成本统计
标题评分
```

### P2 后续增强

```text
自动热点采集
Playwright 自动演示录制
真人口播补丁
团队协作
云端同步
自动发布
数据接口
多账号矩阵
多语言版本
```

---

## 24. 首批可开发功能清单

### 基础功能

```text
创建项目
项目列表
项目详情
状态流转
本地目录创建
配置页
日志页
```

### 内容功能

```text
选题库
脚本编辑器
脚本模板
分镜编辑器
分镜模板
资料卡
事实卡
```

### 素材功能

```text
导入视频
导入图片
导入音频
屏录
截图
裁切
素材预览
素材绑定
```

### 渲染功能

```text
预览渲染
正式渲染
渲染队列
失败重试
导出目录
压缩版本
```

### 发布功能

```text
封面生成
标题生成
简介生成
标签生成
发布包导出
发布记录
```

### 审核功能

```text
自动检查
人工 checklist
QA 报告
问题修复入口
通过/驳回
```

---

## 25. 本地配置文件设计

```json
{
  "workspacePath": "./workspace",
  "defaultPlatform": "douyin",
  "defaultResolution": {
    "width": 1080,
    "height": 1920
  },
  "defaultFps": 30,
  "defaultTheme": "dark_tech",
  "defaultVoice": "main_voice",
  "ffmpegPath": "",
  "providers": {
    "llm": {
      "provider": "",
      "model": ""
    },
    "tts": {
      "provider": "",
      "voice": ""
    },
    "image": {
      "provider": "",
      "model": ""
    }
  },
  "qa": {
    "minScoreToExport": 75,
    "requireEvidence": true,
    "requireSubtitle": true,
    "requireCover": true
  }
}
```

---

## 26. 命令行工具设计

虽然主要是桌面端，但建议保留 CLI，方便调试和自动化。

```bash
pnpm dev
pnpm build
pnpm db:migrate
pnpm project:create
pnpm render:preview --project <id>
pnpm render:final --project <id>
pnpm qa:run --project <id>
pnpm export:package --project <id>
```

---

## 27. 错误处理与稳定性设计

### 27.1 必须处理的错误

```text
AI Provider 调用失败
TTS 生成失败
FFmpeg 渲染失败
素材文件丢失
字幕时间错误
录屏权限不足
磁盘空间不足
API Key 无效
项目状态异常
```

### 27.2 稳定性策略

1. 所有任务可重试。
2. 所有任务有日志。
3. 所有生成结果有缓存。
4. 所有文件用 hash 管理。
5. 渲染失败不破坏源数据。
6. 每一步都有手动替代方案。
7. AI 失败时可以人工填写。
8. Provider 可以切换。
9. 项目状态只能按状态机流转。
10. 发布包导出前必须 QA。

---

## 28. 安全与隐私

### 28.1 本地优先

平台默认所有项目数据保存在本地。

### 28.2 API Key 安全

1. 不明文写入项目文件。
2. 不导出到发布包。
3. 使用系统安全存储。
4. 日志中隐藏密钥。
5. Provider 调用只记录必要摘要。

### 28.3 素材安全

1. 发布包不包含原始隐私素材。
2. 屏录前提醒关闭敏感窗口。
3. 自动检测可能的邮箱、手机号、Token。
4. 对敏感区域支持模糊处理。

---

## 29. 复盘指标设计

### 29.1 生产指标

```text
单条制作时长
渲染成功率
平均渲染时间
AI 调用成本
人工审核时间
素材复用率
失败重试次数
```

### 29.2 内容指标

```text
播放量
点赞率
评论率
收藏率
转发率
完播率
3 秒留存
平均播放时长
涨粉数
私信数
```

### 29.3 模板指标

```text
不同首帧模板表现
不同封面模板表现
不同标题类型表现
不同栏目表现
不同配音表现
不同视频长度表现
```

---

## 30. 商业化扩展方向

平台做好后，不只是服务自己的账号，还可以扩展为：

1. AI 科普账号生产工具。
2. AI 工具测评内容工厂。
3. 企业 AI 培训短视频生产系统。
4. AI 课程切片系统。
5. AI 工具榜单视频自动化系统。
6. AI 博主素材管理系统。
7. 本地化视频模板渲染 SaaS。
8. 面向前端开发者的 AI 内容生产模板包。

---

## 31. 最终开发顺序建议

建议按以下顺序开发：

```text
1. Monorepo + Electron + SQLite
2. Project 状态机
3. 脚本 JSON 编辑器
4. 分镜 JSON 编辑器
5. Remotion 基础渲染
6. 字幕系统
7. TTS 系统
8. FFmpeg 合成
9. 屏录导入和裁切
10. QA 看板
11. 发布包导出
12. AI Provider 接入
13. 封面与标题系统
14. 复盘系统
15. 自动化增强
```

不要一开始就做最复杂的 AI 视频生成。真正决定平台是不是玩具的，不是有没有 AI 视频模型，而是有没有：

```text
屏录证据层
事实审核层
脚本结构层
字幕信息层
声音质量层
QA 发布层
数据复盘层
```

这六层做起来，平台才有商业级生产能力。

---

## 32. 第一版完成标准

第一版平台完成时，必须能跑通以下完整流程：

```text
新建选题
  ↓
添加资料
  ↓
生成/编辑脚本
  ↓
拆分分镜
  ↓
导入屏录
  ↓
生成配音
  ↓
生成字幕
  ↓
选择模板
  ↓
渲染预览
  ↓
人工 QA
  ↓
导出最终视频
  ↓
生成封面
  ↓
生成发布文案
  ↓
导出发布包
  ↓
记录发布数据
```

第一版不需要做到全自动，但必须做到：

```text
流程完整
产出稳定
质量可控
素材可追溯
失败可恢复
人工可介入
后续可扩展
```

---

## 33. 项目一句话总结

这个平台真正要做的不是“自动生成 AI 视频”，而是把一个真实 AI 科普博主每天要做的工作拆成可管理、可复用、可审核、可渲染、可复盘的生产流水线。

真正的护城河不是模型，而是：

```text
内容结构
实证素材
人设表达
模板工程
审核机制
复盘数据
稳定产能
```

只要围绕这七点开发，这个平台就不是玩具，而是可以支撑账号长期生产的内容操作系统。
