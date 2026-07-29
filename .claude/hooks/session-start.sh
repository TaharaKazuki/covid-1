#!/bin/bash
set -euo pipefail

# Only needed on Claude Code on the web (fresh containers); local checkouts manage deps themselves.
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR"

bun install
