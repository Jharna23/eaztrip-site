Add-Type -AssemblyName System.Drawing

$srcPath = 'C:\Users\JharnaVaishnavi\websites\eaztrip\assets\img\eaztrip-icon.png'
$outPath = 'C:\Users\JharnaVaishnavi\websites\eaztrip\assets\img\eaztrip-icon-fixed.png'

$src = [System.Drawing.Bitmap]::FromFile($srcPath)
$canvasSize = 512
$scale = 0.80
$newSize = [int]([math]::Round($canvasSize * $scale))
$offset = [int]([math]::Round(($canvasSize - $newSize) / 2))

$canvas = New-Object System.Drawing.Bitmap $canvasSize, $canvasSize, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
$g.Clear([System.Drawing.Color]::Transparent)
$g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($src, (New-Object System.Drawing.Rectangle($offset, $offset, $newSize, $newSize)))
$g.Dispose()
$src.Dispose()

$rect = New-Object System.Drawing.Rectangle 0, 0, $canvasSize, $canvasSize
$bmpData = $canvas.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$stride = $bmpData.Stride
$bytes = $stride * $canvasSize
$buffer = New-Object byte[] $bytes
[System.Runtime.InteropServices.Marshal]::Copy($bmpData.Scan0, $buffer, 0, $bytes)

function GetIdx($x, $y) { return ($y * $stride) + ($x * 4) }

$visited = New-Object bool[] ($canvasSize * $canvasSize)
$queue = New-Object System.Collections.Generic.Queue[int]

function TryEnqueue($x, $y) {
  if ($x -lt 0 -or $x -ge $canvasSize -or $y -lt 0 -or $y -ge $canvasSize) { return }
  $vIdx = $y * $canvasSize + $x
  if ($visited[$vIdx]) { return }
  $idx = GetIdx $x $y
  $b = $buffer[$idx]; $gr = $buffer[$idx+1]; $r = $buffer[$idx+2]; $a = $buffer[$idx+3]
  $isBackground = ($a -eq 0) -or ($r -ge 232 -and $gr -ge 232 -and $b -ge 232)
  if ($isBackground) {
    $visited[$vIdx] = $true
    $queue.Enqueue($vIdx)
  }
}

for ($x = 0; $x -lt $canvasSize; $x++) {
  TryEnqueue $x 0
  TryEnqueue $x ($canvasSize - 1)
}
for ($y = 0; $y -lt $canvasSize; $y++) {
  TryEnqueue 0 $y
  TryEnqueue ($canvasSize - 1) $y
}

while ($queue.Count -gt 0) {
  $vIdx = $queue.Dequeue()
  $y = [int][math]::Floor($vIdx / $canvasSize)
  $x = $vIdx - ($y * $canvasSize)
  $idx = GetIdx $x $y
  $buffer[$idx] = 0; $buffer[$idx+1] = 0; $buffer[$idx+2] = 0; $buffer[$idx+3] = 0
  TryEnqueue ($x+1) $y
  TryEnqueue ($x-1) $y
  TryEnqueue $x ($y+1)
  TryEnqueue $x ($y-1)
}

[System.Runtime.InteropServices.Marshal]::Copy($buffer, 0, $bmpData.Scan0, $bytes)
$canvas.UnlockBits($bmpData)

$canvas.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$canvas.Dispose()
"done"
