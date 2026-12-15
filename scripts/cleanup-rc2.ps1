$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
if (-not (Test-Path 'package.json')) { throw 'Projeto nao encontrado.' }
$dest = 'docs/versoes/legado'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$files = @(
    'LEIA-ME-ADMIN.txt',
    'LEIA-ME-BACKEND-31.txt',
    'LEIA-ME-BACKEND-32.txt',
    'LEIA-ME-CONSOLIDADO.txt',
    'LEIA-ME-CORRECAO-VISUAL.txt',
    'LEIA-ME-ETAPA4.txt',
    'LEIA-ME-PERFORMANCE-3.txt',
    'LEIA-ME-SOCIAL-2.txt',
    'LEIA-ME-SOCIAL-3.txt',
    'LEIA-ME-SOCIAL-4.txt',
    'LEIA-ME-TURBO-13.txt',
    'LEIA-ME.txt'
)
foreach ($file in $files) {
    $target = Join-Path $dest $file
    if (Test-Path -LiteralPath $file) {
        if (Test-Path -LiteralPath $target) { throw "Destino existente: $target" }
        Move-Item -LiteralPath $file -Destination $target
    }
}
Write-Host 'Documentos historicos organizados. Nenhum arquivo de codigo ou banco foi removido.'
