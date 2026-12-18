---
name: create-skill
description: 'Write, rewrite or test a skill in .agents/skills. Use when creating, changing or reviewing a skill, or when a skill failed to guide a task.'
---

# Create Skill

This skill defines how to write a skill. A skill teaches the reader how to do one type of work. The work then comes out the same, whoever does it. Here, the reader is the agent or developer who follows a skill.

## When to Use?

- Creating a new skill.
- Rewriting a skill after it failed to guide a task.
- Reviewing or testing a skill before it is merged.

## What to Know First?

### Files

- `.agents/skills/create-summary/SKILL.md`. Use it as a structure, tone and style reference.

### Purpose

A skill gives direction and the reasons behind it. It tells the reader what the thing is, why it exists and the few rules that shape the work. It never explains what a framework or library already documents. It never explains what the code already shows either. The reader can look both up, and a skill that repeats them goes out of date.

Match strictness to risk. Where several ways work, give the goal and the reason. Where one mistake breaks data or security, give the exact command and say not to change it.

### Kinds

Decide which of the two kinds you write before you start, because they read differently. A `create-*` skill is a procedure. Its steps run in order, carry the real code the reader copies, and lead to a finished result. A `guide-*` skill is a reference. It states the rules that hold wherever the approach applies. Its code is the shortest snippet that shows the shape. A reader opens it at one heading to settle one decision.

### Architecture

Skills are organized like code. Each skill owns one concern and states each rule once. A skill links to the other skills the reader needs, in its `### Skills` list. It never restates a rule that another skill or a project rule file, such as `AGENTS.md`, owns. Copies differ as soon as the owner changes. A change to one concern then edits one skill.

When a rule seems to belong in two skills, find the concern it describes. The skill that owns that concern states the rule, and the other skill links to it.

A skill depends on an approach, not on one codebase. It states how something is built and why, so it can guide any project that works the same way. The intro and the rules never use a current file, folder or feature as an example. An invented example that shows the principle is fine. Links under `### Files` and code in the steps point to real files.

### Structure

Content runs from general to specific: the intro, then the rules with their reasons, then the steps. Each section has one job and one kind of information. Rules are paragraphs that give a reason, not quizzes or checklists.

### Voice

Write plain English that a non-native reader understands on the first read. Use active voice, common words, one idea per sentence, and no sentence longer than 20 words. Use one term for each concept throughout the skill. Write like a colleague explaining a task. Cut metaphors, filler and sentences that only connect other sentences. Plain words do not mean more explanation, so leave out what a capable developer already knows. Paragraphs in one section have similar length.

### Changes

When work goes wrong despite a skill, find the concern that failed and change the skill that owns it. First check whether the rule already exists and why the reader missed it. Then fix the reasoning, not the single case. A rule written for one example fixes that example and adds noise to every other task. State the principle the work broke and the reason it matters. A reader who knows the reason handles cases the skill does not name.

## Step-By-Step Process

### Step 1: Create Skill File

Create a new folder in `.agents/skills` with a `SKILL.md` file inside it. Name the folder in lowercase with hyphens, in at most 64 characters, without the words `anthropic` or `claude`.

```
.agents/skills/skill-name/
└── SKILL.md
```

### Step 2: Create Skill Header

Create the header as YAML frontmatter with `name` and `description`. The agent reads only these two keys to decide whether to load the skill. Match `name` with the folder name. Write `description` as two sentences: what the skill does, then when to use it. Name the files, tasks and phrases that should load it, including the words a user might type. Write in the imperative, never with "I" or "you". Keep it under 256 characters and leave implementation detail out.

```yaml
---
name: skill-name
description: '<What it does>. Use when <triggers, scenarios, keywords users might say>.'
---
```

```yaml
name: create-summary
description: Summarize completed work as an issue, solution, and manual test plan. Use when reporting what was done after finishing a task, fixing a bug, or preparing a pull request description.
```

### Step 3: Create Skill Body

Keep the body under 500 lines and use the following structure. A `guide-*` skill may replace the steps with `## Frequently Asked Questions`. Each question there is a `###` heading named after one decision it settles.

```markdown
# Title

## When to Use?

## What to Know First?

## Step-By-Step Process

## References
```

### Step 4: Write Title

Write the `# Title` heading as the skill name in title case, followed by one paragraph.

In business language a non-developer can follow, state what the skill defines and where it stops. Name a sibling skill only when a reader could open it instead for this task. The sentence then settles which skill answers. Leave it out when the two skills only cover related concerns. A reader looking for another concern searches for it by name.

### Step 5: Write When to Use

Fill the `## When to Use?` section with a list of situations that bring the reader to the skill.

Start each entry with a gerund and describe a task, not a feature or a judgment. Keep the list to the situations the steps answer. The agent selects the skill by its description alone, so every situation here also appears in the description.

### Step 6: Write What to Know First

Fill the `## What to Know First?` section with the rules the reader needs before starting, and their reasons.

Open with links: skills under `### Skills` and files under `### Files`. Then state the rules under `### General`, so a reader can settle a case the steps do not cover. Add more headings only for clear groups of rules. Write `N/A` under the section when it has nothing to add.

### Step 7: Write Step-By-Step Process

Fill the `## Step-By-Step Process` section with the steps that perform the work.

Write each step heading in the `### Step 1: Action` format and name it after its action. Open with the condition that brings the reader to the step, give the action, then show the code. Label the code block with the file path when the step belongs to a known file. A step never restates a rule given above it.

In a `create-*` skill, the steps run in order. A long procedure may add a checklist the reader copies to track progress. When the result can be checked, end with that check and repeat the fix until it passes. In a `guide-*` skill, each heading stands alone, so a reader can start at any of them.

### Step 8: List References

Fill the `## References` section only when there is something to link. Leave the heading out when there is not.

List the documentation the reader needs while following the steps. Leave out links that only support a decision already made in the skill.

### Step 9: Create Skill Resources

When the skill needs more than one file, add the resources in these folders. Link each file directly from `SKILL.md`, never through another bundled file. Say whether the reader runs a script or reads it. Start a reference file longer than 100 lines with a list of its headings.

| Folder        | Purpose                            | Contents                            |
| ------------- | ---------------------------------- | ----------------------------------- |
| `scripts/`    | Executable code (Python, Bash, JS) | Automation that performs operations |
| `references/` | Documentation the reader opens     | API references, schemas, guides     |
| `assets/`     | Static files used as they are      | Images, fonts, templates            |
| `templates/`  | Starter code the reader modifies   | Scaffolds to extend                 |

```
.agents/skills/skill-name/
├── SKILL.md
├── scripts/
│   └── helper.py
├── references/
│   └── examples.md
├── assets/
│   └── diagram.png
└── templates/
    └── starter.ts
```

### Step 10: Test Skill

Run two or three real tasks that the skill should cover, each in a fresh session with the skill loaded. Run the same tasks without the skill, or with its previous version, to compare. Read the transcripts, not only the results, to see where the reader went wrong. Fix the reasoning where a result is wrong, and remove each line that changes nothing.

## References

- Agent Skills Spec: [https://agentskills.io/specification](https://agentskills.io/specification)
- Anthropic Skill Best Practices: [https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Anthropic Skill Creator: [https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md)
- Copilot Skill Template: [https://awesome-copilot.github.com/skills/#file=skills%2Fmake-skill-template%2FSKILL.md](https://awesome-copilot.github.com/skills/#file=skills%2Fmake-skill-template%2FSKILL.md)
