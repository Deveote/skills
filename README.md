# Deveote Skills

A growing collection of opinionated Claude Code skills used on Deveote projects. Install any skill into your Claude Code setup with a single `npx` command.

## Quick install

```bash
npx github:deveote/skills add <skill-name>
```

For example, to install the `deveote-frontend` skill:

```bash
npx github:deveote/skills add deveote-frontend
```

After installing, run `/reload-plugins` in an active Claude Code session (or restart Claude Code). Verify with `/skills`. The skill should appear in the list.

### List available skills

```bash
npx github:deveote/skills list
```

This prints every skill currently published in this repository.

## Authentication

This repository is **private**. To install, you need:

1. Membership in the Deveote GitHub org, or explicit access to this repo.
2. Local git auth on your machine. Either:
   - **`gh auth login`** (recommended), which configures git to use your GitHub credentials, or
   - An SSH key on your GitHub account, or
   - A Personal Access Token in your git credential helper.

If `npx github:deveote/skills` fails with an authentication error, run `gh auth login` first and try again.

## Updating an installed skill

Re-running the install command overwrites the existing copy in `~/.claude/skills/`:

```bash
npx github:deveote/skills add <skill-name>
```

`npx` caches packages. Pass `--prefer-online` if you want to force a refresh from GitHub:

```bash
npx --prefer-online github:deveote/skills add <skill-name>
```

## Uninstalling a skill

```bash
rm -rf ~/.claude/skills/<skill-name>
```

Then run `/reload-plugins` in Claude Code.

## Alternative: Claude Code plugin marketplace

This repo also functions as a Claude Code plugin marketplace. If you prefer that flow:

```bash
claude plugin marketplace add deveote/skills
claude plugin install <skill-name>@deveote-skills
```

The same authentication requirements apply.

## Repository layout

```
skills/                                              (repo root + marketplace root)
├── .claude-plugin/
│   └── marketplace.json                             (lists every plugin)
├── bin/
│   └── skills.js                                    (the npx CLI)
├── package.json                                     (declares the `skills` bin)
├── plugins/
│   └── <plugin-name>/
│       ├── .claude-plugin/plugin.json               (plugin manifest)
│       └── skills/<skill-name>/SKILL.md             (the actual skill)
└── README.md
```

Each plugin folder under `plugins/` can host one or more skills. The CLI installs by skill name, regardless of which plugin it lives in.

## Adding a new skill

1. Create the plugin folder: `plugins/<plugin-name>/.claude-plugin/plugin.json`. You can copy the structure from any existing plugin in `plugins/`.
2. Put the skill file at `plugins/<plugin-name>/skills/<skill-name>/SKILL.md`. The `name` field in the SKILL.md frontmatter must match `<skill-name>`.
3. Add an entry to the `plugins` array in `.claude-plugin/marketplace.json`.
4. Validate locally:
   ```bash
   claude plugin validate plugins/<plugin-name>
   claude plugin validate .
   node bin/skills.js list
   ```
5. Commit and push.

Once pushed, anyone with repo access can install the new skill using:

```bash
npx --prefer-online github:deveote/skills add <skill-name>
```

## Writing conventions for skills

When authoring or editing a `SKILL.md` in this repo:

- Do not use em-dashes (`—`, U+2014) or en-dashes (`–`, U+2013). Use a regular hyphen, a colon, a comma, parentheses, or rewrite the sentence.
- Keep the frontmatter `name` matching the directory name and the `description` specific enough that Claude Code can decide when to trigger the skill.
