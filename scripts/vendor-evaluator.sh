#!/bin/bash

# Vendors a conductor evaluator: downloads its script (and the files it loads) into
# vendor/evaluators/<dir>, so that grading does not depend on the network. Then add or update the
# evaluator's entry in vendor/evaluators/manifest.json (see conductorGrader.ts for its fields).
#
# Each file's SHA-256, URL, fetch time and the commit of the latest GitHub Pages deployment of its
# repository (read with `gh`; "unknown" without it) go to vendor/evaluators/provenance.json.
#
#   scripts/vendor-evaluator.sh <dir> <base-url> <file>...
#   scripts/vendor-evaluator.sh ocaml https://source-academy.github.io/ocaml-slang OCamlEvaluator.js ocaml-toplevel.js

set -euo pipefail

if [ "$#" -lt 3 ]; then
  echo "usage: $0 <dir> <base-url> <file>..." >&2
  exit 1
fi

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
name="$1"
dir="$repo_root/vendor/evaluators/$1"
base="${2%/}"
shift 2

mkdir -p "$dir"
for file in "$@"; do
  echo "Fetching $base/$file ..."
  curl -fsSL -o "$dir/$file" "$base/$file"
done

provenance="$repo_root/vendor/evaluators/provenance.json"
repo_name="$(basename "$base")"
commit="$(gh api "repos/source-academy/$repo_name/deployments?environment=github-pages&per_page=1" --jq '.[0].sha' 2>/dev/null || true)"
node - "$provenance" "$name" "$base" "${commit:-unknown}" "$@" <<'EOF'
const fs = require('fs')
const crypto = require('crypto')
const [provenancePath, dir, base, commit, ...files] = process.argv.slice(2)
const entries = fs.existsSync(provenancePath) ? JSON.parse(fs.readFileSync(provenancePath, 'utf8')) : {}
for (const file of files) {
  const bytes = fs.readFileSync(require('path').join(require('path').dirname(provenancePath), dir, file))
  entries[`${dir}/${file}`] = {
    url: `${base}/${file}`,
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    deployedCommit: commit,
    fetchedAt: new Date().toISOString(),
  }
}
const sorted = Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)))
fs.writeFileSync(provenancePath, JSON.stringify(sorted, null, 2) + '\n')
EOF
