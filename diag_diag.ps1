# 启动 dev server + Playwright 诊断
$ErrorActionPreference = 'Stop'

Set-Location 'C:\Users\moli\Desktop\Trae\chongzhen-game'

# 后台启动 dev server
$dev = Start-Process -FilePath 'cmd.exe' `
    -ArgumentList '/c','cd /d C:\Users\moli\Desktop\Trae\chongzhen-game && npm run dev' `
    -RedirectStandardOutput 'C:\Users\moli\Desktop\Trae\dev_stdout.txt' `
    -RedirectStandardError 'C:\Users\moli\Desktop\Trae\dev_stderr.txt' `
    -NoNewWindow -PassThru

Start-Sleep -Seconds 6

# 跑 Playwright 诊断
python 'C:\Users\moli\Desktop\Trae\diag_v2.py'

Start-Sleep -Seconds 1
Stop-Process -Id $dev.Id -Force -ErrorAction SilentlyContinue

Write-Host '=== dev_stdout ==='
Get-Content 'C:\Users\moli\Desktop\Trae\dev_stdout.txt' -Tail 30
Write-Host '=== dev_stderr ==='
Get-Content 'C:\Users\moli\Desktop\Trae\dev_stderr.txt' -Tail 30
