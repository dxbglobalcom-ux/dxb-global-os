#!/usr/bin/env bash
# Writes JOIN.patch: the store's empty package and its three lines elsewhere, checked in a copy. Touches nothing of the tree but that file.
set -euo pipefail
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-26"; T=$(mktemp -d /tmp/p26-shell.XXXXXX)
trap 'rm -r "$T"' EXIT
git -C "$R" archive HEAD package.json pnpm-workspace.yaml pnpm-lock.yaml foundation | tar -x -C "$T"
git -C "$T" init -q
git -C "$T" add -A
git -C "$T" -c user.name=t -c user.email=t@t -c core.hooksPath=/dev/null commit -qm before
python3 -I - "$T" <<'EOF'
import pathlib, sys
b = pathlib.Path(sys.argv[1])
def once(p, old, new):
    f = b / p
    t = f.read_text()
    assert t.count(old) == 1, (p, t.count(old))
    f.write_text(t.replace(old, new))
once("foundation/tests/package.json", '    "@dxb-foundation/wall": "workspace:*",\n',
     '    "@dxb-foundation/store": "workspace:*",\n    "@dxb-foundation/wall": "workspace:*",\n')
once("foundation/tsconfig.json", '"seat/src/**/*.ts", ', '"seat/src/**/*.ts", "store/src/**/*.ts", ')
once("pnpm-lock.yaml", "      '@dxb-foundation/wall':\n        specifier: workspace:*\n",
     "      '@dxb-foundation/store':\n        specifier: workspace:*\n        version: link:../store\n"
     "      '@dxb-foundation/wall':\n        specifier: workspace:*\n")
once("pnpm-lock.yaml", "\n  foundation/tests:\n",
     "\n  foundation/store:\n    devDependencies:\n      '@types/node':\n        specifier: 'catalog:'\n        version: 22.20.0\n"
     "      typescript:\n        specifier: 'catalog:'\n        version: 6.0.3\n\n  foundation/tests:\n")
(b / "foundation/store/src").mkdir(parents=True)
(b / "foundation/store/package.json").write_text('''{
  "name": "@dxb-foundation/store",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "devDependencies": {
    "@types/node": "catalog:",
    "typescript": "catalog:"
  }
}
''')
(b / "foundation/store/src/index.ts").write_text(
    "// The store of files under their hash (stage 1, piece 26). Its contract: work/jobs/20261117-temel/stage-1/piece-26/SPEC.md.\n"
    "export {};\n")
EOF
git -C "$T" add -A
git -C "$T" diff --cached > "$J/JOIN.patch"
cp "$T/pnpm-lock.yaml" "$T/wanted.yaml"
pnpm -C "$T" install --offline --lockfile-only 2>&1 | tail -3
cmp "$T/pnpm-lock.yaml" "$T/wanted.yaml" && echo LOCKFILE_AGREES
