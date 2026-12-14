<h1 align="center">Refuseless for Copilot Chat</h1>

<p align="center">
  <!-- marketplace-readme:remove-start -->
  <a href="https://marketplace.visualstudio.com/items?itemName=maskedyx.refuseless-for-copilot"><img src="https://img.shields.io/badge/VS%20Code%20Marketplace-Install-007ACC?logo=visualstudiocode&logoColor=white&style=for-the-badge" alt="Install from VS Code Marketplace"></a>
  <a href="https://open-vsx.org/extension/maskedyx/refuseless-for-copilot"><img src="https://img.shields.io/badge/Open%20VSX-Install-6A4FB6?style=for-the-badge" alt="Install from Open VSX"></a>
  <br/>
  <!-- marketplace-readme:remove-end -->
  <img src="https://img.shields.io/github/v/release/maskedyx/refuseless-for-copilot?style=for-the-badge&label=Version" alt="Version" />
  <img src="https://vsmarketplacebadges.dev/installs-short/maskedyx.refuseless-for-copilot.svg?style=for-the-badge" alt="Installs" />
</p>

<p align="center">
  English |
  <a href="https://github.com/maskedyx/refuseless-for-copilot/blob/main/README.zh-cn.md">简体中文</a>
</p>

**Pick the Refuseless model lineup from the Copilot Chat model picker — and keep everything else Copilot already gives you.**

Love Refuseless's hosted open-weight lineup but don't want to give up GitHub Copilot's agent mode, tool calling, and polished UI? This extension adds the Refuseless models to the Copilot Chat model selector — with **native vision or Vision Proxy**, **reasoning effort control**, and your own API key.

## Why this extension?

- **Don't replace Copilot — power it up.** No new sidebar, no new chat UI to learn. Just new models in the picker you already use.
- **Agent mode, tool calling, instructions, MCP, skills — all of it still works.** Copilot's entire stack, now running on Refuseless.
- **Live model catalog.** Models, context limits, vision support, reasoning levels, and USD pricing are loaded from [`GET /v1/models`](https://api.refuseless.com/v1/models), with a built-in fallback lineup if the API is unreachable.
- **BYOK, pay Refuseless directly.** Your API key, your bill, your rate limits. Stored in the OS keychain, never on disk.

## Features

### Refuseless models in the model picker
The picker lists the Refuseless catalog (`glm-5.3-abliterated`, `deepseek-v4.1-flash-abliterated`, `kimi-k3.1-pro-abliterated`, `minimax-m3.1-flash`, `gemma-4-26b-storyteller`, and more), with long context, tool calling, and per-model reasoning effort controls.

### Native Vision and Vision Proxy
Models with `vision: true` handle image attachments natively. Models without native image input can use a configurable Vision Proxy: an image-capable model first describes each attachment, then the main model receives the description with the conversation.

### Reasoning Effort Control
Supports Refuseless's `reasoning_effort` and `reasoning_content`. `none`/`off` disables reasoning when the model allows it; `low`, `high`, and `max` set the reasoning depth accepted by each model.

### Inherits Every Copilot Capability
Because this plugs into Copilot's native provider API, you get the full stack for free:
- **Agent mode** — autonomous multi-step tasks
- **Tool calling** — file edits, terminal, workspace search, Git, tests
- **Instructions & skills** — all your `.instructions.md`, `AGENTS.md`, and skills just work
- **Prompt caching stats** — Refuseless's cache hit rate logged in the output channel so you can see the savings

### Secure by Default
API key lives in VS Code's `SecretStorage` (OS keychain on macOS / Windows / Linux). Never in `settings.json`, never in your Git history.

### Zero Runtime Dependencies
Pure VS Code API + Node.js built-ins. No Python, no Docker, no local proxy server to babysit.

## Getting Started

### Prerequisites

- VS Code 1.116 or later. This extension relies on non-public Copilot Chat APIs that may break on newer VS Code versions — [report an issue](https://github.com/maskedyx/refuseless-for-copilot/issues) if you hit one.
- GitHub Copilot subscription (Free / Pro / Enterprise — the free tier works)
- Refuseless API key (starts with `abl_`) from [refuseless.com](https://refuseless.com), or a compatible provider token when using a custom `refuseless-copilot.baseUrl`. See the [Refuseless docs](https://docs.refuseless.com).

### Installation

Install from the registry used by your editor:

1. **Microsoft VS Code** — install from [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=maskedyx.refuseless-for-copilot).
2. **Editors that use Open VSX** — install from [Open VSX](https://open-vsx.org/extension/maskedyx/refuseless-for-copilot).

### Usage

1. Run **Refuseless: Set API Key** from the Command Palette (`Cmd+Shift+P`)
2. Paste your key or compatible provider token
3. Open Copilot Chat, click the model picker, and choose a Refuseless model
4. That's it — chat away

## Models

The model list is fetched from `https://api.refuseless.com/v1/models` using the configured `baseUrl`. Each model's context length, max output tokens, vision support, reasoning levels, and pricing come from the catalog response.

The fallback lineup used when the API is unreachable:

| Model ID | Vision | Reasoning Efforts | Notes |
|---|---|---|---|
| `glm-5.3-abliterated` | Text only | `low` / `medium` / `high` / `xhigh` / `max` | Frontier coding and cybersecurity |
| `glm-5.3-flash-abliterated` | Yes | `low` / `medium` / `high` / `xhigh` / `max` | Cost-effective cyber intelligence |
| `deepseek-v4.1-flash-abliterated` | Yes | `off` / `low` / `medium` / `high` / `xhigh` / `max` | Coding agents and terminal work |
| `kimi-k3.1-pro-abliterated` | Yes | `low` / `high` / `max` | Kimi K3.1 Pro with refusals removed |
| `deepseek-v4.1-flash-fast` | Yes | `off` / `low` / `high` / `max` | Standard weights |
| `minimax-m3.1-flash` | Yes | `low` / `high` / `max` | Standard weights |
| `kimi-k3.1-pro` | Yes | `low` / `medium` / `high` / `xhigh` / `max` | Standard weights |
| `deepseek-v4.1-flash-abliterated-fast` | Yes | `off` / `low` / `medium` / `high` / `xhigh` / `max` | Fast abliterated variant |
| `qwen4-35b-abliterated` | Yes | `off` / `low` / `medium` / `high` / `xhigh` / `max` | Qwen 4 35B with refusals removed |
| `ergo-1.0` | Yes | `off` / `low` / `medium` / `high` / `xhigh` / `max` | Standard weights |
| `qwen4-35b` | Yes | `low` / `high` / `max` | Standard weights |
| `kimi-3.1-pro-fast` | Yes | `low` / `high` / `max` | Fast Kimi 3.1 Pro |

See the official [Refuseless Models documentation](https://docs.refuseless.com/models) for the full lineup and pricing.

## Settings

| Setting | Default | Description |
|---|---|---|
| `refuseless-copilot.baseUrl` | `https://api.refuseless.com/v1` | API endpoint — change for self-hosted / proxied deployments |
| `refuseless-copilot.requestHeaders` | `{}` | Custom headers for chat completions. [Configuration guide](https://github.com/maskedyx/refuseless-for-copilot/blob/main/docs/settings/request-headers.en.md) |
| `refuseless-copilot.maxTokens` | `0` | Max output tokens (`0` = API default). Useful for cost control |
| `refuseless-copilot.modelIdOverrides` | `{}` | Override the API model ID sent for a model entry. Only needed for compatible third-party APIs with different model names |
| `refuseless-copilot.debugMode` | `minimal` | Diagnostic mode: `minimal` for token usage only, `metadata` for privacy-preserving logs, or `verbose` for full request dumps and pipeline snapshots under extension global storage. Full dumps may include sensitive prompt text, tool schemas, file snippets, and image descriptions. Use `Refuseless: Open Request Dumps Folder` to open the dump location |
| `refuseless-copilot.visionModel` | *(auto)* | Vision Proxy used by models without native image input. Configure a VS Code model or API endpoint with `Refuseless: Configure Vision Proxy` |
| `refuseless-copilot.visionPrompt` | *(built-in)* | Prompt used by the Vision Proxy to describe image attachments. It does not affect models with native vision |
| `refuseless-copilot.experimental.stabilizeToolList` | `false` | Experimental. Tries to pre-activate VS Code/Copilot virtual tools so the Refuseless API `tools` parameter is more complete and stable across turns. May improve context-cache hit rate when enabled tools change between turns. Can increase input tokens because more function definitions may be included; cache-hit input tokens are cheaper but still count toward usage. Usually leave it off with 64 or fewer enabled tools unless the tool list still changes across turns |

Reasoning Effort is configured from Copilot Chat's model picker for each model.

Example `settings.json` override for compatible API proxies:

```json
{
  "refuseless-copilot.modelIdOverrides": {
    "glm-5.3-abliterated": "your-model-id"
  }
}
```

## License

[MIT](LICENSE)