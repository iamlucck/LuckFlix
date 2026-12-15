$ErrorActionPreference = "Stop"
$base = "http://127.0.0.1:3001/api"
function Post($path, $data) { Invoke-RestMethod -Uri "$base/$path" -Method Post -ContentType "application/json" -Body ($data | ConvertTo-Json) }
$t = $null
try {
  $t = Post "titles" @{name="TESTE LuckFlix 0.2.0";type="MOVIE";favorite=$true}
  $null = Post "history" @{titleId=$t.id;watchedAt="2024-05-01"}
  $null = Post "history" @{titleId=$t.id;watchedAt="2020-03-15"}
  $null = Post "ratings" @{titleId=$t.id;score=9.5}
  $null = Invoke-RestMethod -Uri "$base/titles/$($t.id)" -Method Patch -ContentType "application/json" -Body '{"name":"TESTE atualizado"}'
  $r = Invoke-RestMethod "$base/titles/$($t.id)"
  if ($r.watchCount -ne 2 -or ([string]$r.firstWatchedAt -notmatch '2020-03-15' -and ([datetime]$r.firstWatchedAt).ToString('yyyy-MM-dd') -ne '2020-03-15') -or $r.rating.score -ne 9.5 -or !$r.favorite -or $r.status -ne 'WATCHED') { throw "Resultado inesperado" }
  Write-Host "TESTE OK: cadastro, edicao, historico e avaliacao." -ForegroundColor Green
} finally { if ($null -ne $t) { Invoke-RestMethod -Uri "$base/titles/$($t.id)" -Method Delete | Out-Null; Write-Host "Registro de teste removido." } }
