---
name: verify
description: Skeptical check of a change before calling it done. Compares it with the request, reads the diff, runs the checks that apply and reports what was not verified.
---

Assume the change is wrong until proven otherwise.

1. **Request.** List each success criterion as met, partial or not met. Remove what nobody asked for.
2. **Diff.** Read every changed and new line: error paths, empty data, repeated clicks, dead code, duplicates, comments, magic strings.
3. **Callers.** Search the uses of everything renamed, removed or changed.
4. **Checks.** Run the ones that apply:

| Changed | Run |
|---|---|
| Anything | `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` |
| Database or adapters | `npm run db:reset`, `npm run test:integration` |
| Screens, routes or styles | `npm run test:e2e` and look at the screen on a phone and a desktop |
| Dependencies | `npm audit --omit=dev` and `npm run build` |

5. **Review.** Run `code-reviewer`. Add `security-reviewer` for database, permissions, input, secrets, assistant, CI or dependencies.
6. **Fix and repeat** until there are no blockers.

```
Verdict: done | done with open items | not done
Criteria: <met or not, one by one>
Passed: <commands and results>
Failed: <what>
Not run: <what and why>
Risks: <what is left>
```
A failing test is fixed at its cause, never by weakening it. A check that did not run is never reported as passed.
