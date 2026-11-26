# Apply Supabase SQL migration (Windows PowerShell)
# Usage: set environment variable DATABASE_URL or ensure psql is in PATH

param(
  [string]$MigrationFile = "supabase/migrations/20260627_create_admin_and_vendor_validation.sql"
)

if (-not (Test-Path $MigrationFile)) {
  Write-Error "Migration file not found: $MigrationFile"
  exit 2
}

if (-not $env:DATABASE_URL) {
  Write-Host "Environment variable DATABASE_URL not set. Attempting to use psql with default localhost connection..."
}

# Try to run psql
try {
  $psqlVersion = & psql --version 2>&1
} catch {
  Write-Error "psql not found in PATH. Cannot run migration automatically.\nPlease install psql or run the SQL manually via Supabase UI or psql."
  exit 3
}

# Build psql command
if ($env:DATABASE_URL) {
  Write-Host "Using DATABASE_URL from environment. Running migration..."
  $cmd = "psql "$env:DATABASE_URL" -f $MigrationFile"
  Write-Host $cmd
  iex $cmd
} else {
  Write-Host "No DATABASE_URL; attempting psql with default parameters (user: postgres, db: postgres on localhost)..."
  iex "psql -d postgres -f $MigrationFile"
}

Write-Host "Migration script finished. Check output for errors."
