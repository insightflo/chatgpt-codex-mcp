#!/usr/bin/env node
/**
 * ChatGPT Codex MCP Server
 *
 * MCP server that provides ChatGPT Codex API access via OAuth authentication.
 * Uses your ChatGPT Plus/Pro subscription instead of API credits.
 *
 * Usage:
 *   1. Run authentication: chatgpt-codex-mcp login
 *   2. Configure in Claude Desktop or Claude Code
 *   3. Use the 'chatgpt' tool to interact with Codex
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { login, logout, loadTokens } from "./auth.js";
import { chat, CODEX_MODELS } from "./codex.js";
// Tool definitions
const CHATGPT_TOOL = {
    name: "chatgpt",
    description: "Interact with ChatGPT Codex API using your ChatGPT Plus/Pro subscription. Supports GPT-5.2 Codex, GPT-5.1 Codex, and more.",
    inputSchema: {
        type: "object",
        properties: {
            prompt: {
                type: "string",
                description: "The prompt/question to send to ChatGPT",
            },
            model: {
                type: "string",
                description: "Model to use",
                enum: Object.keys(CODEX_MODELS),
                default: "gpt-5.2-codex",
            },
            system: {
                type: "string",
                description: "Optional system prompt to set context",
            },
        },
        required: ["prompt"],
    },
};
const LOGIN_TOOL = {
    name: "chatgpt_login",
    description: "Authenticate with ChatGPT using OAuth. Opens a browser for login. Requires ChatGPT Plus/Pro subscription.",
    inputSchema: {
        type: "object",
        properties: {},
    },
};
const LOGOUT_TOOL = {
    name: "chatgpt_logout",
    description: "Log out and delete stored authentication tokens.",
    inputSchema: {
        type: "object",
        properties: {},
    },
};
const STATUS_TOOL = {
    name: "chatgpt_status",
    description: "Check authentication status and available models.",
    inputSchema: {
        type: "object",
        properties: {},
    },
};
// Create server
const server = new Server({
    name: "chatgpt-codex-mcp",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [CHATGPT_TOOL, LOGIN_TOOL, LOGOUT_TOOL, STATUS_TOOL],
}));
// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case "chatgpt": {
                if (!args || typeof args.prompt !== "string") {
                    throw new Error("Missing required argument: prompt");
                }
                const prompt = args.prompt;
                const model = args.model || "gpt-5.2-codex";
                const system = args.system;
                const response = await chat(prompt, system, model);
                return {
                    content: [
                        {
                            type: "text",
                            text: response,
                        },
                    ],
                };
            }
            case "chatgpt_login": {
                const tokens = await login();
                if (tokens) {
                    return {
                        content: [
                            {
                                type: "text",
                                text: "Authentication successful! You can now use the chatgpt tool.",
                            },
                        ],
                    };
                }
                else {
                    return {
                        content: [
                            {
                                type: "text",
                                text: "Authentication failed. Please try again.",
                            },
                        ],
                        isError: true,
                    };
                }
            }
            case "chatgpt_logout": {
                logout();
                return {
                    content: [
                        {
                            type: "text",
                            text: "Logged out successfully. Authentication tokens deleted.",
                        },
                    ],
                };
            }
            case "chatgpt_status": {
                const tokens = loadTokens();
                const isAuthenticated = tokens !== null;
                const expiresAt = tokens
                    ? new Date(tokens.expires_at).toISOString()
                    : null;
                const status = [
                    "# ChatGPT Codex MCP Status",
                    "",
                    `**Authenticated**: ${isAuthenticated ? "Yes" : "No"}`,
                    expiresAt ? `**Token Expires**: ${expiresAt}` : "",
                    tokens?.chatgpt_account_id
                        ? `**Account ID**: ${tokens.chatgpt_account_id}`
                        : "",
                    "",
                    "## Available Models",
                    "",
                    ...Object.entries(CODEX_MODELS).map(([id, config]) => `- **${id}**: ${config.name}`),
                    "",
                    "---",
                    isAuthenticated
                        ? "Ready to use! Call `chatgpt` tool with your prompt."
                        : "Run `chatgpt_login` to authenticate.",
                ]
                    .filter(Boolean)
                    .join("\n");
                return {
                    content: [
                        {
                            type: "text",
                            text: status,
                        },
                    ],
                };
            }
            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            content: [
                {
                    type: "text",
                    text: `Error: ${message}`,
                },
            ],
            isError: true,
        };
    }
});
// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("ChatGPT Codex MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
});
