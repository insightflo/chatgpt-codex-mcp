/**
 * OAuth 2.0 Authentication for OpenAI Codex
 *
 * Uses OpenAI's official OAuth flow (same as official Codex CLI)
 */

import { generatePKCE } from "@openauthjs/openauth/pkce";
import { randomBytes } from "node:crypto";
import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { spawn } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";

// OAuth Constants (from OpenAI Codex CLI)
export const CLIENT_ID = "app_EMoamEEZ73f0CkXaXp7hrann";
export const AUTHORIZE_URL = "https://auth.openai.com/oauth/authorize";
export const TOKEN_URL = "https://auth.openai.com/oauth/token";
export const REDIRECT_URI = "http://localhost:1455/auth/callback";
export const SCOPE = "openid profile email offline_access";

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

const TOKEN_FILE = path.join(os.homedir(), ".chatgpt-codex-mcp", "tokens.json");

/**
 * Generate random state for CSRF protection
 */
export function createState(): string {
  return randomBytes(16).toString("hex");
}

/**
 * Decode JWT to extract payload
 */
export function decodeJWT(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const decoded = Buffer.from(payload, "base64").toString("utf-8");
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

/**
 * Load tokens from file
 */
export function loadTokens(): TokenData | null {
  try {
    if (!fs.existsSync(TOKEN_FILE)) return null;
    const data = fs.readFileSync(TOKEN_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return null;
  }
}

/**
 * Save tokens to file
 */
export function saveTokens(tokens: TokenData): void {
  const dir = path.dirname(TOKEN_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokens, null, 2), "utf-8");
}

/**
 * Exchange authorization code for tokens
 */
export async function exchangeCodeForTokens(
  code: string,
  verifier: string
): Promise<TokenData | null> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: CLIENT_ID,
      code,
      code_verifier: verifier,
      redirect_uri: REDIRECT_URI,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("[chatgpt-codex-mcp] Token exchange failed:", res.status, text);
    return null;
  }

  const json = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };

  if (!json?.access_token || !json?.refresh_token || !json?.expires_in) {
    console.error("[chatgpt-codex-mcp] Token response missing fields");
    return null;
  }

  // Extract account ID from JWT
  const decoded = decodeJWT(json.access_token);
  const accountId = decoded?.["https://api.openai.com/auth"] as { chatgpt_account_id?: string } | undefined;

  return {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_at: Date.now() + json.expires_in * 1000,
    chatgpt_account_id: accountId?.chatgpt_account_id,
  };
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(refreshToken: string): Promise<TokenData | null> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: CLIENT_ID,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("[chatgpt-codex-mcp] Token refresh failed:", res.status, text);
    return null;
  }

  const json = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };

  if (!json?.access_token || !json?.refresh_token || !json?.expires_in) {
    return null;
  }

  const decoded = decodeJWT(json.access_token);
  const accountId = decoded?.["https://api.openai.com/auth"] as { chatgpt_account_id?: string } | undefined;

  return {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_at: Date.now() + json.expires_in * 1000,
    chatgpt_account_id: accountId?.chatgpt_account_id,
  };
}

/**
 * Get valid tokens (refresh if needed)
 */
export async function getValidTokens(): Promise<TokenData | null> {
  const tokens = loadTokens();
  if (!tokens) return null;

  // Refresh if expired (with 5 min buffer)
  if (Date.now() >= tokens.expires_at - 5 * 60 * 1000) {
    console.error("[chatgpt-codex-mcp] Token expired, refreshing...");
    const newTokens = await refreshAccessToken(tokens.refresh_token);
    if (newTokens) {
      saveTokens(newTokens);
      return newTokens;
    }
    return null;
  }

  return tokens;
}

/**
 * Open URL in default browser
 */
function openBrowser(url: string): void {
  const platform = process.platform;
  let cmd: string;

  switch (platform) {
    case "darwin":
      cmd = "open";
      break;
    case "win32":
      cmd = "start";
      break;
    default:
      cmd = "xdg-open";
  }

  spawn(cmd, [url], { detached: true, stdio: "ignore" }).unref();
}

/**
 * Start OAuth login flow
 */
export async function login(): Promise<TokenData | null> {
  const pkce = (await generatePKCE()) as PKCEPair;
  const state = createState();

  // Build authorization URL
  const url = new URL(AUTHORIZE_URL);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", CLIENT_ID);
  url.searchParams.set("redirect_uri", REDIRECT_URI);
  url.searchParams.set("scope", SCOPE);
  url.searchParams.set("code_challenge", pkce.challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("state", state);
  url.searchParams.set("codex_cli_simplified_flow", "true");
  url.searchParams.set("originator", "codex_cli_rs");

  console.error("\n========================================");
  console.error("ChatGPT Codex MCP - OAuth Login");
  console.error("========================================\n");

  // Start local server FIRST, then open browser
  return new Promise((resolve) => {
    const server = createServer((req: IncomingMessage, res: ServerResponse) => {
      if (!req.url?.startsWith("/auth/callback")) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const callbackUrl = new URL(req.url, REDIRECT_URI);
      const code = callbackUrl.searchParams.get("code");
      const returnedState = callbackUrl.searchParams.get("state");

      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(`
        <html>
          <head><title>Authentication Successful</title></head>
          <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #1a1a2e;">
            <div style="text-align: center; color: #eee;">
              <h1 style="color: #10a37f;">Authentication Successful!</h1>
              <p>You can close this window and return to Claude Code.</p>
            </div>
          </body>
        </html>
      `);

      if (returnedState !== state) {
        console.error("[chatgpt-codex-mcp] State mismatch - possible CSRF attack");
        server.close();
        resolve(null);
        return;
      }

      if (!code) {
        console.error("[chatgpt-codex-mcp] No authorization code received");
        server.close();
        resolve(null);
        return;
      }

      // Exchange code for tokens
      exchangeCodeForTokens(code, pkce.verifier)
        .then((tokens) => {
          if (tokens) {
            saveTokens(tokens);
            console.error("\n✅ Authentication successful! Tokens saved.\n");
            console.error(`Account ID: ${tokens.chatgpt_account_id}`);
            console.error(`Token expires: ${new Date(tokens.expires_at).toLocaleString()}`);
          }
          server.close();
          resolve(tokens);
        })
        .catch((err) => {
          console.error("[chatgpt-codex-mcp] Token exchange error:", err);
          server.close();
          resolve(null);
        });
    });

    // Start server FIRST
    server.listen(1455, () => {
      console.error("✓ Callback server started on port 1455");
      console.error("Opening browser for authentication...");
      console.error(`\nIf browser doesn't open, visit:\n${url.toString()}\n`);

      // Open browser AFTER server is ready
      openBrowser(url.toString());
    });

    server.on("error", (err: Error) => {
      console.error("[chatgpt-codex-mcp] Server error:", err.message);
      if ((err as NodeJS.ErrnoException).code === "EADDRINUSE") {
        console.error("Port 1455 is already in use. Another login may be in progress.");
      }
      resolve(null);
    });

    // Timeout after 5 minutes
    const timeout = setTimeout(() => {
      console.error("[chatgpt-codex-mcp] Authentication timeout");
      server.close();
      resolve(null);
    }, 5 * 60 * 1000);

    // Clear timeout if server closes early
    server.on("close", () => {
      clearTimeout(timeout);
    });
  });
}

/**
 * Logout (delete tokens)
 */
export function logout(): void {
  if (fs.existsSync(TOKEN_FILE)) {
    fs.unlinkSync(TOKEN_FILE);
    console.error("[chatgpt-codex-mcp] Logged out - tokens deleted");
  }
}
