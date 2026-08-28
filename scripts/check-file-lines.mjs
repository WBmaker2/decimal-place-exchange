#!/usr/bin/env node
// TS·TSX·CSS 파일이 500줄 이상이면 파일 경로와 줄 수를 출력하고 실패한다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const TARGET_DIRS = ["src", "tests", "e2e"];
const EXTENSIONS = new Set([".ts", ".tsx", ".css"]);
const LIMIT = 500;

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (entry === "node_modules" || entry === "generated") continue;
      walk(full, files);
    } else if (EXTENSIONS.has(full.slice(full.lastIndexOf(".")))) {
      files.push(full);
    }
  }
  return files;
}

const violations = [];
for (const dir of TARGET_DIRS) {
  let files;
  try {
    files = walk(join(ROOT, dir));
  } catch {
    continue;
  }
  for (const file of files) {
    const lineCount = readFileSync(file, "utf8").split("\n").length;
    if (lineCount >= LIMIT) {
      violations.push({ file: relative(ROOT, file), lineCount });
    }
  }
}

if (violations.length > 0) {
  console.error("500줄 이상인 파일이 있습니다. 기능 단위로 분리하세요.");
  for (const { file, lineCount } of violations) {
    console.error(`  ${file}: ${lineCount}줄`);
  }
  process.exit(1);
}

console.log("파일 길이 검사 통과: 500줄 이상인 TS·TSX·CSS 파일이 없습니다.");
