# AI 科普短视频生产平台 (AI Science Video Studio)

本项目是一个面向真实科普内容生产的本地优先短视频生产系统。系统利用代码化视频生成框架 (Remotion) 与音视频底层处理工具 (FFmpeg)，配合 SQLite、Fastify 和 Electron 桌面端，形成一条从“选题规划 -> 脚本分镜 -> 素材采集/录屏 -> 配音/字幕 -> 渲染导出 -> 数据复盘”的完整工业化短视频生产线。

---

## 🚀 快速启动

### 1. 环境准备
确保您的本地开发环境已经安装了以下工具：
*   **Node.js**: >= 18.0.0 (推荐 v20.x 或 v22.x LTS)
*   **pnpm**: >= 10.x
*   **FFmpeg / ffprobe**: 确保系统 `PATH` 路径下有 `ffmpeg` 和 `ffprobe` 命令以支持音视频转码、裁剪及元数据校验。

### 2. 安装依赖
在项目根目录下执行：
```bash
pnpm install
```

### 3. 构建全部模块
通过 Turborepo 一键构建所有依赖包和桌面端 React 资源：
```bash
pnpm build
```

### 4. 启动开发服务器
一键并发启动 Fastify API 本地服务、Vite 页面热重载以及 Electron 客户端：
```bash
pnpm dev
```

### 5. 运行测试
*   运行单元测试 suite (Vitest):
    ```bash
    pnpm test:unit
    ```
*   执行 3 秒样片渲染冒烟测试 (Remotion + ffprobe):
    ```bash
    pnpm render:smoke
    ```

---

## 📦 Monorepo 模块划分

本系统采用 pnpm Workspace + Turborepo 进行管理，项目分为 `apps/` (独立应用) 和 `packages/` (共享模块) 两个部分：

```text
ai-science-video-studio/
├── apps/
│   ├── desktop/                 # Electron 桌面客户端 (加载 React + Vite 页面)
│   ├── local-api/               # Fastify 本地 API 微服务 (运行 SQLite DB)
│   └── remotion-renderer/       # Remotion 视频模板与渲染核心应用
├── packages/
│   ├── core/                    # 状态机定义、核心业务类型、错误包络及脱敏过滤
│   ├── db/                      # SQLite Schema 与 Drizzle ORM 数据访问层 (DAO)
│   ├── file-store/              # 工作区目录自动生成、资产拷贝与 SHA-256 哈希计算
│   ├── ai-providers/            # LLM/TTS 提供商集成，具备自动重试、熔断与请求级缓存
│   ├── recorder/                # 录屏源检索 (desktopCapturer) 及视频裁剪辅助工具
│   ├── audio/                   # 响度标准化 (双遍 loudnorm)、音量缩放与 BGM ducking 混合
│   ├── media/                   # 基于 ffprobe 的视频/音频元数据验证和合规性校验
│   ├── logging/                 # 结构化 JSON 日志器 (内置 API Key 脱敏)
│   └── templates/               # Remotion 科普视频的 React 模版组件库
└── workspace/                   # 用户本地默认视频生成工作区
```

---

## 🛡️ 安全与稳定性保障

1.  **Electron 安全边界**：
    *   主窗口开启 `contextIsolation` 与 `sandbox`，禁用 Node Integration 以防止渲染器进程越权。
    *   Preload 只公开白名单 API façade，主进程对所有 IPC 消息进行 `event.senderFrame` 来源检验。
2.  **非阻塞与有界并发**：
    *   主进程完全改用异步 API，高并发的 CPU 长时间任务通过基于 CPU 核心和总内存大小计算的限流渲染队列 (`renderQueue`) 进行排队。
3.  **API 密钥安全存储 (safeStorage)**：
    *   API 密钥使用系统底层钥匙串加密 (`safeStorage`) 保存于本地 `userData/secrets.json`，并由 Electron 主进程在启动时解密、注入到 Fastify 后端子进程的环境变量中，不泄露在磁盘明文或公共日志中。
4.  **音量与媒体质量校验**：
    *   口播旁白自动经过双遍 `loudnorm` (-16 LUFS, LRA 11) 规范化处理；渲染视频导出后，自动调用 `ffprobe` 核查音轨存在性、有效分辨率及音视频流健康度，确保 100% 可分发状态。

---

## 🛠️ 数据持久化与数据库设计

本系统使用 SQLite 作为本地轻量化存储，在本地 Fastify 服务器启动时，会**自动运行数据库迁移 (Migration)** 并创建/更新数据表。
数据库主要包含 `projects`, `scripts`, `script_segments`, `storyboards`, `storyboard_scenes`, `assets`, `qa_reports`, `publish_packages`, `provider_configs`, `cost_logs` 等表结构，并在外键上建立对应索引以加速关联查询。
