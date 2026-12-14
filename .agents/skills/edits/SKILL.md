---
name: edits
description: "[TODO: State what this skill does. Make it PUSHY so Claude actually uses it! e.g., \"Use this skill whenever the user mentions X or Y, even if they do not explicitly ask for a skill.\"]"
license: MIT
metadata:
  author: my skills (FAST)
  version: "1.0.0"
compatibility: ["react", "nextjs", "typescript"] # [TODO - optional]: Add required tools here.
---

# edits

<!--
TIP: Keep this file under 500 lines. Use the imperative form in instructions.
Explain WHY things matter instead of relying on heavy-handed MUSTs —
today's LLMs respond better to reasoning than rigid rules.
-->

## Overview

[TODO: Replace with a 1-3 sentence summary of what this skill does and why it exists.]

## Instructions

<!-- TIP (Claude Code): You can instruct the model to execute local scripts, use CLI tools like `claude -p`, or spawn subagents for parallel tasks. -->

Follow these steps when executing this skill:

1. [TODO: Step 1 — describe the action and WHY it matters]
2. [TODO: Step 2...]
3. [TODO: Step 3...]

## Output Format

<!--
TIP: Provide exact templates or schemas when you want strict formatting.
The more concrete the example, the less Claude has to guess.
-->

[TODO: Specify the exact format, template, or schema for the output.]

```markdown
# Target Output Structure
[TODO: replace with your actual structure]
...
```

## Examples

<!--
TIP: Include realistic examples — the kind of thing a real user would actually send.
Add personal context, file names, column names, etc. to make them concrete.
-->

**Example 1:**
Input: [TODO: A realistic, specific user prompt — not abstract]
Output: [TODO: The exact output format you expect]

## References & Scripts
<!--
TIP: For large documentation (>300 lines), put it in `references/` and link it here.
If subagents end up writing the same helper code across test cases, extract it into `scripts/` —
this saves every future invocation from reinventing the wheel.
-->
[TODO: List external files your skill needs:]
- `references/docs.md`
- `scripts/helper.js`
