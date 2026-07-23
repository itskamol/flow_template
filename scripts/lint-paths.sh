#!/usr/bin/env bash
set -euo pipefail

if grep -rInE 'file:///|/Users/|C:\\Users' --include='*.md' --include='*.mdc' \
    --exclude-dir=node_modules --exclude-dir=.git .; then
  echo "ERROR: Absolute local paths found. Use repo-relative paths instead."
  exit 1
fi
