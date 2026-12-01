# Shared AI setup

This folder is the canonical source for project instructions, reusable skills, and shared knowledge. Tool directories contain discovery links, not copies.

```text
.ai/
  AGENTS.md
  skills/
    project-knowledge/SKILL.md
    task-checkpoint/SKILL.md
  knowledge-base/
    README.md
    architecture.md
    features.md
    development.md
    decisions/shared-project-memory.md
  tasks/
    README.md
    shared-ai-setup.md
  research/
    README.md
  templates/
    task.md
    decision.md
    research.md
AGENTS.md -> .ai/AGENTS.md
CLAUDE.md -> .ai/AGENTS.md
.agents/skills/project-knowledge -> ../../.ai/skills/project-knowledge
.claude/skills/project-knowledge -> ../../.ai/skills/project-knowledge
.agents/skills/task-checkpoint -> ../../.ai/skills/task-checkpoint
.claude/skills/task-checkpoint -> ../../.ai/skills/task-checkpoint
```

## Knowledge and work records

- [Knowledge base](knowledge-base/README.md): current implementation, features, setup, and durable decisions, with evidence dates.
- [Task board](tasks/README.md): agreed work, progress, meaningful attempts, blockers, and next steps. Task files are the source of status; the board is a navigation aid.
- [Research library](research/README.md): reusable investigations with sources, findings, open questions, and links to tasks. Start with the [research template](templates/research.md); save useful checkpoints rather than every search.
- [Task template](templates/task.md) and [decision template](templates/decision.md): starting points for new records, not required paperwork for small edits.

The `task-checkpoint` skill handles meaningful work milestones and explicit requests such as "checkpoint this" or "resume the song-loading task". The `project-knowledge` skill maintains durable facts. Both are shared through the discovery links above.

No lifecycle hooks or background writers are installed. Updates are driven by the shared instructions and skills at meaningful checkpoints, not every turn or file edit. See the [design decision](knowledge-base/decisions/shared-project-memory.md) for the future hook strategy. This is a behavioral workflow; abrupt interruption can leave an unfinished checkpoint.

## Discovery

| Consumer | Instructions | Skills |
| --- | --- | --- |
| Codex in a checkout | Root `AGENTS.md` | `.agents/skills/<name>/SKILL.md` |
| Claude Code in a checkout | Root `CLAUDE.md` | `.claude/skills/<name>/SKILL.md` |
| ChatGPT or Claude web chat without this checkout | Supply the relevant canonical files explicitly | Use that product's supported skill installation or attachment workflow |

Local links do not upload or synchronize content into web chats. The knowledge base is read on demand through the instructions and skill, rather than automatically loaded in full. Tool-specific automatic memory is separate from this shared knowledge base.

Relative symlinks keep the layout portable between clones and worktrees. Skill discovery directories are real directories with individual skill-folder links, matching the documented discovery mechanism. Windows checkouts require symlink support; a plain file containing a link target is not a working link.

## Add a skill

Create `.ai/skills/<name>/SKILL.md` with portable YAML frontmatter:

```yaml
---
name: your-skill-name
description: Describe the workflow and when to use it.
---
```

Then add one relative link per consumer, from the repository root (replace `your-skill-name`):

```sh
ln -s ../../.ai/skills/your-skill-name .agents/skills/your-skill-name
ln -s ../../.ai/skills/your-skill-name .claude/skills/your-skill-name
```

Do not overwrite an existing path. Edit the canonical files directly. Keep vendor-only metadata optional so the shared workflow remains usable by other tools.

## Verify or recover links

From the repository root:

```sh
ls -l AGENTS.md CLAUDE.md .agents/skills/ .claude/skills/
cmp AGENTS.md .ai/AGENTS.md
cmp CLAUDE.md .ai/AGENTS.md
cmp .agents/skills/project-knowledge/SKILL.md .ai/skills/project-knowledge/SKILL.md
cmp .claude/skills/project-knowledge/SKILL.md .ai/skills/project-knowledge/SKILL.md
cmp .agents/skills/task-checkpoint/SKILL.md .ai/skills/task-checkpoint/SKILL.md
cmp .claude/skills/task-checkpoint/SKILL.md .ai/skills/task-checkpoint/SKILL.md
```

If a link is missing, recreate it with the target shown in the tree above. Inspect any conflicting file before replacing it. Start a fresh agent session to check instruction loading and skill discovery; filesystem validation alone does not prove that a running client refreshed its context.

## References

Discovery conventions checked on 2026-11-30:

- [Codex project instructions](https://learn.chatgpt.com/docs/customization/overview)
- [Codex skills and symlinked skill folders](https://learn.chatgpt.com/docs/build-skills)
- [Claude Code instructions and symlinks](https://code.claude.com/docs/en/memory)
- [Claude Code skill discovery](https://code.claude.com/docs/en/skills)
