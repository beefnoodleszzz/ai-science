# 贡献指南 (Contributing Guide)

感谢你为 `ai-science` 做出贡献！为保证平台（Electron + Remotion + FFmpeg + SQLite）的长期稳定性、安全性及高性能，请遵循以下开发指南。

## 核心原则

1.  **安全优先 (Electron Security)**：
    *   所有 `BrowserWindow` 必须启用 `contextIsolation: true`、`nodeIntegration: false` 及 `sandbox: true`。
    *   禁止直接暴露原生 Node APIs 或 IPC 模块。所有交互必须通过 `preload.ts` 内的强类型白名单 façade 进行。
    *   验证所有主进程 IPC 的 `event.senderFrame` 来源以确保其可信度。
2.  **不阻塞主进程 (Non-blocking performance)**：
    *   主进程中禁止使用任何同步 I/O 函数（如 `fs.readFileSync`）或同步 shell 执行（如 `execSync`）。
    *   长耗时渲染任务或提供者处理必须通过队列或专门的服务层进行异步限流。
3.  **零明文密钥 (No cleartext secrets)**：
    *   API 密钥应使用 Electron 的 `safeStorage` 进行本地加密，禁止直接写入 `.env` 或本地明文 JSON。
    *   日志输出必须经过脱敏过滤，过滤掉可能包含 API Key 的 Payload。

## 本地开发工作流

### 1. 运行环境准备
*   安装 Node.js >= 18.0.0 (推荐 v20)
*   安装 pnpm >= 10.x (`corepack enable`)
*   安装系统 FFmpeg 和 ffprobe (可通过 `brew install ffmpeg` 或 `apt install ffmpeg` 安装)

### 2. 生命周期脚本
*   `pnpm dev`: 启动本地开发环境 (Vite + local-api + Electron)。
*   `pnpm build`: 编译所有 packages 和 apps。
*   `pnpm test:unit`: 运行所有单元测试 (Vitest)。
*   `pnpm render:smoke`: 执行 3 秒静态渲染冒烟测试，生成渲染结果到 `artifacts/smoke.mp4` 并检查格式。
*   `pnpm package:dir`: 构建桌面端应用包。

## 代码审查 checklist (PR 发起前自查)

在发起 Pull Request 前，请确保符合以下核查条件：

*   [ ] **安全**：没有在 preload 中泄露强力的 Node APIs，主进程中添加了 sender url 校验。
*   [ ] **数据**：导入资产文件时使用了 `getFileHash` 自动去重，数据库写入操作符合 schema 并处理了异常。
*   [ ] **音频与渲染**：视频输出通过了 ffprobe 元数据存在性核查；配音音频经过了 `loudnorm` 双遍响度标准化。
*   [ ] **性能**：没有滥用 `Promise.all` 导致的并发风暴；Remotion 并发进行了 os/memory 级动态限流。
*   [ ] **测试**：添加了适当的单元测试以覆盖新的纯业务逻辑函数，且 `pnpm test:unit` 全部通过。
*   [ ] **回退**：在 PR 描述中写明了万一发布失败的开关配置、快照恢复或回退分支。
