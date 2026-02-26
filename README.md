# ChatGPT Codex MCP Server

MCP server for ChatGPT Codex API via OAuth authentication. Uses your ChatGPT Plus/Pro subscription instead of API credits.

## Features

- **OAuth Authentication** - Login with your ChatGPT Plus/Pro account
- **Codex Models** - Access GPT-5.2 Codex, GPT-5.1 Codex, and more
- **No API Costs** - Uses your existing ChatGPT subscription

## Installation

### Prerequisites

- Node.js 18+
- ChatGPT Plus or Pro subscription
- Claude Code CLI

### 1. Clone Repository

```bash
git clone https://github.com/insightflo/chatgpt-codex-mcp.git
cd chatgpt-codex-mcp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Build

```bash
npm run build
```

### 4. Configure Claude Code

Add to `~/.claude/settings.json` or your project's `.mcp.json`:

```json
{
  "mcpServers": {
    "chatgpt-codex": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/chatgpt-codex-mcp/dist/index.js"]
    }
  }
}
```

> **Important**: Use absolute path. Replace `/ABSOLUTE/PATH/TO/` with your actual path.
>
> Example: `/Users/username/Projects/mcp/chatgpt-codex-mcp/dist/index.js`

### 5. Authenticate

Before using, authenticate with your ChatGPT account:

```bash
node login.mjs
```

Or use the `chatgpt_login` tool from Claude:

```
Claude: [Uses chatgpt_login tool]
```

A browser window will open for OAuth login. Complete the login and return to Claude.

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
