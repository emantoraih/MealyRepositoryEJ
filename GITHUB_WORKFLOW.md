# GitHub Workflow: Push Branches and Create Pull Requests

## Current Setup
- **Remote Repository:** `dboltze/MealyRepository`
- **Your Branches:**
  1. `dashboard-footer-update`
  2. `inventory-management`
  3. `preference-update` (current)
- **Main Branch:** `main`

## Step-by-Step Guide

### Step 1: Push All Your Branches to GitHub

```bash
# Make sure you're in the repository directory
cd "MealyRepository"

# Push all your branches to GitHub
git push origin dashboard-footer-update
git push origin inventory-management
git push origin preference-update

# Or push all branches at once
git push --all origin
```

### Step 2: Create Pull Requests on GitHub

#### Option A: Via GitHub Web Interface (Recommended)

1. **Go to your repository on GitHub:**
   - Navigate to: https://github.com/dboltze/MealyRepository

2. **For each branch, create a Pull Request:**
   
   **Branch 1: dashboard-footer-update**
   - Click "Pull requests" tab
   - Click "New pull request"
   - Select base: `main` ← compare: `dashboard-footer-update`
   - Add title: "Dashboard and Footer Updates"
   - Add description of changes
   - Click "Create pull request"

   **Branch 2: inventory-management**
   - Click "New pull request"
   - Select base: `main` ← compare: `inventory-management`
   - Add title: "Inventory Management Feature"
   - Add description of changes
   - Click "Create pull request"

   **Branch 3: preference-update**
   - Click "New pull request"
   - Select base: `main` ← compare: `preference-update`
   - Add title: "Preferences Page Enhancements"
   - Add description of changes
   - Click "Create pull request"

#### Option B: Using GitHub CLI (if installed)

```bash
# Install GitHub CLI first if not installed
# brew install gh

# Authenticate
gh auth login

# Create PRs
gh pr create --base main --head dashboard-footer-update --title "Dashboard and Footer Updates"
gh pr create --base main --head inventory-management --title "Inventory Management Feature"
gh pr create --base main --head preference-update --title "Preferences Page Enhancements"
```

### Step 3: Merge Pull Requests

1. Review each PR on GitHub
2. Merge them one by one (recommended order):
   - `dashboard-footer-update` first (foundational UI changes)
   - `inventory-management` second (major feature)
   - `preference-update` last (additional enhancements)

3. **After merging, update your local main:**
```bash
git checkout main
git pull origin main
```

### Step 4: Clean Up (Optional)

After all PRs are merged:

```bash
# Delete local branches that are merged
git branch -d dashboard-footer-update
git branch -d inventory-management
git branch -d preference-update

# Delete remote branches (optional)
git push origin --delete dashboard-footer-update
git push origin --delete inventory-management
git push origin --delete preference-update
```

## Alternative: Create a Completely Separate Repository

If you want to create a brand new repository under your own GitHub account:

### Step 1: Create New Repository on GitHub
1. Go to https://github.com/new
2. Create a new repository (e.g., `MealyProject`)

### Step 2: Add New Remote

```bash
# Add your new repository as a remote (don't remove origin yet)
git remote add my-repo https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Or if you have SSH set up
git remote add my-repo git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git
```

### Step 3: Push Everything to Your New Repository

```bash
# Push main branch
git checkout main
git push my-repo main

# Push all other branches
git push my-repo dashboard-footer-update
git push my-repo inventory-management
git push my-repo preference-update

# Or push all at once
git push --all my-repo
```

### Step 4: Set New Remote as Default (Optional)

```bash
# Remove old origin
git remote remove origin

# Rename new remote to origin
git remote rename my-repo origin
```

## Quick Command Reference

```bash
# Check current remotes
git remote -v

# Check all branches
git branch -a

# Push current branch
git push origin <branch-name>

# Push all branches
git push --all origin

# Create PR via GitHub CLI
gh pr create --base main --head <branch-name> --title "Your Title"
```

## Notes

- **Always pull latest main before merging:** `git checkout main && git pull origin main`
- **Resolve conflicts if any** before merging PRs
- **Test thoroughly** before merging to main
- **Consider merging in order** to avoid conflicts

