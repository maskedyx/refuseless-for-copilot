<h1 align="center">Refuseless for Copilot Chat</h1>

<p align="center">
  <!-- marketplace-readme:remove-start -->
  <a href="https://marketplace.visualstudio.com/items?itemName=maskedyx.refuseless-for-copilot"><img src="https://img.shields.io/badge/VS%20Code%20Marketplace-Install-007ACC?logo=visualstudiocode&logoColor=white&style=for-the-badge" alt="从 VS Code Marketplace 安装"></a>
  <a href="https://open-vsx.org/extension/maskedyx/refuseless-for-copilot"><img src="https://img.shields.io/badge/Open%20VSX-Install-6A4FB6?style=for-the-badge" alt="从 Open VSX 安装"></a>
  <br/>
  <!-- marketplace-readme:remove-end -->
  <img src="https://img.shields.io/github/v/release/maskedyx/refuseless-for-copilot?style=for-the-badge&label=Version" alt="版本" />
  <img src="https://vsmarketplacebadges.dev/installs-short/maskedyx.refuseless-for-copilot.svg?style=for-the-badge" alt="安装量" />
</p>

<p align="center">
  <a href="https://github.com/maskedyx/refuseless-for-copilot/blob/main/README.md">English</a> |
  简体中文
</p>

**在 Copilot Chat 模型选择器中直接使用 Refuseless 模型系列——无需离开你熟悉的 Copilot 工作流。**

喜欢 Refuseless 托管的开源权重模型，但不想放弃 GitHub Copilot 的 Agent 模式、工具调用和成熟的交互体验？本扩展将 Refuseless 模型接入 Copilot Chat 模型选择器，支持**原生视觉或视觉代理**、**推理强度控制**，并使用你自己的 API Key。

## 为什么选这个扩展？

- **不是替换 Copilot，而是增强它。** 没有新的侧边栏，没有新的聊天界面需要学习。只是在你已经在用的模型选择器中多了新模型。
- **Agent 模式、工具调用、Instructions、MCP、Skills——全部正常运作。** Copilot 的完整能力栈，现在跑在 Refuseless 上。
- **实时模型目录。** 模型列表、上下文长度、视觉支持、推理等级和美元价格均从 [`GET /v1/models`](https://api.refuseless.com/v1/models) 加载；无法访问 API 时使用内置回退列表。
- **需自行提供 API Key，直接向 Refuseless 付费。** 你的 API Key，你的账单，你的速率限制。密钥存储在操作系统密钥链中，不会以明文形式写入磁盘。

## 功能特性

### Refuseless 模型出现在模型选择器中
选择器会列出 Refuseless 目录（`glm-5.3-abliterated`、`deepseek-v4.1-flash-abliterated`、`kimi-k3.1-pro-abliterated`、`minimax-m3.1-flash`、`gemma-4-26b-storyteller` 等），支持长上下文、工具调用和按模型配置的推理强度。

### 原生视觉与视觉代理
`vision: true` 的模型可以直接接收图片附件。不支持原生图片输入的模型可以使用可配置的视觉代理：先由支持视觉的模型描述图片，再把描述随对话发送给主模型。

### 推理强度控制
支持 Refuseless 的 `reasoning_effort` 和 `reasoning_content`。模型允许时可用 `none`/`off` 关闭推理；`low`、`high` 和 `max` 用于设置各模型支持的推理深度。

### 继承 Copilot 的全部能力
因为接入的是 Copilot 原生提供方 API，你可以直接获得完整能力栈：
- **Agent 模式** — 自主多步骤任务
- **工具调用** — 文件编辑、终端、工作区搜索、Git、测试
- **Instructions 与 skills** — `.instructions.md`、`AGENTS.md` 和 skills 均可正常工作
- **提示词缓存统计** — 输出通道会记录 Refuseless 的缓存命中率

### 默认安全
API Key 保存在 VS Code 的 `SecretStorage`（macOS / Windows / Linux 的系统密钥链）中，不会写入 `settings.json` 或 Git 历史。

### 零运行时依赖
纯 VS Code API + Node.js 内置模块。无需 Python、Docker 或本地代理服务。

## 快速开始

### 前置条件

- VS Code 1.116 或更高版本。本扩展依赖非公开的 Copilot Chat API，较新的 VS Code 版本可能导致异常——遇到问题请[提交 issue](https://github.com/maskedyx/refuseless-for-copilot/issues)。
- GitHub Copilot 订阅（Free / Pro / Enterprise，免费版也可用）
- 来自 [refuseless.com](https://refuseless.com) 的 Refuseless API Key（通常以 `abl_` 开头）；使用自定义 `refuseless-copilot.baseUrl` 时也可使用兼容的 provider token。详见 [Refuseless 文档](https://docs.refuseless.com)。

### 安装

根据编辑器使用的扩展市场安装：

1. **Microsoft VS Code** — 从 [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=maskedyx.refuseless-for-copilot) 安装。
2. **使用 Open VSX 的编辑器** — 从 [Open VSX](https://open-vsx.org/extension/maskedyx/refuseless-for-copilot) 安装。

### 使用方法

1. 在命令面板（`Cmd+Shift+P`）运行 **Refuseless: 设置 API Key**
2. 粘贴你的 API Key 或兼容的 provider token
3. 打开 Copilot Chat，点击模型选择器，选择一个 Refuseless 模型
4. 完成——开始对话

## 模型

模型列表会通过配置的 `baseUrl` 从 `https://api.refuseless.com/v1/models` 获取。每个模型的上下文长度、最大输出 token、视觉支持、推理等级和价格均来自目录响应。

API 无法访问时使用的回退列表：

| 模型 ID | 视觉 | 推理等级 | 说明 |
|---|---|---|---|
| `glm-5.3-abliterated` | 仅文本 | `low` / `medium` / `high` / `xhigh` / `max` | 前沿编程与网络安全 |
| `glm-5.3-flash-abliterated` | 支持 | `low` / `medium` / `high` / `xhigh` / `max` | 高性价比网络安全智能 |
| `deepseek-v4.1-flash-abliterated` | 支持 | `off` / `low` / `medium` / `high` / `xhigh` / `max` | 编程 Agent 与终端任务 |
| `kimi-k3.1-pro-abliterated` | 支持 | `low` / `high` / `max` | 去除拒绝行为的 Kimi K3.1 Pro |
| `deepseek-v4.1-flash-fast` | 支持 | `off` / `low` / `high` / `max` | 标准权重 |
| `minimax-m3.1-flash` | 支持 | `low` / `high` / `max` | 标准权重 |
| `kimi-k3.1-pro` | 支持 | `low` / `medium` / `high` / `xhigh` / `max` | 标准权重 |
| `deepseek-v4.1-flash-abliterated-fast` | 支持 | `off` / `low` / `medium` / `high` / `xhigh` / `max` | 快速去拒绝版本 |
| `qwen4-35b-abliterated` | 支持 | `off` / `low` / `medium` / `high` / `xhigh` / `max` | 去除拒绝行为的 Qwen 4 35B |
| `ergo-1.0` | 支持 | `off` / `low` / `medium` / `high` / `xhigh` / `max` | 标准权重 |
| `qwen4-35b` | 支持 | `low` / `high` / `max` | 标准权重 |
| `kimi-3.1-pro-fast` | 支持 | `low` / `high` / `max` | 快速 Kimi 3.1 Pro |

完整列表和价格请查看官方 [Refuseless 模型文档](https://docs.refuseless.com/models)。

## 设置

| 设置 | 默认值 | 说明 |
|---|---|---|
| `refuseless-copilot.baseUrl` | `https://api.refuseless.com/v1` | API 端点——可改为自托管或代理部署地址 |
| `refuseless-copilot.requestHeaders` | `{}` | 聊天补全请求的自定义请求头。[配置指南](https://github.com/maskedyx/refuseless-for-copilot/blob/main/docs/settings/request-headers.zh.md) |
| `refuseless-copilot.maxTokens` | `0` | 最大输出 token 数（`0` 使用 API 默认值），可用于控制成本 |
| `refuseless-copilot.modelIdOverrides` | `{}` | 覆盖模型条目实际发送的 API 模型 ID，仅在对接不同模型名称的第三方 API 时需要修改 |
| `refuseless-copilot.debugMode` | `minimal` | 诊断模式：`minimal` 仅上报 token 用量，`metadata` 输出隐私安全日志，`verbose` 将完整请求 dump 写入扩展全局存储。完整 dump 可能包含敏感提示词、工具 schema、文件片段和图片描述。可用 `Refuseless: 打开请求 Dump 目录` 查看 |
| `refuseless-copilot.visionModel` | *（自动）* | 没有原生图片输入的模型使用的视觉代理。可通过 `Refuseless: 配置视觉代理` 选择 VS Code 模型或 API 端点 |
| `refuseless-copilot.visionPrompt` | *（内置）* | 视觉代理用于描述图片附件的提示词，不影响支持原生视觉的模型 |
| `refuseless-copilot.experimental.stabilizeToolList` | `false` | 实验性功能。尝试预先激活 VS Code/Copilot 虚拟工具，让 Refuseless API 的 `tools` 参数在多轮对话中更完整、更稳定。可能提高上下文缓存命中率，但也可能增加 input tokens。64 个或更少已启用工具时通常无需开启 |

推理强度可在 Copilot Chat 模型选择器中按模型配置。

兼容 API 代理的 `settings.json` 覆盖示例：

```json
{
  "refuseless-copilot.modelIdOverrides": {
    "glm-5.3-abliterated": "your-model-id"
  }
}
```

## 许可证

[MIT](LICENSE)