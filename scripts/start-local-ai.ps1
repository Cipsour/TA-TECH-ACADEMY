$ErrorActionPreference = 'Stop'
$cache = Join-Path (Split-Path $PSScriptRoot) '.local-ai'
$null = New-Item -ItemType Directory -Force -Path $cache
function Get-VerifiedFile($Url, $Name, $Sha256) {
  $file = Join-Path $cache $Name
  if (!(Test-Path -LiteralPath $file)) {
    $partial = "$file.download"
    & curl.exe -fLsS --retry 3 -C - -o $partial $Url
    if ($LASTEXITCODE -ne 0) { throw "Không tải được $Name" }
    if ((Get-FileHash -LiteralPath $partial).Hash -ne $Sha256) { throw "Sai SHA256: $Name" }
    Move-Item -LiteralPath $partial -Destination $file
  } elseif ((Get-FileHash -LiteralPath $file).Hash -ne $Sha256) { throw "Sai SHA256: $Name" }
  return $file
}

$archive = Get-VerifiedFile 'https://github.com/ollama/ollama/releases/download/v0.40.16/ollama-windows-amd64.zip' 'ollama-v0.40.16.zip' '50fcf5ad54277f2fa5d173ebfc93bcb017adbc0c9ef2314daabc96ca9e6aa64e'
$model = Get-VerifiedFile 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf' 'qwen-instruct.gguf' '6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e'
$bin = Join-Path $cache 'ollama'
$exe = Join-Path $bin 'ollama.exe'
if (!(Test-Path $exe)) {
  $null=New-Item -ItemType Directory -Force $bin
  tar.exe -xf $archive -C $bin
  if ($LASTEXITCODE -ne 0) { throw 'Không giải nén được Ollama' }
}
$endpoint = 'http://127.0.0.1:8317'
$env:OLLAMA_HOST = '127.0.0.1:8317'
$env:OLLAMA_MODELS = Join-Path $cache 'models'
$env:OLLAMA_NO_CLOUD = '1'
$env:OLLAMA_NUM_PARALLEL = '1'
$listener = Get-NetTCPConnection -State Listen -LocalPort 8317 -ErrorAction SilentlyContinue
if (!$listener) {
  $process=Start-Process -WindowStyle Hidden -FilePath $exe -ArgumentList 'serve' -WorkingDirectory $bin -RedirectStandardError (Join-Path $cache 'ollama.log') -RedirectStandardOutput (Join-Path $cache 'ollama.out') -PassThru
  for ($i=0; $i -lt 150; $i++) {
    if($process.HasExited){throw 'Ollama đã dừng. Xem .local-ai/ollama.log'}
    try { $null=Invoke-RestMethod "$endpoint/api/version" -TimeoutSec 2; break } catch {}
    Start-Sleep -Seconds 1
  }
}
$models=Invoke-RestMethod "$endpoint/api/tags" -TimeoutSec 5
if ($models.models.name -notcontains 'ta-advisor:latest') {
  $modelDefinition=Join-Path $cache 'Modelfile'
  Set-Content -Encoding utf8 $modelDefinition "FROM ./qwen-instruct.gguf"
  & $exe create ta-advisor -f $modelDefinition
  if($LASTEXITCODE -ne 0){throw 'Không nạp được mô hình Qwen.'}
}
Write-Output "AI local sẵn sàng: $endpoint"
