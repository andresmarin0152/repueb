# Repueb

Laundry spare parts catalog with stock control and a virtual assistant, Nayita. Technical test for Lavanti. Setup and commands: `README.md`.

## Rules
1. Chat in Spanish. Code and commits in English. UI copy in Spanish, formal "usted". `README.md` and `docs/` in Spanish.
2. Keep it small: no layer, dependency or file that this project does not need today.
3. Never commit, push or deploy without an explicit OK for that action.
4. Commits: Conventional Commits, small, professional, no AI attribution.
5. Never read or edit `.env`. New variables go in `.env.example` and are read only in `src/shared/config/env.ts`.
6. No comments in code: use clear names. No magic strings: use typed constants.
7. Never say a check passed unless it ran.

## Architecture
- `src/modules/<module>/`: view → components → composable → adapter. Pure rules live in `*.service.ts`.
- Only `adapters/` know the data source. Other modules import from `index.ts`.
- Stock is derived from movements and changes only through `register_stock_movement`.
- The Visitante/Admin switch is not a security control: there is no login.

## Tests
- Unit and integration: Arrange-Act-Assert, separated by blank lines.
- E2E: `given`, `when`, `then` from `tests/e2e/steps.ts`.
- One behavior per test.

## Design
- Tokens in `src/assets/main.css`. Navy and orange, font Sora, real photos, Font Awesome through `AppIcon`. No emojis.
- Status always shows icon and label. Respect reduced motion. Nothing overflows at 320 px.

## Agents
`implementer` writes a change. `code-reviewer` checks every change before a commit. `security-reviewer` is mandatory for the database, permissions, input, secrets, the assistant, CI and dependencies, and before a deploy.

Whoever writes a change does not approve it. A blocker, or a critical or high security finding, stops the change until it is fixed and reviewed again.
