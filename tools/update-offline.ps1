# =====================================================================
# I-UPDATE ANG OFFLINE NA BERSIYON — patakbuhin BAGO i-upload sa Netlify
# kapag may binago o idinagdag sa app.
#   1) Ginagawa ang offline-files.json (lahat ng file na ise-save sa device)
#   2) Pinapalitan ang VERSION sa sw.js para makuha ng mga device ang bago
# =====================================================================
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$skip = '^(tools/|offline-files\.json$|sw\.js$|.*\.(ps1|bat|md|txt)$)|(^|/)\.'
$files = Get-ChildItem $root -Recurse -File | ForEach-Object { $_.FullName.Substring($root.Length + 1) -replace '\\', '/' } |
  Where-Object { $_ -notmatch $skip } | Sort-Object
$json = "[`n" + (($files | ForEach-Object { '  "' + ($_ -replace '"', '\"') + '"' }) -join ",`n") + "`n]`n"
$enc = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $root "offline-files.json"), $json, $enc)
$sw = Join-Path $root "sw.js"
$t = [IO.File]::ReadAllText($sw)
$ver = Get-Date -Format "yyyy-MM-dd-HHmmss"
$t = [regex]::Replace($t, 'const VERSION = "[^"]*";', "const VERSION = `"$ver`";")
[IO.File]::WriteAllText($sw, $t, $enc)
$mb = [math]::Round((($files | ForEach-Object { (Get-Item (Join-Path $root $_)).Length } | Measure-Object -Sum).Sum) / 1MB, 1)
Write-Host ""
Write-Host "  Tapos! $($files.Count) file ($mb MB) ang gagana offline. Bersiyon: $ver" -ForegroundColor Green
Write-Host "  Maaari mo nang i-upload ang folder sa Netlify." -ForegroundColor Yellow
Write-Host ""
