#!/usr/bin/env bash
set -e

CONFIG_ARGS="--config auto --config .semgrep.yml --exclude-rule=yaml.github-actions.security.github-actions-mutable-action-tag.github-actions-mutable-action-tag --exclude-rule=package_managers.npm.npm-missing-minimum-release-age.npm-missing-minimum-release-age --exclude-rule=problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification"

if [ -f "./.venv/bin/semgrep" ]; then
  exec ./.venv/bin/semgrep scan $CONFIG_ARGS "$@"
elif command -v semgrep >/dev/null 2>&1; then
  exec semgrep scan $CONFIG_ARGS "$@"
elif command -v docker >/dev/null 2>&1; then
  exec docker run --rm -v "$(pwd):/src" -w /src semgrep/semgrep semgrep scan $CONFIG_ARGS "$@"
else
  echo "Error: Neither local semgrep (.venv or system CLI) nor docker was found."
  echo "Please install semgrep or create python .venv with semgrep."
  exit 1
fi
