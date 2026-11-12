# Usage: powershell -File tools/make-logo.ps1
# Draws the Enough logo into assets/logo/: a chunky "E" and a full stop, the sun of the morning field.
# Daylight theme (12 Nov 2026): colours from ui/tokens.ts, letter in Bricolage Grotesque ExtraBold.
Add-Type -AssemblyName System.Drawing
$root = Join-Path $PSScriptRoot '..'
$out = Join-Path $root 'assets\logo'
New-Item -ItemType Directory -Force $out | Out-Null
Get-ChildItem $out -Filter 'concept-*' | Remove-Item

function C($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
$violet = C '#5B3DF5'; $white = C '#FFFFFF'; $coral = C '#FF8F62'; $night = C '#1C1A3B'; $lime = C '#C8F560'

$pfc = New-Object System.Drawing.Text.PrivateFontCollection
$pfc.AddFontFile((Resolve-Path (Join-Path $root 'node_modules\@expo-google-fonts\bricolage-grotesque\800ExtraBold\BricolageGrotesque_800ExtraBold.ttf')).Path)
$serif = $pfc.Families[0]

# The E outline, filled with the non-zero rule so overlapping contours do not punch holes (that caused the chipped corners before).
function E-Path([float]$h) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
  $p.AddString('E', $serif, 0, 400, (New-Object System.Drawing.PointF(0, 0)), [System.Drawing.StringFormat]::GenericTypographic)
  $b = $p.GetBounds(); $k = $h / $b.Height
  $m = New-Object System.Drawing.Drawing2D.Matrix; $m.Translate(-$b.X, -$b.Y); $m.Scale($k, $k, 'Append'); $p.Transform($m)
  return $p
}

# 1024 grid. The whole mark stays inside the middle 60% (a 614 px box) so any Android mask keeps it.
function Draw-Mark($g, $letter, $dotColour) {
  $h = 400; $dot = 96; $gap = 40
  $e = E-Path $h; $eb = $e.GetBounds()
  $total = $eb.Width + $gap + $dot
  $left = 512 - $total / 2; $base = 512 + $h / 2
  $m = New-Object System.Drawing.Drawing2D.Matrix; $m.Translate($left - $eb.X, $base - $eb.Bottom); $e.Transform($m)
  $g.FillPath((New-Object System.Drawing.SolidBrush($letter)), $e)
  $g.FillEllipse((New-Object System.Drawing.SolidBrush($dotColour)), [float]($left + $eb.Width + $gap), [float]($base - $dot), [float]$dot, [float]$dot)
}

function Save-Png($name, $bg, $letter, $dotColour) {
  $b = New-Object System.Drawing.Bitmap(1024, 1024)
  $g = [System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'
  if ($bg) { $g.Clear($bg) } else { $g.Clear([System.Drawing.Color]::Transparent) }
  Draw-Mark $g $letter $dotColour
  $b.Save("$out\$name.png", 'Png'); $g.Dispose(); $b.Dispose()
}

Save-Png 'icon'                 $violet $white $coral     # launcher icon
Save-Png 'icon-dark'            $night  $white $lime      # dark variant: the finished day
Save-Png 'icon-foreground'      $null   $white $coral     # adaptive icon foreground, on the violet background in app.json
Save-Png 'icon-monochrome'      $null  ([System.Drawing.Color]::Black) ([System.Drawing.Color]::Black)  # Android themed icon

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
