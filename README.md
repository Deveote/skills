# Deveote Skills

Deveote's collection of opinionated Claude Code skills. Install any skill into your Claude Code setup with a single `npx` command.

## Quick install

```bash
npx github:deveote/skills add deveote-frontend
```

Then in an active Claude Code session run `/reload-plugins` (or restart Claude Code). Verify with `/skills` — the skill should appear in the list.

### List available skills

```bash
npx github:deveote/skills list
```

## Authentication

This repository is **private**. To install, you need:

1. Membership in the Deveote GitHub org (or be granted access to this repo).
2. Local git auth on your machine — either:
   - **`gh auth login`** (recommended), which configures git to use your GitHub credentials, or
   - An SSH key on your GitHub account, or
   - A Personal Access Token in your git credential helper.

If `npx github:deveote/skills` fails with an authentication error, run `gh auth login` first and try again.

## Available skills

| Skill | Install command | Description |
| --- | --- | --- |
| `deveote-frontend` | `npx github:deveote/skills add deveote-frontend` | Frontend engineering standards for Next.js / React / TypeScript — Tailwind v4, Huge Icons, 350-line file limit, shadcn/ui conventions, responsive patterns. |

## Updating an installed skill

Re-running the install command overwrites the existing copy in `~/.claude/skills/`:

```bash
npx github:deveote/skills add deveote-frontend
```

`npx` caches packages; pass `--prefer-online` if you want to force a refresh from GitHub:

```bash
npx --prefer-online github:deveote/skills add deveote-frontend
```

## Uninstalling a skill

```bash
rm -rf ~/.claude/skills/deveote-frontend
```

Then `/reload-plugins` in Claude Code.

## Alternative: Claude Code plugin marketplace

This repo is also a valid Claude Code plugin marketplace. Members who prefer that flow can use:

```bash
claude plugin marketplace add deveote/skills
claude plugin install deveote-frontend@deveote-skills
```

Same auth requirements apply.

## Repository layout

```
skills/                                       (repo root + marketplace root)
├── .claude-plugin/
│   └── marketplace.json                      (plugin marketplace manifest)
├── bin/
│   └── skills.js                             (the npx CLI)
├── package.json                              (defines the `skills` bin)
├── plugins/
│   └── deveote-frontend/
│       ├── .claude-plugin/plugin.json        (plugin manifest)
│       └── skills/deveote-frontend/SKILL.md  (the actual skill)
└── README.md
```

## Adding a new skill

1. Create a plugin folder: `plugins/<plugin-name>/.claude-plugin/plugin.json` (copy from `deveote-frontend`).
2. Put the skill at `plugins/<plugin-name>/skills/<skill-name>/SKILL.md`. The `name` in the SKILL.md frontmatter must match `<skill-name>`.
3. Add an entry to the `plugins` array in `.claude-plugin/marketplace.json`.
4. Validate locally:
   ```bash
   claude plugin validate plugins/<plugin-name>
   claude plugin validate .
   node bin/skills.js list
   ```
5. Add a row to the **Available skills** table in this README.
6. Commit and push.
