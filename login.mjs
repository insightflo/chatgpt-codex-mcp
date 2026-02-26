#!/usr/bin/env node
/**
 * Standalone login script for chatgpt-codex-mcp
 * Run: node login.mjs
 */

import { login } from "./dist/auth.js";

console.log("Starting ChatGPT OAuth login...");
const tokens = await login();

if (tokens) {
  console.log("\n✅ Login successful!");
  console.log(`Account ID: ${tokens.chatgpt_account_id || "N/A"}`);
  console.log(`Token expires: ${new Date(tokens.expires_at).toLocaleString()}`);
} else {
  console.log("\n❌ Login failed.");
  process.exit(1);
}
