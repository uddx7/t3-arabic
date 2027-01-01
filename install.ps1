#Requires -Version 5.1
$ErrorActionPreference = "Stop"

$Command = if ($args.Count -gt 0) { $args[0] } else { "install" }
$HomeDir = $env:USERPROFILE
$Frontend = Join-Path $HomeDir ".t3\frontends\t3-arabic"
$State = Join-Path $HomeDir ".t3-arabic"
$Previous = Join-Path $State "previous"
$CliDir = Join-Path $State "bin"
$Cli = Join-Path $CliDir "t3-arabic.cmd"
$Settings = Join-Path $HomeDir ".t3\userdata\desktop-settings.json"

function Get-NightlyVersion {
  if ($env:T3_ARABIC_VERSION) { return $env:T3_ARABIC_VERSION.TrimStart("v") }
  $candidates = @(
    (Join-Path $HomeDir ".t3\bin\t3.cmd"),
    (Join-Path $HomeDir ".t3\bin\t3.exe"),
    (Join-Path $HomeDir ".t3\bin\t3")
  )
  foreach ($bin in $candidates) {
    if (Test-Path $bin) {
      $out = & $bin --version
      if ($out -match "t3 v(.+)$") { return $Matches[1].Trim() }
    }
  }
  $cmd = Get-Command t3 -ErrorAction SilentlyContinue
  if ($cmd) {
    $out = & t3 --version
    if ($out -match "t3 v(.+)$") { return $Matches[1].Trim() }
  }
  throw "T3 Code Nightly was not found."
}

function Test-FrontendActive {
  if (-not (Test-Path $Settings)) { return $false }
  try {
    $data = Get-Content -Raw $Settings | ConvertFrom-Json
  } catch {
    return $false
  }
  $directory = $data.customFrontend.directory
  if (-not $directory) { return $false }
  $left = [System.IO.Path]::GetFullPath($directory)
  $right = [System.IO.Path]::GetFullPath($Frontend)
  return $left -eq $right
}

function Write-EnableHelp {
  @"
Arabic frontend folder:
$Frontend

Keep official T3 Code installed. In T3 Code, press Alt to show the menu, then:
1. View → Use Custom Frontend…
2. Paste the folder path above
3. Choose Trust and Use

To return to the official UI: View → Restore Bundled Frontend
This installer did not change the running frontend, theme, or language.
"@ | Write-Output
}

function Install-Cli {
  New-Item -ItemType Directory -Force -Path $CliDir | Out-Null
  $dest = Join-Path $CliDir "install.ps1"
  $source = if ($PSScriptRoot) { Join-Path $PSScriptRoot "install.ps1" } else { $null }
  if ($source -and (Test-Path $source)) {
    Copy-Item $source $dest -Force
  } else {
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/uddx7/t3-arabic/main/install.ps1" -OutFile $dest
  }
  @"
@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%USERPROFILE%\.t3-arabic\bin\install.ps1" %*
"@ | Set-Content -Encoding ASCII $Cli
  $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
  if (-not $userPath) { $userPath = "" }
  if ($userPath -notlike "*$CliDir*") {
    [Environment]::SetEnvironmentVariable("Path", ($userPath.TrimEnd(";") + ";" + $CliDir), "User")
  }
}

function Publish-Build([string]$Source) {
  $marker = Join-Path $Source ".t3-arabic-build.json"
  if (-not (Test-Path (Join-Path $Source "index.html"))) { throw "archive is missing build/index.html" }
  if (-not (Test-Path $marker)) { throw "archive is missing the build marker" }
  $expected = Get-NightlyVersion
  $actual = (Get-Content -Raw $marker | ConvertFrom-Json).t3
  if ($actual -ne $expected) { throw "frontend is for T3 $actual, installed app is $expected" }
  New-Item -ItemType Directory -Force -Path $State | Out-Null
  if (Test-Path $Frontend) {
    if (Test-Path $Previous) { Remove-Item -Recurse -Force $Previous }
    Move-Item $Frontend $Previous
  }
  New-Item -ItemType Directory -Force -Path $Frontend | Out-Null
  robocopy $Source $Frontend /E /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "robocopy failed with $LASTEXITCODE" }
  Copy-Item (Join-Path $Source "index.html") (Join-Path $Frontend "index.html") -Force
}

function Expand-ArchiveToBuild([string]$Archive) {
  $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("t3-arabic-" + [guid]::NewGuid().ToString("n"))
  New-Item -ItemType Directory -Force -Path $tmp | Out-Null
  tar -xzf $Archive -C $tmp
  $build = Join-Path $tmp "build"
  if (Test-Path (Join-Path $build "index.html")) { return $build }
  if (Test-Path (Join-Path $tmp "index.html")) { return $tmp }
  throw "archive does not contain a frontend build"
}

function Resolve-Archive {
  if ($env:T3_ARABIC_ARCHIVE) { return $env:T3_ARABIC_ARCHIVE }
  $version = Get-NightlyVersion
  $url = "https://github.com/uddx7/t3-arabic/releases/download/t3-v$version/t3-arabic.tar.gz"
  $dest = Join-Path ([System.IO.Path]::GetTempPath()) "t3-arabic.tar.gz"
  Invoke-WebRequest -Uri $url -OutFile $dest
  return $dest
}

function Invoke-Install {
  $archive = Resolve-Archive
  $build = Expand-ArchiveToBuild $archive
  Publish-Build $build
  Install-Cli
  Write-EnableHelp
}

switch ($Command) {
  "install" { Invoke-Install }
  "update" {
    $current = $null
    $marker = Join-Path $Frontend ".t3-arabic-build.json"
    if (Test-Path $marker) { $current = (Get-Content -Raw $marker | ConvertFrom-Json).t3 }
    $wanted = Get-NightlyVersion
    if ($current -eq $wanted) {
      Write-Output "Arabic frontend already matches T3 $wanted"
      Write-EnableHelp
    } else {
      Invoke-Install
    }
  }
  "rollback" {
    if (-not (Test-Path $Previous)) { throw "no previous Arabic frontend to restore" }
    if (Test-Path $Frontend) { Remove-Item -Recurse -Force $Frontend }
    Move-Item $Previous $Frontend
    Write-Output "Restored the previous Arabic frontend at $Frontend"
  }
  "status" {
    try { $version = Get-NightlyVersion } catch { $version = "unknown" }
    Write-Output "T3: $version"
    $marker = Join-Path $Frontend ".t3-arabic-build.json"
    if (Test-Path $marker) {
      Write-Output "Frontend: $Frontend"
      Get-Content $marker
    } else {
      Write-Output "Frontend: not installed"
    }
    if (Test-FrontendActive) {
      Write-Output "Official T3 is currently pointed at the Arabic frontend."
    } else {
      Write-Output "Official T3 is not using the Arabic frontend."
    }
  }
  "uninstall" {
    if (Test-FrontendActive) {
      throw "Restore the official frontend first: View → Restore Bundled Frontend"
    }
    if (Test-Path $Frontend) { Remove-Item -Recurse -Force $Frontend }
    if (Test-Path $Previous) { Remove-Item -Recurse -Force $Previous }
    if (Test-Path $Cli) { Remove-Item -Force $Cli }
    Write-Output "Removed the Arabic frontend files. Official T3 Code was left in place."
  }
  default { throw "usage: t3-arabic install|update|rollback|status|uninstall" }
}
