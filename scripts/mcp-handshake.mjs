import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const EXPECTED_TOOL_COUNT = 18;
const SYNTHETIC_KEY = "fake-test-key";
const TIMEOUT_MS = Number(process.env.HANDSHAKE_TIMEOUT_MS ?? 600000);

const mcp = JSON.parse(readFileSync("mcp.json", "utf8"));
const server = mcp.mcpServers["korean-dart"];

const child = spawn(server.command, server.args, {
  env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", DART_API_KEY: SYNTHETIC_KEY },
  stdio: ["pipe", "pipe", "pipe"]
});

let stderr = "";
child.stderr.setEncoding("utf8");
child.stderr.on("data", (chunk) => { stderr += chunk; });

const pending = new Map();
let buffer = "";
child.stdout.setEncoding("utf8");
child.stdout.on("data", (chunk) => {
  buffer += chunk;
  let newline;
  while ((newline = buffer.indexOf("\n")) >= 0) {
    const line = buffer.slice(0, newline).trim();
    buffer = buffer.slice(newline + 1);
    if (!line) continue;
    let message;
    try { message = JSON.parse(line); } catch { continue; }
    const waiter = pending.get(message.id);
    if (waiter) { pending.delete(message.id); waiter(message); }
  }
});

let nextId = 1;
function send(method, params) {
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
  });
}

const timer = setTimeout(() => {
  console.error(`handshake timed out after ${TIMEOUT_MS}ms\n${stderr.replaceAll(SYNTHETIC_KEY, "***")}`);
  child.kill();
  process.exit(1);
}, TIMEOUT_MS);

const started = Date.now();
const init = await send("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "korean-dart-plugin-handshake", version: "0.1.0" }
});
child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);
const listed = await send("tools/list", {});
clearTimeout(timer);
child.kill();

const names = (listed.result?.tools ?? []).map((tool) => tool.name);
console.log(JSON.stringify({
  check: "initialize+tools/list",
  command: [server.command, ...server.args].join(" "),
  serverInfo: init.result?.serverInfo ?? null,
  protocolVersion: init.result?.protocolVersion ?? null,
  elapsedMs: Date.now() - started,
  toolCount: names.length,
  tools: names
}, null, 2));

if (init.error || listed.error || names.length !== EXPECTED_TOOL_COUNT) {
  console.error(`expected ${EXPECTED_TOOL_COUNT} tools`);
  process.exit(1);
}
process.exit(0);
