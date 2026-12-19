#!/usr/bin/env bash
# Start the portfolio server with the Groq API key kept in the environment only.
# The key is never written to a file and never sent to the browser.
cd "$(dirname "$0")" || exit 1

if [ -n "$GROQ_API_KEY" ]; then
  echo "Using GROQ_API_KEY from environment."
else
  printf 'Paste Groq API key (input hidden): '
  read -rs GROQ_API_KEY
  printf '\n'
  export GROQ_API_KEY
fi

if [ -z "$GROQ_API_KEY" ]; then
  echo "No key entered. Chat will stay unconfigured."
  exit 1
fi

exec python server.py
