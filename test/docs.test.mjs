import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { UPSTREAM_PACKAGE, UPSTREAM_VERSION } from "../scripts/validate-plugin.mjs";

const pinned = `${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`;

test("README and skill name the same pinned upstream version as mcp.json", () => {
  for (const file of ["README.md", "skills/korean-dart/SKILL.md", "NOTICE"]) {
    assert.match(readFileSync(file, "utf8"), new RegExp(pinned.replaceAll(".", "\\.")), file);
  }
});

test("NOTICE carries the upstream MIT copyright", () => {
  const notice = readFileSync("NOTICE", "utf8");
  assert.match(notice, /Copyright \(c\) 2026 Chris Ryu/);
  assert.match(notice, /https:\/\/github\.com\/chrisryugj\/korean-dart-mcp/);
});

test("skill tells the agent to resolve corp_code first", () => {
  const skill = readFileSync("skills/korean-dart/SKILL.md", "utf8");
  assert.match(skill, /^---\nname: korean-dart\n/);
  assert.match(skill, /resolve_corp_code/);
});

test("no tracked file holds a 40-character OpenDART-like key or an .env file", () => {
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
  for (const file of files) {
    assert.equal(/(^|\/)\.env/.test(file), false, file);
    if (file === "package-lock.json") continue;
    // 워크플로의 `uses: owner/action@<40자리 SHA>` 고정은 키가 아니다.
    const text = readFileSync(file, "utf8").replace(/(uses:\s*\S+@)[0-9a-f]{40}/g, "$1<sha>");
    assert.equal(/\b[0-9a-f]{40}\b/i.test(text), false, `${file} looks like it contains a key`);
  }
});
