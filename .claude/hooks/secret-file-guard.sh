#!/usr/bin/env bash
# secret-file-guard.sh — blocks an AI agent from reading or editing files that
# hold secrets. Same stdin-JSON / exit-2 contract as agent-guard.sh.
# Tool permission deny lists cover this too; the hook is the fallback for tools
# whose deny lists are weaker or missing.
set -uo pipefail
INPUT=$(cat)

# Pull every file_path/path value out of the payload.
paths=$(printf '%s' "$INPUT" | grep -oE '"(file_path|path|notebook_path)"[[:space:]]*:[[:space:]]*"[^"]*"' | sed -E 's/.*:[[:space:]]*"(.*)"/\1/')
[ -z "$paths" ] && exit 0

while IFS= read -r p; do
  base=${p##*/}; base=${base##*\\}
  case "$base" in
    .env.example | .env.sample | .env.template) continue ;;
    .env | .env.* | *.pem | *.key | *.p12 | *.pfx | id_rsa* | id_ed25519* | *.tfvars | credentials | credentials.* | *service-account*.json | settings.local.json | mcp.json)
      printf '[secret-file-guard] BLOCKED: %s may contain secrets.\n' "$p" >&2
      printf '  Ask the developer for the non-secret value you need, or edit .env.example instead.\n' >&2
      exit 2 ;;
  esac
  case "$p" in
    */.ssh/* | */.aws/* | */secrets/* | */.gnupg/*)
      printf '[secret-file-guard] BLOCKED: %s is inside a secrets directory.\n' "$p" >&2
      exit 2 ;;
  esac
done <<<"$paths"
exit 0
