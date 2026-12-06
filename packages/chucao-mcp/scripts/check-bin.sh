#!/usr/bin/env bash
set -euo pipefail

expected='#!/usr/bin/env node'
test "$(head -1 dist/index.js)" = "$expected"

destination=$(mktemp -d)
trap 'rm -rf "$destination"' EXIT
pnpm pack --pack-destination "$destination"
archive=("$destination"/*.tgz)
bin=$(tar -xOf "${archive[0]}" package/package.json |
  node -p "JSON.parse(require('node:fs').readFileSync(0, 'utf8')).bin['chucao-mcp']")
test "$bin" = dist/index.js
test "$(tar -xOf "${archive[0]}" "package/$bin" | sed -n '1p')" = "$expected"
echo "Verified packed chucao-mcp bin: $bin"
