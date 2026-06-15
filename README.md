# AI 科普短视频生产平台 (AI Science Video Studio)

本项目是一个面向真实科普内容生产的本地优先短视频生产系统。系统利用代码化视频生成框架 (Remotion) 与音视频底层处理工具 (FFmpeg)，配合 SQLite、Fastify 和 Electron 桌面端，形成一条从“选题规划 -> 脚本分镜 -> 素材采集/录屏 -> 配音/字幕 -> 渲染导出 -> 数据复盘”的完整工业化短视频生产线。

---

## 🚀 快速启动

### 1. 环境准备
确保您的本地开发环境已经安装了以下工具：
*   **Node.js**: >= 18.0.0 (推荐 v20.x 或 v22.x LTS)
*   **pnpm**: >= 10.x
*   **FFmpeg**: 确保系统 `PATH` 路径下有 `ffmpeg` 命令以支持音视频转码及裁剪。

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

---

## 📦 Monorepo 模块划分

本系统采用 pnpm Workspace + Turborepo 进行管理，项目分为 `apps/` (独立应用) 和 `packages/` (共享模块) 两个部分：

```text
ai-science-video-studio/
├── apps/
│   ├── desktop/                 # Electron 桌面客户端 (加载 React + Vite 页面)
│   └── local-api/               # Fastify 本地 API 微服务 (运行 SQLite DB)
├── packages/
│   ├── core/                    # 状态机定义、核心业务类型和数据规则
│   ├── db/                      # SQLite Schema 与 Drizzle ORM 数据访问层 (DAO)
│   ├── file-store/              # 工作区目录自动生成、资产拷贝与 SHA-256 哈希计算
│   └── recorder/                # FFmpeg 视频裁剪与录像辅助工具
└── workspace/                   # 用户本地默认视频生成工作区
    └── projects/                # 各视频项目的独立资源包 (包含 scripts/、audio/、renders/ 等)
```

---

## 🛠️ 数据持久化与数据库设计

本系统使用 SQLite 作为本地轻量化存储，通过 Drizzle ORM 管理 Schema。在本地 Fastify 服务器启动时，会**自动运行数据库迁移 (Migration)** 并创建/更新数据表。

数据库主要包含以下表结构：
*   `projects`: 存储视频项目基础信息、流转状态和保存路径。
*   `scripts` / `script_segments`: 结构化口播脚本及其视觉分段信息。
*   `storyboards` / `storyboard_scenes`: 分镜和 Remotion 模版绑定配置。
*   `assets`: 导入的录屏、配音、图片和 BGM 素材资产。
*   `qa_reports`: 用于自动检查与人工质检的 QA 校验记录。

---

## 🔌 API 接口概览

Fastify 本地微服务默认启动在 `http://127.0.0.1:3001`，为 Electron 客户端提供数据接口：
*   `GET /projects`: 获取所有项目列表
*   `POST /projects`: 创建一个新视频项目 (自动在 workspace 中创建结构化子目录)
*   `GET /projects/:id`: 获取单个项目详情 (包含关联脚本、素材、分镜等)
*   `POST /projects/:id/status`: 根据 `@studio/core` 状态机流转项目状态
*   `POST /projects/:id/scripts`: 创建/保存一版结构化脚本
*   `POST /projects/:id/assets/import`: 导入本地素材 (计算哈希、自动复制到工作区并建立 DB 索引)

---

## 🛡️ 错误处理与稳定性保障

1.  **数据库 WAL 模式**：启用 Write-Ahead Logging 提高并发读取性能。
2.  **Strict Type Check**：全系统严格执行 TypeScript 编译检查，保证开发质量。
3.  **状态机保护**：使用 `@studio/core` 的 `canTransition` 对状态流转进行前置逻辑拦截，防止状态异常。
4.  **文件散列管理**：导入素材时使用 SHA-256 生成唯一指纹防止重名覆盖。
