# Désinstallation de Motivy.
#   powershell -ExecutionPolicy Bypass -File installateur\desinstaller.ps1            # garde tes profils et ta configuration
#   powershell -ExecutionPolicy Bypass -File installateur\desinstaller.ps1 -Tout      # supprime aussi ~/.motivy (profils, config)
# Tes vidéos ne sont jamais supprimées. Python, ffmpeg et Node.js restent installés (d'autres logiciels s'en servent).

param([switch]$Tout)
$ErrorActionPreference = 'Continue'
$Donnees = Join-Path $env:LOCALAPPDATA 'Motivy'
$Maison = $env:USERPROFILE

if ($Tout) {
    Write-Host '== Clés rangées dans le coffre de Windows' -ForegroundColor Cyan
    $py = Join-Path $Donnees 'venv\Scripts\python.exe'
    if (Test-Path $py) {
        & $py -c "import keyring`nfor c in ('discord_webhook','groq','pixabay','anthropic','gemini'):`n    try: keyring.delete_password('motivy', c)`n    except Exception: pass"
    }
}

Write-Host '== Branchement avec ton IA' -ForegroundColor Cyan
$py = Join-Path $Donnees 'venv\Scripts\python.exe'
if (Test-Path $py) {
    $env:PYTHONPATH = Join-Path (Split-Path -Parent $PSScriptRoot) 'python'
    & $py -m motivy_local.brancher_ia --retirer
}
Write-Host '== Raccourci et environnement Python' -ForegroundColor Cyan
Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Motivy.lnk')
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $Donnees
schtasks /Delete /F /TN 'Motivy Radar' 2>$null | Out-Null

if ($Tout) {
    Write-Host '== Profils et configuration (~/.motivy)' -ForegroundColor Cyan
    Remove-Item -Recurse -Force -ErrorAction SilentlyContinue (Join-Path $Maison '.motivy')
}

Write-Host "`nMotivy est désinstallé. Tu peux supprimer ce dossier (le code) quand tu veux." -ForegroundColor Green
