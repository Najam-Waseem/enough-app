# Usage: powershell -File tools/make-logo.ps1
# Draws the Enough logo into assets/logo/: the sun at the horizon, split by the line where the day ends.
# The upper half is the morning field's gold, the lower half the evening's sunset, on the night navy (Sunset theme,
# 12 Nov 2026; colours from ui/tokens.ts).
Add-Type -AssemblyName System.Drawing
$root = Join-Path $PSScriptRoot '..'
$out = Join-Path $root 'assets\logo'
New-Item -ItemType Directory -Force $out | Out-Null
Get-ChildItem $out -Filter 'concept-*' | Remove-Item

function C($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
$navy = C '#132140'; $gold = C '#FFC93C'; $sunset = C '#FF7A45'

# 1024 grid. The whole mark stays inside the middle 60% (a 614 px box) so any Android mask keeps it.
# Two half discs pulled apart by a gap: drawn as halves, not as a disc with a line painted over it, so the
# transparent foreground has a real gap.
function Draw-Mark($g, $top, $bottom) {
  $r = 290; $gap = 56
  $x = 512 - $r; $w = 2 * $r
  $g.FillPie((New-Object System.Drawing.SolidBrush($top)), [float]$x, [float](512 - $r - $gap / 2), [float]$w, [float]$w, 180, 180)
  $g.FillPie((New-Object System.Drawing.SolidBrush($bottom)), [float]$x, [float](512 - $r + $gap / 2), [float]$w, [float]$w, 0, 180)
}

function Save-Png($name, $bg, $top, $bottom) {
  $b = New-Object System.Drawing.Bitmap(1024, 1024)
  $g = [System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'
  if ($bg) { $g.Clear($bg) } else { $g.Clear([System.Drawing.Color]::Transparent) }
  Draw-Mark $g $top $bottom
  $b.Save("$out\$name.png", 'Png'); $g.Dispose(); $b.Dispose()
}

Save-Png 'icon'                 $navy $gold $sunset      # launcher icon
Save-Png 'icon-dark'            $navy $gold $sunset      # the same at night: the icon already is the night
Save-Png 'icon-foreground'      $null $gold $sunset      # adaptive icon foreground, on the navy background in app.json
Save-Png 'icon-monochrome'      $null ([System.Drawing.Color]::Black) ([System.Drawing.Color]::Black)  # Android themed icon

# Preview: rounded and circular masks at 400, 96 and 48 px.
$b = New-Object System.Drawing.Bitmap(1200, 900); $g = [System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.Clear((C '#EDE6D6'))
$items = @('icon', 'icon-dark')
$y = 30
foreach ($n in $items) {
  $img = [System.Drawing.Image]::FromFile("$out\$n.png")
  $x = 30
  foreach ($sz in 400, 96, 48) {
    foreach ($shape in 'round', 'circle') {
      if ($shape -eq 'circle' -and $sz -eq 400) { continue }
      $path = New-Object System.Drawing.Drawing2D.GraphicsPath
      $r = if ($shape -eq 'circle') { $sz / 2 } else { $sz * 0.22 }
      $path.AddArc($x, $y, 2 * $r, 2 * $r, 180, 90); $path.AddArc($x + $sz - 2 * $r, $y, 2 * $r, 2 * $r, 270, 90)
      $path.AddArc($x + $sz - 2 * $r, $y + $sz - 2 * $r, 2 * $r, 2 * $r, 0, 90); $path.AddArc($x, $y + $sz - 2 * $r, 2 * $r, 2 * $r, 90, 90); $path.CloseFigure()
      $g.SetClip($path); $g.DrawImage($img, [float]$x, [float]$y, [float]$sz, [float]$sz); $g.ResetClip()
      $x += $sz + 24
    }
  }
  $img.Dispose(); $y += 440
}
$b.Save("$out\preview.png", 'Png'); $g.Dispose(); $b.Dispose()
Write-Output "wrote logo files to $out"
