# Branch Fix PowerShell Script
# Automated procedures for common branch-related fixes on Windows

param(
    [switch]$CleanupOnly,
    [switch]$SyncOnly,
    [switch]$StatusOnly
)

# Set error action preference
$ErrorActionPreference = "Stop"

Write-Host "🔧 Branch Fix Script Starting..." -ForegroundColor Cyan

# Function to check if we're in a git repository
function Test-GitRepository {
    try {
        git rev-parse --git-dir | Out-Null
        Write-Host "✅ Git repository detected" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "❌ Error: Not in a git repository" -ForegroundColor Red
        exit 1
    }
}

# Function to show current branch status
function Show-BranchStatus {
    Write-Host "📊 Current Branch Status:" -ForegroundColor Yellow
    $currentBranch = git branch --show-current
    Write-Host "Current branch: $currentBranch" -ForegroundColor White
    Write-Host "Available branches:" -ForegroundColor White
    git branch -a
    Write-Host ""
}

# Function to clean up merged branches
function Remove-MergedBranches {
    Write-Host "🧹 Cleaning up merged branches..." -ForegroundColor Yellow
    
    # Get list of merged branches (excluding master/main)
    $mergedBranches = git branch --merged | Where-Object { $_ -notmatch "(master|main|\*)" } | ForEach-Object { $_.Trim() }
    
    if (-not $mergedBranches) {
        Write-Host "✅ No merged branches to clean up" -ForegroundColor Green
    }
    else {
        Write-Host "Found merged branches to delete:" -ForegroundColor Yellow
        $mergedBranches | ForEach-Object { Write-Host "  - $_" -ForegroundColor White }
        
        $response = Read-Host "Delete these branches? (y/N)"
        if ($response -eq 'y' -or $response -eq 'Y') {
            $mergedBranches | ForEach-Object { git branch -d $_ }
            Write-Host "✅ Merged branches cleaned up" -ForegroundColor Green
        }
        else {
            Write-Host "⏭️  Skipped branch cleanup" -ForegroundColor Yellow
        }
    }
}

# Function to sync with remote
function Sync-WithRemote {
    Write-Host "🔄 Syncing with remote..." -ForegroundColor Yellow
    git fetch origin
    
    $currentBranch = git branch --show-current
    if ($currentBranch -eq "master" -or $currentBranch -eq "main") {
        git pull origin $currentBranch
        Write-Host "✅ Synced with remote $currentBranch" -ForegroundColor Green
    }
    else {
        Write-Host "ℹ️  On feature branch '$currentBranch', skipping pull" -ForegroundColor Blue
    }
}

# Function to check for uncommitted changes
function Test-UncommittedChanges {
    $status = git status --porcelain
    if ($status) {
        Write-Host "⚠️  Warning: You have uncommitted changes" -ForegroundColor Yellow
        git status --short
        $response = Read-Host "Stash changes before proceeding? (y/N)"
        if ($response -eq 'y' -or $response -eq 'Y') {
            git stash push -m "Auto-stash from branch-fix script"
            Write-Host "✅ Changes stashed" -ForegroundColor Green
        }
    }
    else {
        Write-Host "✅ Working tree is clean" -ForegroundColor Green
    }
}

# Function to fix common branch issues
function Repair-BranchIssues {
    Write-Host "🔧 Running branch diagnostics and fixes..." -ForegroundColor Yellow
    
    $currentBranch = git branch --show-current
    if ($currentBranch -ne "master" -and $currentBranch -ne "main") {
        Write-Host "ℹ️  On feature branch: $currentBranch" -ForegroundColor Blue
        
        # Check if branch has diverged from master
        git fetch origin
        $behind = (git rev-list --count HEAD..origin/master) -as [int]
        $ahead = (git rev-list --count origin/master..HEAD) -as [int]
        
        if ($behind -gt 0) {
            Write-Host "⚠️  Branch is $behind commits behind master" -ForegroundColor Yellow
            $response = Read-Host "Rebase onto master? (y/N)"
            if ($response -eq 'y' -or $response -eq 'Y') {
                git rebase origin/master
                Write-Host "✅ Rebased onto master" -ForegroundColor Green
            }
        }
        
        if ($ahead -gt 0) {
            Write-Host "ℹ️  Branch is $ahead commits ahead of master" -ForegroundColor Blue
        }
    }
}

# Function to create branch backup
function Backup-CurrentBranch {
    $currentBranch = git branch --show-current
    $backupName = "$currentBranch-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
    
    Write-Host "💾 Creating backup branch: $backupName" -ForegroundColor Cyan
    git branch $backupName
    Write-Host "✅ Backup created: $backupName" -ForegroundColor Green
}

# Main execution function
function Invoke-BranchFix {
    Write-Host "🚀 Starting branch fix procedures..." -ForegroundColor Cyan
    Write-Host ""
    
    Test-GitRepository
    Show-BranchStatus
    
    if ($StatusOnly) {
        return
    }
    
    Test-UncommittedChanges
    
    if ($SyncOnly) {
        Sync-WithRemote
        return
    }
    
    if ($CleanupOnly) {
        Remove-MergedBranches
        return
    }
    
    # Full procedure
    Sync-WithRemote
    Repair-BranchIssues
    Remove-MergedBranches
    
    Write-Host ""
    Write-Host "✅ Branch fix procedures completed!" -ForegroundColor Green
    Write-Host "📊 Final status:" -ForegroundColor Yellow
    Show-BranchStatus
}

# Additional utility functions
function Show-Help {
    Write-Host @"
Branch Fix PowerShell Script

Usage:
  .\branch-fix.ps1                 # Run full branch fix procedure
  .\branch-fix.ps1 -StatusOnly     # Show branch status only
  .\branch-fix.ps1 -SyncOnly       # Sync with remote only
  .\branch-fix.ps1 -CleanupOnly    # Clean up merged branches only

Examples:
  .\branch-fix.ps1                 # Full automated fix
  .\branch-fix.ps1 -StatusOnly     # Quick status check
"@ -ForegroundColor White
}

# Run main function
try {
    Invoke-BranchFix
}
catch {
    Write-Host "❌ Error occurred: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}