# ChatGPT Codex MCP Server

MCP server for ChatGPT Codex API via OAuth authentication. Uses your ChatGPT Plus/Pro subscription instead of API credits.

## Features

- **OAuth Authentication** - Login with your ChatGPT Plus/Pro account
- **Codex Models** - Access GPT-5.2 Codex, GPT-5.1 Codex, and more
- **No API Costs** - Uses your existing ChatGPT subscription

## Installation

### 1. Clone and Build

```bash
cd ~/Projects/mcp/chatgpt-codex-mcp
npm install
npm run build
```

### 2. Configure Claude Code

Add to `~/.claude/settings.json` or `.mcp.json`:

```json
{
  "mcpServers": {
    "chatgpt-codex": {
      "command": "node",
      "args": ["/Users/YOUR_USERNAME/Projects/mcp/chatgpt-codex-mcp/dist/index.js"]
    }
  }
}
```

### 3. Authenticate

Before using, you need to authenticate:

```bash
node dist/index.js login
```

Or use the `chatgpt_login` tool from Claude.

## Available Tools

| Tool | Description |
|:---|:---|
| `chatgpt` | Send a prompt to ChatGPT Codex |
| `chatgpt_login` | Authenticate with OAuth |
| `chatgpt_logout` | Log out and delete tokens |
| `chatgpt_status` | Check authentication status |

## Available Models

### GPT-5.3 Family (Latest)
| Model | Description |
|:---|:---|
| `gpt-5.3-codex` | GPT-5.3 Codex (High) - **Recommended** |
| `gpt-5.3-codex-spark` | GPT-5.3 Codex Spark (Fast coding) |
| `gpt-5.3-codex-medium` | GPT-5.3 Codex (Medium) |
| `gpt-5.3-codex-low` | GPT-5.3 Codex (Low - Fast) |
| `gpt-5.3-codex-xhigh` | GPT-5.3 Codex (XHigh - Deep reasoning) |

### GPT-5.2 Family
| Model | Description |
|:---|:---|
| `gpt-5.2-codex` | GPT-5.2 Codex (High) |
| `gpt-5.2-codex-medium` | GPT-5.2 Codex (Medium) |
| `gpt-5.2-codex-low` | GPT-5.2 Codex (Low) |
| `gpt-5.2-codex-xhigh` | GPT-5.2 Codex (XHigh) |
| `gpt-5.2` | GPT-5.2 (Non-Codex) |

### GPT-5.1 Family
| Model | Description |
|:---|:---|
| `gpt-5.1-codex` | GPT-5.1 Codex |
| `gpt-5.1-codex-max` | GPT-5.1 Codex Max (Deep reasoning) |
| `gpt-5.1-codex-mini` | GPT-5.1 Codex Mini (Lightweight) |
| `gpt-5.1` | GPT-5.1 (Non-Codex) |

## Usage Example

```
User: Ask ChatGPT to explain quantum computing in simple terms.

Claude: [Uses chatgpt tool]
{
  "prompt": "Explain quantum computing in simple terms",
  "model": "gpt-5.2-codex"
}
```

## Security

- Tokens are stored locally in `~/.chatgpt-codex-mcp/tokens.json`
- OAuth flow uses PKCE for security
- No data is sent to third parties

## Compliance Notice

This tool uses OpenAI's official OAuth authentication flow. It is intended for **personal development use** with your own ChatGPT Plus/Pro subscription.

**NOT intended for:**
- Commercial resale
- Multi-user services
- High-volume automated extraction

For production applications, use the [OpenAI Platform API](https://platform.openai.com/).

## License

MIT
