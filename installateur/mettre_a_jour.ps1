# Mise à jour de Motivy : récupère la dernière version et réinstalle seulement ce qui a changé.
# Lancé depuis l'application (bouton « Mettre à jour ») ou à la main :
#   powershell -ExecutionPolicy Bypass -File installateur\mettre_a_jour.ps1
# Tes profils, ta configuration, tes clés et tes vidéos ne sont pas touchés (ils sont hors du dépôt).

$ErrorActionPreference = 'Stop'
$Racine = Split-Path -Parent $PSScriptRoot
$PyVenv = Join-Path $env:LOCALAPPDATA 'Motivy\venv\Scripts\python.exe'
Set-Location $Racine

$avant = (Get-Content VERSION -ErrorAction SilentlyContinue)
$depAvant = git rev-parse HEAD:python/requirements.txt 2>$null
$npmAvant = git rev-parse HEAD:desktop/package.json 2>$null

Write-Host "`n== Récupération de la dernière version (actuelle : $avant)" -ForegroundColor Cyan
if (git status --porcelain --untracked-files=no) {
    Write-Host 'Des fichiers du dépôt ont été modifiés à la main : je les mets de côté (git stash) avant la mise à jour.'
    git stash push -m "motivy : avant mise à jour" | Out-Null
}
git pull --ff-only
$apres = (Get-Content VERSION)

if ((git rev-parse HEAD:python/requirements.txt) -ne $depAvant) {
    Write-Host "`n== Dépendances Python" -ForegroundColor Cyan
    & $PyVenv -m pip install -r (Join-Path $Racine 'python\requirements.txt') --quiet
}
if ((git rev-parse HEAD:desktop/package.json) -ne $npmAvant) {
    Write-Host "`n== Application de bureau" -ForegroundColor Cyan
    Push-Location (Join-Path $Racine 'desktop'); npm install --include=dev --no-fund --no-audit --loglevel=error; Pop-Location
}

Write-Host "`n== Branchement sur ton IA" -ForegroundColor Cyan
$env:PYTHONPATH = Join-Path $Racine 'python'
& $PyVenv -m motivy_local.brancher_ia

Write-Host "`nMotivy est à jour : $avant -> $apres. Ferme et relance Motivy, puis redémarre ton IA." -ForegroundColor Green
Write-Host 'Les nouveautés sont dans CHANGELOG.md.'
Read-Host 'Appuie sur Entrée pour fermer'
