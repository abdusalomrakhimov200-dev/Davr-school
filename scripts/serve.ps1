param(
  [int]$Port = 4180
)

$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://+:$Port/")

try {
  $Listener.Start()
} catch {
  $Listener = New-Object System.Net.HttpListener
  $Listener.Prefixes.Add("http://localhost:$Port/")
  $Listener.Start()
}

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".xml"  = "application/xml; charset=utf-8"
  ".txt"  = "text/plain; charset=utf-8"
}

Write-Host "Davr Innovation School mahalliy server ishga tushdi:"
Write-Host "  Local: http://localhost:$Port/"
try {
  $ips = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
    Where-Object { $_.AddressFamily -eq 'InterNetwork' -and -not $_.IPAddressToString.StartsWith('127.') }
  foreach ($ip in $ips) {
    Write-Host "  LAN:   http://$($ip.IPAddressToString):$Port/"
  }
} catch {}
Write-Host "To'xtatish uchun Ctrl+C bosing."

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $ReqPath = [System.Uri]::UnescapeDataString($Context.Request.Url.AbsolutePath)
    if ($ReqPath -eq "/") { $ReqPath = "/index.html" }

    $RelPath = $ReqPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
    $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))

    if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $Context.Response.StatusCode = 403
      $Context.Response.Close()
      continue
    }

    if ((Test-Path $FullPath) -and -not (Get-Item $FullPath).PSIsContainer) {
      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
      $ContentType = $MimeTypes[$Ext]
      if (-not $ContentType) { $ContentType = "application/octet-stream" }

      $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
      $Context.Response.StatusCode = 200
      $Context.Response.ContentType = $ContentType
      $Context.Response.Headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
      $Context.Response.ContentLength64 = $Bytes.Length
      $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    } else {
      $Context.Response.StatusCode = 404
      $Msg = [System.Text.Encoding]::UTF8.GetBytes("404 - Sahifa topilmadi")
      $Context.Response.ContentType = "text/plain; charset=utf-8"
      $Context.Response.OutputStream.Write($Msg, 0, $Msg.Length)
    }
    $Context.Response.Close()
  }
} finally {
  $Listener.Stop()
}
