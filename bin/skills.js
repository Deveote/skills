#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const pluginsDir = path.join(repoRoot, "plugins");
const skillsRoot = path.join(os.homedir(), ".claude", "skills");

function listSkills() {
  if (!fs.existsSync(pluginsDir)) return [];
  const found = [];
  for (const plugin of fs.readdirSync(pluginsDir)) {
    const skillsDir = path.join(pluginsDir, plugin, "skills");
    if (!fs.existsSync(skillsDir)) continue;
    for (const skill of fs.readdirSync(skillsDir)) {
      const skillMd = path.join(skillsDir, skill, "SKILL.md");
      if (fs.existsSync(skillMd)) {
        found.push({ name: skill, plugin, path: path.join(skillsDir, skill) });
      }
    }
  }
  return found;
}

function printUsage() {
  console.error("Usage:");
  console.error("  skills add <skill-name>   Install a skill into ~/.claude/skills/");
  console.error("  skills list               List installable skills in this repo");
}

function cmdList() {
  const skills = listSkills();
  if (skills.length === 0) {
    console.log("No skills found.");
    return;
  }
  console.log("Available skills:");
  for (const s of skills) console.log(`  - ${s.name}`);
}

function cmdAdd(skillName) {
  if (!skillName) {
    printUsage();
    process.exit(1);
  }

  const skills = listSkills();
  const match = skills.find((s) => s.name === skillName);

  if (!match) {
    console.error(`Skill "${skillName}" not found in this repository.`);
    if (skills.length > 0) {
      console.error("Available skills:");
      for (const s of skills) console.error(`  - ${s.name}`);
    }
    process.exit(1);
  }

  const dest = path.join(skillsRoot, skillName);
  fs.mkdirSync(skillsRoot, { recursive: true });

  const replaced = fs.existsSync(dest);
  if (replaced) fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(match.path, dest, { recursive: true });

  console.log(`${replaced ? "Updated" : "Installed"} "${skillName}" at ${dest}`);
  console.log("Run /reload-plugins in Claude Code (or restart) to activate.");
}

const [cmd, arg] = process.argv.slice(2);

switch (cmd) {
  case "add":
    cmdAdd(arg);
    break;
  case "list":
    cmdList();
    break;
  case "-h":
  case "--help":
  case undefined:
    printUsage();
    break;
  default:
    console.error(`Unknown command: ${cmd}`);
    printUsage();
    process.exit(1);
}
