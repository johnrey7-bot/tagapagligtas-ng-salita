# =====================================================================
# SUBUKAN ANG APP SA SARILING COMPUTER (bago i-upload sa Netlify)
#   Pinapatakbo ang app sa http://localhost:8765 at binubuksan ang browser.
#   Isara ang itim na window para ihinto.
# =====================================================================
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$port = 8765
$types = @{ ".html"="text/html; charset=utf-8"; ".js"="text/javascript; charset=utf-8"; ".css"="text/css; charset=utf-8";
  ".json"="application/json"; ".webmanifest"="application/manifest+json"; ".png"="image/png"; ".jpg"="image/jpeg";
  ".jpeg"="image/jpeg"; ".gif"="image/gif"; ".svg"="image/svg+xml"; ".mp3"="audio/mpeg"; ".mp4"="video/mp4";
  ".woff2"="font/woff2"; ".woff"="font/woff"; ".ttf"="font/ttf" }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$port/")
try { $l.Start() } catch { Write-Host "Hindi mabuksan ang port $port. Baka bukas na ito sa ibang window." -ForegroundColor Red; Read-Host "Pindutin ang Enter para isara"; exit }
Write-Host ""
Write-Host "  Tumatakbo na ang app: http://localhost:$port" -ForegroundColor Green
Write-Host "  Isara ang window na ito para ihinto." -ForegroundColor Yellow
Write-Host ""
Start-Process "http://localhost:$port/"
while ($l.IsListening) {
  $ctx = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($p -eq "" -or $p.EndsWith("/")) { $p += "index.html" }
    $f = Join-Path $root ($p -replace '/', '\')
    if (Test-Path $f -PathType Leaf) {
      $b = [IO.File]::ReadAllBytes($f)
      $ext = [IO.Path]::GetExtension($f).ToLower()
      $ctx.Response.ContentType = $(if ($types[$ext]) { $types[$ext] } else { "application/octet-stream" })
      $ctx.Response.Headers.Add("Cache-Control", "no-cache")
      $ctx.Response.ContentLength64 = $b.Length
      $ctx.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $ctx.Response.StatusCode = 404 }
  } catch {} finally { try { $ctx.Response.Close() } catch {} }
}
