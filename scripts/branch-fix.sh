#!/bin/bash

# Branch Fix Script
# Automated procedures for common branch-related fixes

set -e  # Exit on any error

echo "🔧 Branch Fix Script Starting..."

# Function to check if we're in a git repository
check_git_repo() {
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        echo "❌ Error: Not in a git repository"
        exit 1
    fi
    echo "✅ Git repository detected"
}

# Function to show current branch status
show_branch_status() {
    echo "📊 Current Branch Status:"
    echo "Current branch: $(git branch --show-current)"
    echo "Available branches:"
    git branch -a
    echo ""
}

# Function to clean up merged branches
cleanup_merged_branches() {
    echo "🧹 Cleaning up merged branches..."
    
    # Get list of merged branches (excluding master/main)
    merged_branches=$(git branch --merged | grep -v -E "(master|main|\*)" | xargs -n 1)
    
    if [ -z "$merged_branches" ]; then
        echo "✅ No merged branches to clean up"
    else
        echo "Found merged branches to delete:"
        echo "$merged_branches"
        read -p "Delete these branches? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "$merged_branches" | xargs -n 1 git branch -d
            echo "✅ Merged branches cleaned up"
        else
            echo "⏭️  Skipped branch cleanup"
        fi
    fi
}

# Function to sync with remote
sync_with_remote() {
    echo "🔄 Syncing with remote..."
    git fetch origin
    
    current_branch=$(git branch --show-current)
    if [ "$current_branch" = "master" ] || [ "$current_branch" = "main" ]; then
        git pull origin "$current_branch"
        echo "✅ Synced with remote $current_branch"
    else
        echo "ℹ️  On feature branch '$current_branch', skipping pull"
    fi
}

# Function to check for uncommitted changes
check_uncommitted_changes() {
    if ! git diff-index --quiet HEAD --; then
        echo "⚠️  Warning: You have uncommitted changes"
        git status --short
        read -p "Stash changes before proceeding? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            git stash push -m "Auto-stash from branch-fix script"
            echo "✅ Changes stashed"
        fi
    else
        echo "✅ Working tree is clean"
    fi
}

# Function to fix common branch issues
fix_branch_issues() {
    echo "🔧 Running branch diagnostics and fixes..."
    
    # Check for diverged branches
    current_branch=$(git branch --show-current)
    if [ "$current_branch" != "master" ] && [ "$current_branch" != "main" ]; then
        echo "ℹ️  On feature branch: $current_branch"
        
        # Check if branch has diverged from master
        git fetch origin
        behind=$(git rev-list --count HEAD..origin/master)
        ahead=$(git rev-list --count origin/master..HEAD)
        
        if [ "$behind" -gt 0 ]; then
            echo "⚠️  Branch is $behind commits behind master"
            read -p "Rebase onto master? (y/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                git rebase origin/master
                echo "✅ Rebased onto master"
            fi
        fi
        
        if [ "$ahead" -gt 0 ]; then
            echo "ℹ️  Branch is $ahead commits ahead of master"
        fi
    fi
}

# Main execution
main() {
    echo "🚀 Starting branch fix procedures..."
    echo ""
    
    check_git_repo
    show_branch_status
    check_uncommitted_changes
    sync_with_remote
    fix_branch_issues
    cleanup_merged_branches
    
    echo ""
    echo "✅ Branch fix procedures completed!"
    echo "📊 Final status:"
    show_branch_status
}

# Run main function
main "$@"