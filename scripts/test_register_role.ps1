$ts = Get-Date -Format yyyyMMddHHmmss
$role = 'investor'
$email = "test_${role}_$ts@example.com"
$body = ConvertTo-Json @{ name='Investor User'; email=$email; password='pass123'; role=$role }
Write-Output "Registering -> $email as $role"
try {
  $regRes = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/register' -Method Post -Body $body -ContentType 'application/json' -ErrorAction Stop
  Write-Output ("Register response: " + ($regRes | ConvertTo-Json -Compress))
} catch {
  Write-Output ("Register failed: " + $_.Exception.Message)
  exit 1
}

$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$loginBody = ConvertTo-Json @{ email=$email; password='pass123' }
try {
  Write-Output "Logging in -> $email"
  $loginRes = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/login' -Method Post -Body $loginBody -ContentType 'application/json' -WebSession $session -ErrorAction Stop
  Write-Output ("Login response: " + ($loginRes | ConvertTo-Json -Compress))
} catch {
  Write-Output ("Login failed: " + $_.Exception.Message)
  exit 2
}

try {
  $me = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/me' -Method Get -WebSession $session -ErrorAction Stop
  Write-Output ("Me response: " + ($me | ConvertTo-Json -Compress))
} catch {
  Write-Output ("Me failed: " + $_.Exception.Message)
  exit 3
}
