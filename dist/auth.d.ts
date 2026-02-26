/**
 * OAuth 2.0 Authentication for OpenAI Codex
 *
 * Uses OpenAI's official OAuth flow (same as official Codex CLI)
 */
export declare const CLIENT_ID = "app_EMoamEEZ73f0CkXaXp7hrann";
export declare const AUTHORIZE_URL = "https://auth.openai.com/oauth/authorize";
export declare const TOKEN_URL = "https://auth.openai.com/oauth/token";
export declare const REDIRECT_URI = "http://localhost:1455/auth/callback";
export declare const SCOPE = "openid profile email offline_access";
export interface TokenData {
    access_token: string;
    refresh_token: string;
    expires_at: number;
    chatgpt_account_id?: string;
}
export interface PKCEPair {
    verifier: string;
    challenge: string;
}
/**
 * Generate random state for CSRF protection
 */
export declare function createState(): string;
/**
 * Decode JWT to extract payload
 */
export declare function decodeJWT(token: string): Record<string, unknown> | null;
/**
 * Load tokens from file
 */
export declare function loadTokens(): TokenData | null;
/**
 * Save tokens to file
 */
export declare function saveTokens(tokens: TokenData): void;
/**
 * Exchange authorization code for tokens
 */
export declare function exchangeCodeForTokens(code: string, verifier: string): Promise<TokenData | null>;
/**
 * Refresh access token
 */
export declare function refreshAccessToken(refreshToken: string): Promise<TokenData | null>;
/**
 * Get valid tokens (refresh if needed)
 */
export declare function getValidTokens(): Promise<TokenData | null>;
/**
 * Start OAuth login flow
 */
export declare function login(): Promise<TokenData | null>;
/**
 * Logout (delete tokens)
 */
export declare function logout(): void;
