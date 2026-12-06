#!/usr/bin/env bash
set -euo pipefail

expected='#!/usr/bin/env node'
test "$(head -1 dist/index.js)" = "$expected"

destination=$(mktemp -d)
trap 'rm -rf "$destination"' EXIT
pnpm pack --pack-destination "$destination"
archive=("$destination"/*.tgz)
manifest=$(tar -xOf "${archive[0]}" package/package.json)
bin=$(node -p "JSON.parse(require('node:fs').readFileSync(0, 'utf8')).bin['chucao-mcp']" <<< "$manifest")
test "$bin" = dist/index.js
test "$(tar -xOf "${archive[0]}" "package/$bin" | sed -n '1p')" = "$expected"
echo "Verified packed chucao-mcp bin: $bin"

if [ "$#" -gt 0 ]; then
  library_version=$(node -p "JSON.parse(require('node:fs').readFileSync(0, 'utf8')).dependencies?.['@devschile/chucao']" <<< "$manifest")
  echo "Packed @devschile/chucao dependency: $library_version"
  if [ "$library_version" != "$1" ]; then
    echo "::error::Packed @devschile/chucao dependency ($library_version) does not match the npm-validated version ($1)."
    exit 1
  fi
fi
