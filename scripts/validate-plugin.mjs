import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const PLUGIN_SCHEMA_URL = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const MCP_SCHEMA_URL = "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json";
export const UPSTREAM_PACKAGE = "korean-dart-mcp";
export const UPSTREAM_VERSION = "0.10.11";
export const DISPLAY_NAME = "한국 DART 전자공시 (korean-dart-mcp wrap)";

async function loadSchema(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`schema fetch failed ${response.status} ${url}`);
  }
  return response.json();
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export async function validateManifests() {
  const plugin = readJson("plugin.json");
  const mcp = readJson("mcp.json");
  const cursor = readJson(".cursor-plugin/plugin.json");
  const codex = readJson(".codex-plugin/plugin.json");
  const claudeMcp = readJson(".mcp.json");
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validatePlugin = ajv.compile(await loadSchema(PLUGIN_SCHEMA_URL));
  const validateMcp = ajv.compile(await loadSchema(MCP_SCHEMA_URL));
  const errors = [];
  if (!validatePlugin(plugin)) {
    errors.push(`plugin.json: ${ajv.errorsText(validatePlugin.errors)}`);
  }
  if (!validateMcp(mcp)) {
    errors.push(`mcp.json: ${ajv.errorsText(validateMcp.errors)}`);
  }
  if (Object.hasOwn(plugin, "displayName")) {
    errors.push("plugin.json must not put displayName at the root");
  }
  const displayName = plugin.extensions?.["com.cursor.plugin"]?.displayName;
  if (displayName !== DISPLAY_NAME) {
    errors.push(`unexpected displayName: ${displayName}`);
  }
  if (cursor.displayName !== displayName) {
    errors.push("cursor manifest displayName drifted from the agent extension");
  }
  if (cursor.version !== plugin.version) {
    errors.push("cursor manifest version drifted from plugin.json");
  }
  if (codex.name !== plugin.name || codex.version !== plugin.version) {
    errors.push(".codex-plugin/plugin.json name/version drifted from plugin.json");
  }
  for (const text of [plugin.description, cursor.description, codex.description]) {
    for (const word of ["chrisryugj/korean-dart-mcp", `${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`, "MIT", "감싼", "제휴", "금융감독원", "OpenDART"]) {
      if (!text.includes(word)) {
        errors.push(`description missing ${word}`);
      }
    }
  }
  const variable = plugin.extensions?.["com.cursor.plugin"]?.variables?.properties?.DART_API_KEY;
  const cursorVariable = cursor.variables?.properties?.DART_API_KEY;
  if (!variable || !cursorVariable || variable.default !== undefined || cursorVariable.default !== undefined) {
    errors.push("DART_API_KEY must be declared with no default");
  }
  const required = plugin.extensions?.["com.cursor.plugin"]?.variables?.required;
  const cursorRequired = cursor.variables?.required;
  if (!Array.isArray(required) || !required.includes("DART_API_KEY") || !Array.isArray(cursorRequired) || !cursorRequired.includes("DART_API_KEY")) {
    errors.push("DART_API_KEY must be required");
  }
  const servers = Object.keys(mcp.mcpServers ?? {});
  if (JSON.stringify(servers) !== JSON.stringify(["korean-dart"])) {
    errors.push(`mcp.json must declare exactly one server "korean-dart", got ${servers.join(",")}`);
  }
  const server = mcp.mcpServers?.["korean-dart"];
  if (server?.type !== "stdio" || server.command !== "npx") {
    errors.push("mcp server must be stdio npx");
  }
  if (JSON.stringify(server?.args) !== JSON.stringify(["-y", `${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`])) {
    errors.push(`mcp args must pin ${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`);
  }
  const mcpText = JSON.stringify(mcp);
  if (mcpText.includes("${PLUGIN_ROOT}") || mcpText.includes("${PLUGIN_DATA}")) {
    errors.push("mcp.json must not use PLUGIN_ROOT or PLUGIN_DATA");
  }
  if (JSON.stringify(server?.env) !== JSON.stringify({ DART_API_KEY: "${DART_API_KEY}" })) {
    errors.push("mcp env must pass only ${DART_API_KEY}");
  }
  const codexServers = Object.keys(codex.mcpServers ?? {});
  if (JSON.stringify(codexServers) !== JSON.stringify(["korean-dart"])) {
    errors.push(`.codex-plugin/plugin.json must declare exactly one server "korean-dart", got ${codexServers.join(",")}`);
  }
  const codexServer = codex.mcpServers?.["korean-dart"];
  if (codexServer?.command !== "npx") {
    errors.push(".codex-plugin/plugin.json mcp server command must be npx");
  }
  if (JSON.stringify(codexServer?.args) !== JSON.stringify(["-y", `${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`])) {
    errors.push(`.codex-plugin/plugin.json mcp args must pin ${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`);
  }
  if (JSON.stringify(codexServer?.env_vars) !== JSON.stringify(["DART_API_KEY"])) {
    errors.push('.codex-plugin/plugin.json mcp env_vars must be ["DART_API_KEY"]');
  }
  const claudeServers = Object.keys(claudeMcp.mcpServers ?? {});
  if (JSON.stringify(claudeServers) !== JSON.stringify(["korean-dart"])) {
    errors.push(`.mcp.json must declare exactly one server "korean-dart", got ${claudeServers.join(",")}`);
  }
  const claudeServer = claudeMcp.mcpServers?.["korean-dart"];
  if (claudeServer?.command !== "npx") {
    errors.push(".mcp.json mcp server command must be npx");
  }
  if (JSON.stringify(claudeServer?.args) !== JSON.stringify(["-y", `${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`])) {
    errors.push(`.mcp.json mcp args must pin ${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`);
  }
  return errors;
}

const invokedDirectly = process.argv[1]
  && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  const errors = await validateManifests();
  if (errors.length > 0) {
    for (const error of errors) {
      console.error(error);
    }
    process.exit(1);
  }
  console.log("plugin.json and mcp.json match the Agent Plugins 1.0.0 schemas");
}
