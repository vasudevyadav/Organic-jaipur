#!/bin/bash
set -eu
umask 077
label=store.organicjaipur.backup
plist="$HOME/Library/LaunchAgents/$label.plist"
if [ "${1:-}" = "disable" ]; then
  launchctl bootout "gui/$(id -u)/$label"
  mv "$plist" "$plist.disabled"
  exit
fi
[ "${1:-}" = "enable" ] || { echo "Choose enable or disable"; exit 1; }
script="$(cd "$(dirname "$0")" && pwd)/backup.mjs"
node_bin="$(command -v node)"
[ ! -e "$plist" ] || { echo "Schedule already exists"; exit 1; }
"$node_bin" "$script" daily
mkdir -p "$HOME/Library/LaunchAgents"
plutil -create xml1 "$plist"
plutil -insert Label -string "$label" "$plist"
plutil -insert ProgramArguments -json '[]' "$plist"
plutil -insert ProgramArguments.0 -string "$node_bin" "$plist"
plutil -insert ProgramArguments.1 -string "$script" "$plist"
plutil -insert ProgramArguments.2 -string daily "$plist"
plutil -insert StartCalendarInterval -json '{"Hour":9,"Minute":0}' "$plist"
plutil -insert StandardErrorPath -string "$HOME/.organic-jaipur/backup-errors.log" "$plist"
launchctl bootstrap "gui/$(id -u)" "$plist"
