import { test, expect } from "bun:test";
import fs from "fs";
import path from "path";
import { UNCATEGORIZED_CATEGORY } from "../constants/constants.js";
import { installSkillsToVault } from "../skill-pointer/vault-installer.js";
import type { SkillIndexEntry } from "../skill-pointer/vault-installer.js";
import {
  cleanupTestContext,
  createTestContext,
  makeBundledSkill,
} from "./test-helpers.js";

test("UNCATEGORIZED_CATEGORY constant should be used for uncategorized skills", () => {
  expect(UNCATEGORIZED_CATEGORY).toBeDefined();
  expect(typeof UNCATEGORIZED_CATEGORY).toBe("string");
});

test("Skills with 'uncategorized' category should match UNCATEGORIZED_CATEGORY", () => {
  const upstreamCategory = "uncategorized";
  expect(UNCATEGORIZED_CATEGORY).toBe(upstreamCategory);
});

test("keeps nested skills inside a bundle across re-installs", () => {
  const context = createTestContext("vault-installer", "bundled-skills");
  const vaultDir = path.join(context.tmpDir, "vault");
  const bundledDir = context.baseDir;

  makeBundledSkill(bundledDir, "super-code", "# super-code\n");

  const javaDir = path.join(bundledDir, "super-code", "java");
  fs.mkdirSync(javaDir, { recursive: true });
  fs.writeFileSync(path.join(javaDir, "SKILL.md"), "# java\n", "utf-8");

  const index: SkillIndexEntry[] = [
    { id: "super-code", category: "code-quality", name: "super-code", description: "" },
    { id: "java", category: "super-code", name: "java", description: "" },
  ];

  installSkillsToVault(bundledDir, vaultDir, index);

  const nestedSkill = path.join(
    vaultDir,
    "code-quality",
    "super-code",
    "java",
    "SKILL.md"
  );
  expect(fs.existsSync(nestedSkill)).toBe(true);

  installSkillsToVault(bundledDir, vaultDir, index);
  expect(fs.existsSync(nestedSkill)).toBe(true);

  cleanupTestContext(context);
});
