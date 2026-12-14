# Render the promo video: drive headless Edge over CDP for frame-accurate CSS
# animation, then encode the JPEG frames with ffmpeg.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$promo = $PSScriptRoot
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$node = 'C:\Users\HiZhaoQun\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
$ffmpeg = 'C:\ProgramData\chocolatey\bin\ffmpeg.exe'

$fps = 30
$timeline = Get-Content (Join-Path $promo 'timeline.js') -Raw -Encoding UTF8
$duration = [double]([regex]::Match($timeline, '"total":\s*([0-9.]+)').Groups[1].Value)
$port = 9224
$frames = Join-Path $promo 'frames'
$out = Join-Path $promo 'harness-canvas-promo.mp4'
$videoOnly = Join-Path $promo 'tmp\video-only.mp4'
$music = Join-Path $promo 'audio\mix.wav'
if (-not (Test-Path $music)) { throw "missing $music - run promo/make_audio.py first" }
New-Item -ItemType Directory -Force -Path (Join-Path $promo 'tmp') | Out-Null

if (Test-Path $frames) { Remove-Item $frames -Recurse -Force }
New-Item -ItemType Directory -Force -Path $frames | Out-Null

$proc = Start-Process -FilePath $edge -PassThru -ArgumentList @(
  '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--mute-audio',
  "--remote-debugging-port=$port",
  "--user-data-dir=$(Join-Path $promo 'tmp\profile-build')",
  '--window-size=1920,1080', '--force-device-scale-factor=1', 'about:blank'
)
try {
  Start-Sleep -Seconds 3
  $renderStart = Get-Date
  & $node (Join-Path $promo 'render.mjs') --port $port --fps $fps --duration $duration --out frames
  if ($LASTEXITCODE -ne 0) { throw "render failed with exit code $LASTEXITCODE" }
  $renderSeconds = [math]::Round(((Get-Date) - $renderStart).TotalSeconds, 1)

  $count = (Get-ChildItem $frames -Filter *.jpg | Measure-Object).Count
  Write-Host "frames=$count renderSeconds=$renderSeconds"

  & $ffmpeg -y -hide_banner -loglevel error -framerate $fps -i (Join-Path $frames '%05d.jpg') `
    -vf "scale=in_range=full:out_range=limited:flags=lanczos,format=yuv420p" `
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv `
    -c:v libx264 -preset slow -crf 18 -movflags +faststart -an $videoOnly
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg video failed with exit code $LASTEXITCODE" }
  & $ffmpeg -y -hide_banner -loglevel error -i $videoOnly -i $music `
    -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $out
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg mux failed with exit code $LASTEXITCODE" }

  $file = Get-Item $out
  Write-Host ("DONE {0} {1:N2} MB" -f $file.Name, ($file.Length / 1MB))
}
finally {
  Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
