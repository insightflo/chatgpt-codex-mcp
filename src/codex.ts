/**
 * Codex API Client
 *
 * Calls chatgpt.com/backend-api (Codex) with OAuth tokens
 * Based on OpenAI Codex CLI protocol
 */

import { getValidTokens } from "./auth.js";

export const CODEX_BASE_URL = "https://chatgpt.com/backend-api";

export interface CodexMessage {
  role: "user" | "assistant";
  content: string;
}

export interface CodexResponse {
  id: string;
  output?: Array<{
    type: string;
    content?: Array<{
      type: string;
      text?: string;
    }>;
    role?: string;
  }>;
  usage?: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
}

/**
 * Available Codex models
 */
export const CODEX_MODELS = {
  // GPT-5.3 Family (Latest)
  "gpt-5.3-codex": { name: "GPT-5.3 Codex", effort: "high" },
  "gpt-5.3-codex-spark": { name: "GPT-5.3 Codex Spark (Fast)", effort: "low" },
  "gpt-5.3-codex-medium": { name: "GPT-5.3 Codex Medium", effort: "medium" },
  "gpt-5.3-codex-low": { name: "GPT-5.3 Codex Low", effort: "low" },
  "gpt-5.3-codex-xhigh": { name: "GPT-5.3 Codex XHigh", effort: "xhigh" },

  // GPT-5.2 Family
  "gpt-5.2-codex": { name: "GPT-5.2 Codex", effort: "high" },
  "gpt-5.2-codex-medium": { name: "GPT-5.2 Codex Medium", effort: "medium" },
  "gpt-5.2-codex-low": { name: "GPT-5.2 Codex Low", effort: "low" },
  "gpt-5.2-codex-xhigh": { name: "GPT-5.2 Codex XHigh", effort: "xhigh" },
  "gpt-5.2": { name: "GPT-5.2", effort: "high" },
  "gpt-5.2-medium": { name: "GPT-5.2 Medium", effort: "medium" },

  // GPT-5.1 Family
  "gpt-5.1-codex": { name: "GPT-5.1 Codex", effort: "high" },
  "gpt-5.1-codex-max": { name: "GPT-5.1 Codex Max (Deep)", effort: "xhigh" },
  "gpt-5.1-codex-mini": { name: "GPT-5.1 Codex Mini", effort: "medium" },
  "gpt-5.1": { name: "GPT-5.1", effort: "high" },
  "gpt-5.1-medium": { name: "GPT-5.1 Medium", effort: "medium" },
} as const;

export type CodexModel = keyof typeof CODEX_MODELS;

/**
 * Default Codex instructions
 */
const DEFAULT_INSTRUCTIONS = `You are a helpful AI coding assistant. You help with programming tasks, answer questions about code, and assist with software development.

Be concise and direct in your responses. Provide code examples when appropriate.`;

/**
 * Normalize model name to base model
 */
function normalizeModel(model: string): string {
  return model
    .replace(/-medium$|-low$|-high$|-xhigh$|-spark$|-max$|-mini$/, "")
    .replace(/-codex-spark$/, "-codex");
}

/**
 * Parse SSE stream to extract final response
 */
function parseSseStream(sseText: string): CodexResponse | null {
  const lines = sseText.split("\n");

  for (const line of lines) {
    if (line.startsWith("data: ")) {
      try {
        const data = JSON.parse(line.slice(6));

        // Look for response.done event
        if (data.type === "response.done" || data.type === "response.completed") {
          return data.response as CodexResponse;
        }
      } catch {
        // Skip malformed JSON
      }
    }
  }

  return null;
}

/**
 * Extract text from Codex response
 */
function extractResponseText(response: CodexResponse): string {
  if (!response.output) {
    return "";
  }

  // Find message output with text content
  for (const item of response.output) {
    if (item.type === "message" && item.content) {
      for (const content of item.content) {
        if (content.type === "output_text" && content.text) {
          return content.text;
        }
      }
    }
  }

  return "";
}

/**
 * Call Codex API
 */
export async function callCodex(
  messages: CodexMessage[],
  model: CodexModel = "gpt-5.2-codex",
  instructions?: string
): Promise<string> {
  const tokens = await getValidTokens();
  if (!tokens) {
    throw new Error("Not authenticated. Please login first using chatgpt_login.");
  }

  if (!tokens.chatgpt_account_id) {
    throw new Error("Could not extract ChatGPT account ID from token.");
  }

  const modelConfig = CODEX_MODELS[model];
  const baseModel = normalizeModel(model);
  const finalInstructions = instructions || DEFAULT_INSTRUCTIONS;

  // Build request body in Codex format
  const requestBody = {
    model: baseModel,
    instructions: finalInstructions,
    input: messages,
    stream: true,
    store: false,
    reasoning: {
      effort: modelConfig.effort,
      summary: "auto",
    },
    text: {
      verbosity: "medium",
    },
  };

  console.error(`[chatgpt-codex-mcp] Calling ${baseModel} with effort=${modelConfig.effort}`);

  const response = await fetch(`${CODEX_BASE_URL}/codex/responses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${tokens.access_token}`,
      "chatgpt-account-id": tokens.chatgpt_account_id,
      "OpenAI-Beta": "responses=experimental",
      "originator": "codex_cli_rs",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.error(`[chatgpt-codex-mcp] API error: ${response.status} - ${text}`);

    if (response.status === 401) {
      throw new Error("Authentication expired. Please login again using chatgpt_login.");
    }
    if (response.status === 429) {
      throw new Error("Rate limited. Please wait and try again.");
    }
    if (response.status === 400) {
      throw new Error(`Bad request: ${text}`);
    }
    throw new Error(`Codex API error: ${response.status} - ${text}`);
  }

  // Handle SSE stream
  const sseText = await response.text();
  const codexResponse = parseSseStream(sseText);

  if (!codexResponse) {
    console.error("[chatgpt-codex-mcp] Could not parse SSE response");
    throw new Error("Failed to parse Codex response");
  }

  const outputText = extractResponseText(codexResponse);

  if (!outputText) {
    console.error("[chatgpt-codex-mcp] No text in response:", JSON.stringify(codexResponse, null, 2));
    throw new Error("Empty response from Codex");
  }

  return outputText;
}

/**
 * Simple chat completion
 */
export async function chat(
  prompt: string,
  systemPrompt?: string,
  model: CodexModel = "gpt-5.2-codex"
): Promise<string> {
  const messages: CodexMessage[] = [
    { role: "user", content: prompt }
  ];

  return callCodex(messages, model, systemPrompt);
}
