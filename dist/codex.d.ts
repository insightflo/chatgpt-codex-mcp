/**
 * Codex API Client
 *
 * Calls chatgpt.com/backend-api (Codex) with OAuth tokens
 * Based on OpenAI Codex CLI protocol
 */
export declare const CODEX_BASE_URL = "https://chatgpt.com/backend-api";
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
export declare const CODEX_MODELS: {
    readonly "gpt-5.3-codex": {
        readonly name: "GPT-5.3 Codex";
        readonly effort: "high";
    };
    readonly "gpt-5.3-codex-spark": {
        readonly name: "GPT-5.3 Codex Spark (Fast)";
        readonly effort: "low";
    };
    readonly "gpt-5.3-codex-medium": {
        readonly name: "GPT-5.3 Codex Medium";
        readonly effort: "medium";
    };
    readonly "gpt-5.3-codex-low": {
        readonly name: "GPT-5.3 Codex Low";
        readonly effort: "low";
    };
    readonly "gpt-5.3-codex-xhigh": {
        readonly name: "GPT-5.3 Codex XHigh";
        readonly effort: "xhigh";
    };
    readonly "gpt-5.2-codex": {
        readonly name: "GPT-5.2 Codex";
        readonly effort: "high";
    };
    readonly "gpt-5.2-codex-medium": {
        readonly name: "GPT-5.2 Codex Medium";
        readonly effort: "medium";
    };
    readonly "gpt-5.2-codex-low": {
        readonly name: "GPT-5.2 Codex Low";
        readonly effort: "low";
    };
    readonly "gpt-5.2-codex-xhigh": {
        readonly name: "GPT-5.2 Codex XHigh";
        readonly effort: "xhigh";
    };
    readonly "gpt-5.2": {
        readonly name: "GPT-5.2";
        readonly effort: "high";
    };
    readonly "gpt-5.2-medium": {
        readonly name: "GPT-5.2 Medium";
        readonly effort: "medium";
    };
    readonly "gpt-5.1-codex": {
        readonly name: "GPT-5.1 Codex";
        readonly effort: "high";
    };
    readonly "gpt-5.1-codex-max": {
        readonly name: "GPT-5.1 Codex Max (Deep)";
        readonly effort: "xhigh";
    };
    readonly "gpt-5.1-codex-mini": {
        readonly name: "GPT-5.1 Codex Mini";
        readonly effort: "medium";
    };
    readonly "gpt-5.1": {
        readonly name: "GPT-5.1";
        readonly effort: "high";
    };
    readonly "gpt-5.1-medium": {
        readonly name: "GPT-5.1 Medium";
        readonly effort: "medium";
    };
};
export type CodexModel = keyof typeof CODEX_MODELS;
/**
 * Call Codex API
 */
export declare function callCodex(messages: CodexMessage[], model?: CodexModel, instructions?: string): Promise<string>;
/**
 * Simple chat completion
 */
export declare function chat(prompt: string, systemPrompt?: string, model?: CodexModel): Promise<string>;
