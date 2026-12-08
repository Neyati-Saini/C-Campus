$ErrorActionPreference = 'Stop'
if (!(Test-Path '.venv')) { python -m venv .venv }
$python = Join-Path (Get-Location) '.venv\Scripts\python.exe'
& $python -m pip install --upgrade pip
& $python -m pip install -r requirements.txt
& $python training/train.py
Write-Host 'AI model trained. Start the service with:'
Write-Host '.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000'
