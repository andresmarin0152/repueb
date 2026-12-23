#!/usr/bin/env bash
# agent-guard.sh — pre-execution guard for AI agent shell commands.
#
# Contract (Claude Code PreToolUse; Cursor beforeShellExecution and Codex hooks
# can call it the same way): JSON payload on stdin, exit 2 + stderr = block.
#
# The git hooks in .githooks/ are the real enforcement. This guard exists for
# the one thing git hooks cannot stop: an agent disabling them. So it blocks
# hook bypasses, history rewrites and force pushes before they run.
#
# It matches on the raw payload on purpose: extracting the "command" value with
# a regex truncates on escaped quotes and can drop the very substring we key on.
set -uo pipefail

INPUT=$(cat)

case "$INPUT" in
  *git* | *rm\ -rf* | *hooksPath*) ;;
  *) exit 0 ;;
esac

block() {
  printf '[agent-guard] BLOCKED: %s\n' "$1" >&2
  [ -n "${2:-}" ] && printf '  %s\n' "$2" >&2
  exit 2
}

# Collapse JSON escaping noise so patterns stay simple.
cmd=$(printf '%s' "$INPUT" | tr '\n' ' ')

re() { printf '%s' "$cmd" | grep -qE -- "$1"; }

re 'git[^"]*(commit|push|merge|rebase|am|cherry-pick)[^"]*(--no-verify|[[:space:]]-n[[:space:]])' &&
  block "hook bypass (--no-verify)." "Fix what the hook reports instead; if it is wrong, tell the developer."
re 'core\.hooksPath' &&
  block "changing core.hooksPath disables the project's git hooks." "Only scripts/setup.sh sets it."
re 'git[^"]*-c[[:space:]]+core\.hooksPath' &&
  block "per-command hooksPath override."
re 'git[^"]*push[^"]*(--force|--force-with-lease|[[:space:]]-f([[:space:]]|")|[[:space:]]\+[A-Za-z])' &&
  block "force push." "History on shared branches is never rewritten by an agent. Ask the developer."
re 'git[^"]*push[^"]*(--all|--mirror|--delete|[[:space:]]:[A-Za-z])' &&
  block "push --all/--mirror/--delete."
re 'git[^"]*(reset[[:space:]]+--hard|clean[[:space:]]+-[a-z]*f|checkout[[:space:]]+--[[:space:]]|restore[[:space:]]+\.|filter-branch|filter-repo|update-ref[[:space:]]+-d)' &&
  block "destructive git command (discards work or rewrites history)." "Ask the developer to run it themselves."
re 'rm[[:space:]]+-[a-z]*r[a-z]*f|rm[[:space:]]+-[a-z]*f[a-z]*r' &&
  block "rm -rf." "Delete specific files explicitly, or ask the developer."

exit 0
