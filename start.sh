#!/usr/bin/env bash
set -euo pipefail

# Start a fresh tmux workspace for routing-tool development.
# Recreates the 'routing-tool' session with codex, dev, and shell windows.
# Run this script from anywhere to launch and attach to the session.
# Existing 'routing-tool' session (if any) is replaced.

SESSION_NAME="routing-tool"
ROOT_DIR="/Users/wallymo/Desktop/routing_tool_proto"
APP_DIR="${ROOT_DIR}/routing-tool"

if tmux has-session -t "${SESSION_NAME}" 2>/dev/null; then
  tmux kill-session -t "${SESSION_NAME}"
fi

tmux new-session -d -s "${SESSION_NAME}" -n codex -c "${ROOT_DIR}" "codex"
tmux new-window -t "${SESSION_NAME}" -n dev -c "${APP_DIR}" "npm run dev"
tmux new-window -t "${SESSION_NAME}" -n shell -c "${ROOT_DIR}"

tmux select-window -t "${SESSION_NAME}:codex"
tmux attach-session -t "${SESSION_NAME}"
