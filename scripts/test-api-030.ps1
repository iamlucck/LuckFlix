$ErrorActionPreference = "Stop"
$base = "http://127.0.0.1:3001"
$result = Invoke-RestMethod "$base/api/tmdb/search?query=Interstellar&type=MOVIE"
if (-not ($result.results | Where-Object { $_.tmdbId -eq 157336 })) { throw "Filme esperado nao encontrado" }
$series = Invoke-RestMethod "$base/api/tmdb/search?query=Breaking%20Bad&type=SERIES"
if (-not ($series.results | Where-Object { $_.tmdbId -eq 1396 })) { throw "Serie esperada nao encontrada" }
Write-Host "TESTE OK: busca de filmes e series. Nenhum registro alterado." -ForegroundColor Green
