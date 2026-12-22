#!/usr/bin/env bash
# Packs this folder as a VS Code extension and installs it for him. Safe to run again after a change.
# A window that is already open takes it up by itself the first time; after a change it needs "Reload Window".
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK="$(mktemp -d)"
trap 'rm -r "${WORK}"' EXIT

node --check "${HERE}/extension.js"
node --check "${HERE}/decisions.js"

# A .vsix is a zip with two small lists in front.
python3 -I - "${HERE}" "${WORK}/open-jobs.vsix" <<'PY'
import json, pathlib, sys, zipfile
here, out = pathlib.Path(sys.argv[1]), sys.argv[2]
package = json.loads((here / "package.json").read_text())
manifest = f'''<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
<Metadata><Identity Language="en-US" Id="{package["name"]}" Version="{package["version"]}" Publisher="{package["publisher"]}"/>
<DisplayName>{package["displayName"]}</DisplayName><Description xml:space="preserve">{package["description"]}</Description>
<Properties><Property Id="Microsoft.VisualStudio.Code.Engine" Value="{package["engines"]["vscode"]}"/>
<Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="ui"/></Properties></Metadata>
<Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation><Dependencies/>
<Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/></Assets></PackageManifest>'''
types = '''<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension=".json" ContentType="application/json"/>
<Default Extension=".js" ContentType="application/javascript"/><Default Extension=".vsixmanifest" ContentType="text/xml"/></Types>'''
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("extension.vsixmanifest", manifest)
    z.writestr("[Content_Types].xml", types)
    for name in ("package.json", "extension.js", "decisions.js"):
        z.write(here / name, f"extension/{name}")
PY

# Extra words go to VS Code itself, for a trial in folders of its own: --extensions-dir … --user-data-dir …
code "$@" --install-extension "${WORK}/open-jobs.vsix" --force
