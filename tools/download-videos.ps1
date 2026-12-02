# =====================================================================
# I-DOWNLOAD ANG MGA VIDEO — para gumana ang mga aralin kahit walang internet.
# Hinahanap ang lahat ng online na video (Cloudinary) sa mga aralin at
# kinokopya sa Assets\videos. Nilalaktawan ang mga na-download na.
# Patakbuhin sa pamamagitan ng download-videos.bat (i-double-click).
# =====================================================================
$ErrorActionPreference = "Continue"
$ProgressPreference = "SilentlyContinue"   # mas mabilis ang download kapag walang progress bar
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)   # ang folder ng proyekto (isang antas sa itaas ng tools)
$outDir = Join-Path $root "Assets\videos"
New-Item -ItemType Directory -Force $outDir | Out-Null

$urls = Get-ChildItem (Join-Path $root "sem") -Recurse -Filter "*.js" |
  Select-String -Pattern 'https://res\.cloudinary\.com/[^"''\s]+\.(mp4|webm|m4v|mp3)' -AllMatches |
  ForEach-Object { $_.Matches } | ForEach-Object { $_.Value } | Sort-Object -Unique

Write-Host ""
Write-Host "  Mga video na makikita sa mga aralin: $($urls.Count)" -ForegroundColor Yellow
Write-Host ""
$ok = 0; $skip = 0; $fail = @()
foreach ($u in $urls) {
  $name = [Uri]::UnescapeDataString(($u -split '/')[-1])
  $dest = Join-Path $outDir $name
  if ((Test-Path $dest) -and (Get-Item $dest).Length -gt 0) { Write-Host "  [meron na]  $name" -ForegroundColor DarkGray; $skip++; continue }
  Write-Host "  [kinukuha]  $name ..." -NoNewline
  try {
    $tmp = "$dest.part"
    Invoke-WebRequest -Uri $u -OutFile $tmp -UseBasicParsing -TimeoutSec 900
    Move-Item -Force $tmp $dest
    Write-Host " OK ($([math]::Round((Get-Item $dest).Length / 1MB, 1)) MB)" -ForegroundColor Green
    $ok++
  } catch {
    Remove-Item -ErrorAction SilentlyContinue "$dest.part"
    Write-Host " HINDI NAKUHA" -ForegroundColor Red
    $fail += "$name  ($($_.Exception.Message))"
  }
}
Write-Host ""
Write-Host "  Tapos! Bagong na-download: $ok   Meron na: $skip   Hindi nakuha: $($fail.Count)" -ForegroundColor Yellow
if ($fail.Count) { Write-Host ""; Write-Host "  Hindi nakuha (baka wala na online ang video):" -ForegroundColor Red; $fail | ForEach-Object { Write-Host "   - $_" } }
Write-Host ""
