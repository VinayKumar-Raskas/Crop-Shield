$files = Get-ChildItem -Path 'src' -Recurse -Filter '*.tsx'
foreach ($file in $files) {
  $content = Get-Content $file.FullName -Raw
  $newContent = $content -replace 'minmax\((\d+)px, 1fr\)', 'minmax(min(100%, $1px), 1fr)'
  if ($content -ne $newContent) {
    Set-Content -Path $file.FullName -Value $newContent -NoNewline
    Write-Output "Fixed: $($file.FullName)"
  }
}
Write-Output "Done"
