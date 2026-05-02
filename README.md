# Deveote Skills

A Claude Code **plugin marketplace** containing opinionated skills used on Deveote projects. Each skill is published as a plugin so you can install it with the `claude` CLI directly from this GitHub repo — no manual file copying required.

## Installation

### 1. Add this marketplace

Run once per machine:

```bash
claude plugin marketplace add deveote/skills
```

> Replace `deveote/skills` with the actual `<owner>/<repo>` if forked, or use the full URL: `claude plugin marketplace add https://github.com/deveote/skills.git`

### 2. Install a plugin

```bash
claude plugin install deveote-frontend@deveote-skills
```

The `@deveote-skills` suffix targets this marketplace explicitly (useful if you have multiple marketplaces with overlapping plugin names).

### 3. Reload

In an active Claude Code session run `/reload-plugins`, or restart Claude Code. Verify the skill loaded by running `/skills`.

## Available plugins

| Plugin | Skill(s) | Description |
| --- | --- | --- |
| `deveote-frontend` | `/deveote-frontend` | Frontend engineering standards for Next.js / React / TypeScript — Tailwind v4, Huge Icons, 350-line file limit, shadcn/ui conventions, responsive patterns. |

## Updating a plugin

After new commits land on the marketplace's default branch:

```bash
claude plugin marketplace update deveote-skills
claude plugin update deveote-frontend
```

## Uninstalling

```bash
claude plugin uninstall deveote-frontend
```

To remove the marketplace entirely:

```bash
claude plugin marketplace remove deveote-skills
```

## Repository layout

```
skills/                                       (marketplace root)
├── .claude-plugin/
│   └── marketplace.json                      (lists all plugins in this repo)
├── plugins/
│   └── deveote-frontend/
│       ├── .claude-plugin/plugin.json        (plugin manifest)
│       └── skills/deveote-frontend/SKILL.md  (the actual skill)
└── README.md
```

## Editing a skill

1. Edit the `SKILL.md` for the skill you want to change (e.g. `plugins/deveote-frontend/skills/deveote-frontend/SKILL.md`).
2. Bump the `version` field in that plugin's `plugin.json` if the change is user-visible.
3. Commit and push.
4. On any machine that has the plugin installed, run `claude plugin marketplace update deveote-skills && claude plugin update deveote-frontend`.

## Adding a new skill

1. Create `plugins/<plugin-name>/.claude-plugin/plugin.json` (copy from `deveote-frontend` and edit).
2. Put the skill at `plugins/<plugin-name>/skills/<skill-name>/SKILL.md`.
3. Add an entry to the `plugins` array in `.claude-plugin/marketplace.json`.
4. Validate locally: `claude plugin validate plugins/<plugin-name>` and `claude plugin validate .`
5. Commit and push.
