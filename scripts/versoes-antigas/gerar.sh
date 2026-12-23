#!/usr/bin/env bash
# Gera o build congelado de uma versão antiga do portfólio em src/versoes/<vN>.
# Uso (na raiz do repo, Git Bash): scripts/versoes-antigas/gerar.sh v1 362f4c5 2023
set -euo pipefail

VERSAO="$1"; COMMIT="$2"; ANO="$3"
RAIZ="$(git rev-parse --show-toplevel)"
AQUI="$RAIZ/scripts/versoes-antigas"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

export PATH="/c/Program Files/nodejs:$PATH"

git -C "$RAIZ" archive "$COMMIT" | tar -x -C "$TMP"

# 1) formulário de contato vira um aviso
cp "$AQUI/contato.html" "$TMP/src/app/components/contact/contact.component.html"

# 2) não indexar + 3) faixa "voltar para o atual"
node -e '
  const fs = require("fs");
  const [idx, faixa, ano] = process.argv.slice(1);
  let html = fs.readFileSync(idx, "utf8");
  const banner = fs.readFileSync(faixa, "utf8").replace("__ANO__", ano);
  html = html.replace(/<head>/i, "<head>\n  <meta name=\"robots\" content=\"noindex\">");
  html = html.replace(/<body>/i, "<body>\n" + banner);
  fs.writeFileSync(idx, html);
' "$TMP/src/index.html" "$AQUI/faixa.html" "$ANO"

# MSYS_NO_PATHCONV só no build: sem ele o Git Bash transforma /v1/ em C:/Program Files/Git/v1/
( cd "$TMP" && npm ci --no-audit --no-fund --loglevel=error && MSYS_NO_PATHCONV=1 npx ng build --configuration production --base-href "/$VERSAO/" )

rm -rf "$RAIZ/src/versoes/$VERSAO"
mkdir -p "$RAIZ/src/versoes"
cp -r "$TMP/dist/portifolio-igor-lima" "$RAIZ/src/versoes/$VERSAO"
echo "ok: src/versoes/$VERSAO ($COMMIT)"
