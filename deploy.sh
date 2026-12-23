#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
#  Bibliohub · despliegue automático a GitHub Pages (Linux / macOS)
#  Equivalente a deploy.bat: prepara scripts, compila, sube main
#  y publica dist/ en la rama gh-pages.
# ─────────────────────────────────────────────────────────────
set -euo pipefail
cd "$(dirname "$0")"

REPO_URL="https://github.com/CoipoNorte/Bibliohub.git"
BASE="/Bibliohub/"
PAGES_URL="https://coiponorte.github.io/Bibliohub/"

echo "======================================================"
echo "  BIBLIOHUB - Deploy automatico a GitHub Pages"
echo "  Repo:  $REPO_URL"
echo "  Sitio: $PAGES_URL"
echo "======================================================"
echo

echo "[1/6] Verificando Node.js y npm..."
command -v node >/dev/null || { echo "[ERROR] Falta Node.js (https://nodejs.org)"; exit 1; }
command -v npm >/dev/null || { echo "[ERROR] Falta npm"; exit 1; }
echo "  [OK] Node $(node -v) / npm $(npm -v)"
echo

echo "[2/6] Preparando scripts predeploy y deploy..."
node -e "const fs=require('fs');const p='package.json';const j=JSON.parse(fs.readFileSync(p,'utf8'));j.scripts=j.scripts||{};j.scripts.predeploy='npm run build';j.scripts.deploy='gh-pages -d dist';fs.writeFileSync(p,JSON.stringify(j,null,2)+'\n');"
echo "  [OK] package.json listo"
echo

echo "[3/6] Ajustando base $BASE en vite.config.ts..."
node -e "const fs=require('fs');const p='vite.config.ts';let s=fs.readFileSync(p,'utf8');const Q=String.fromCharCode(34);const bb='base: '+Q+'$BASE'+Q+',';if(/base\s*:/.test(s)){s=s.replace(/base\s*:\s*[\u0022\u0027][^\u0022\u0027]*[\u0022\u0027]\s*,?/,bb)}else{s=s.replace(/defineConfig\s*\(\s*\{/,'defineConfig({\n  '+bb)}fs.writeFileSync(p,s);"
echo "  [OK] vite.config.ts apunta a $BASE"
echo

echo "[4/6] Comprobando gh-pages..."
node -e "const j=require('./package.json');const d=Object.assign({},j.dependencies,j.devDependencies);process.exit(d['gh-pages']?0:1)" || npm i -D gh-pages
echo "  [OK] gh-pages disponible"
echo

echo "[5/6] Instalando dependencias y compilando..."
npm install --no-audit --no-fund
npm run build
test -f dist/index.html || { echo "[ERROR] dist/index.html no existe"; exit 1; }
echo "  [OK] dist generado"
echo

echo "[6/6] Sincronizando git y publicando..."
git config user.email >/dev/null || {
  echo "[ERROR] git sin identidad. Ejecuta una vez:"
  echo '  git config --global user.name  "Tu Nombre"'
  echo '  git config --global user.email "tu@email.com"'
  exit 1
}

if [ ! -d .git ]; then
  git init
  git add .
  git commit -m "Bibliohub: biblioteca personal de proyectos"
  git branch -M main
fi

git remote get-url origin >/dev/null 2>&1 || git remote add origin "$REPO_URL"

if [ -n "$(git status --porcelain)" ]; then
  echo "  Guardando cambios pendientes..."
  git add -A
  git commit -m "Bibliohub: navegación moderna (URL, botón atrás, ficha)" || true
fi

git push -u origin main || {
  echo "  [AVISO] main no subió. Prueba: git pull origin main --rebase && git push -u origin main"
}

npm run deploy

echo
echo "======================================================"
echo "  PUBLICADO: $PAGES_URL"
echo "  Pages: Settings -> Pages -> rama gh-pages / (root)"
echo "======================================================"
