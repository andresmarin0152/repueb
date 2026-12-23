---
name: commit
description: Prepare and, after approval, create small Conventional Commits. Use only when the developer asks for commits.
disable-model-invocation: true
---

1. Check the branch: work on `develop`, never commit on `production`.
2. Read `git status` and the diff. Split the work into small commits, one logical change each.
3. Show every message with its files and wait for a yes.
4. Run `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm test`. Then stage explicit paths and commit. Messages in English, `type(scope): summary`, 72 characters at most, no AI attribution.
5. Do not push unless asked.
