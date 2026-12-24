$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
Push-Location -LiteralPath $projectRoot
try {
    node src/build.mjs
    if ($LASTEXITCODE -ne 0) { throw '页面生成失败' }
    $pages = ([xml](Get-Content -Raw -Encoding utf8 -LiteralPath 'sitemap.xml')).urlset.url |
        ForEach-Object {
            $path = ([uri]$_.loc).AbsolutePath.TrimStart('/')
            if ($path) { $path } else { 'index.html' }
        }
    $publicFiles = @($pages) + @('404.html', 'robots.txt', 'sitemap.xml')
    $publicFiles += @(
        'site.css', 'site.js', 'help.css', 'help.js', 'favicon.png', 'mascot.webp',
        'word.webp', 'logo.webp', 'flight.webp', 'mobile.webp', 'world.webp',
        'gift.webp', 'play.webp', 'rocket.webp', 'skyline.webp', 'share.jpg'
    ) | ForEach-Object { "assets/$_" }
    $archive = Join-Path $projectRoot 'yinxingren.xyz.zip'
    $tempArchive = Join-Path $projectRoot ([IO.Path]::GetRandomFileName() + '.zip')
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [IO.Compression.ZipFile]::Open($tempArchive,[IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in $publicFiles) {
            $source = (Get-Item -LiteralPath $file).FullName
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$source,$file,[IO.Compression.CompressionLevel]::Optimal)
        }
    } finally { $zip.Dispose() }
    $verify = [IO.Compression.ZipFile]::OpenRead($tempArchive)
    try {
        if ($verify.Entries.Count -ne $publicFiles.Count) { throw 'ZIP 文件数量异常' }
        foreach ($item in $verify.Entries) {
            $stream = $item.Open()
            try {
                $hash = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash
                if ($hash -ne (Get-FileHash -LiteralPath $item.FullName -Algorithm SHA256).Hash) { throw "文件校验失败 $($item.FullName)" }
            } finally { $stream.Dispose() }
        }
    } finally { $verify.Dispose() }
    [IO.File]::Move($tempArchive,$archive,$true)
    Write-Output "已打包 $($publicFiles.Count) 个文件，校验通过"
    Get-Item -LiteralPath $archive | Select-Object FullName,Length
} finally { Pop-Location }
