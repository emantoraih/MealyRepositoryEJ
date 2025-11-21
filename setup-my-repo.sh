#!/bin/bash

# Script to set up your own GitHub repository while keeping colleague's repo accessible

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔧 Setup Your Own GitHub Repository"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check current remote
CURRENT_REMOTE=$(git remote get-url origin)
echo "📍 Current remote (colleague's repo):"
echo "   $CURRENT_REMOTE"
echo ""

# Ask for user's GitHub username
echo "📝 Enter YOUR GitHub username (e.g., emantoraih):"
read -r MY_USERNAME

# Ask for repository name
echo ""
echo "📝 Enter YOUR repository name (or press Enter for 'MealyRepository'):"
read -r REPO_NAME

# Default to MealyRepository if empty
REPO_NAME=${REPO_NAME:-MealyRepository}

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔧 Configuring remotes..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Step 1: Rename current remote to "colleague"
echo "1️⃣ Renaming current remote to 'colleague'..."
git remote rename origin colleague 2>/dev/null || echo "   (origin may already be renamed or not exist)"

# Step 2: Add user's repository as origin
MY_REPO_URL="https://github.com/${MY_USERNAME}/${REPO_NAME}.git"
echo "2️⃣ Adding your repository as 'origin'..."
echo "   URL: $MY_REPO_URL"
git remote add origin "$MY_REPO_URL" 2>/dev/null || {
    echo "   ⚠️  Remote 'origin' already exists. Removing and re-adding..."
    git remote remove origin
    git remote add origin "$MY_REPO_URL"
}

echo ""
echo "✅ Remotes configured!"
echo ""
echo "📊 Current remotes:"
git remote -v
echo ""

# Step 3: Verify repository exists
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📦 Pushing branches to your repository..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "⚠️  Make sure you've created the repository on GitHub first!"
echo "   Go to: https://github.com/new"
echo "   Repository name: $REPO_NAME"
echo ""
echo "Press Enter when repository is created, or Ctrl+C to cancel..."
read -r

# Push all branches
echo "📤 Pushing branches..."
echo ""

echo "   → Pushing main..."
git push origin main || echo "   ⚠️  Failed to push main (might not exist in your repo yet)"

echo "   → Pushing dashboard-footer-update..."
git push origin dashboard-footer-update || echo "   ⚠️  Failed to push dashboard-footer-update"

echo "   → Pushing inventory-management..."
git push origin inventory-management || echo "   ⚠️  Failed to push inventory-management"

echo "   → Pushing preference-update..."
git push origin preference-update || echo "   ⚠️  Failed to push preference-update"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📍 Your repository: https://github.com/$MY_USERNAME/$REPO_NAME"
echo "📍 Colleague's repository: $CURRENT_REMOTE (accessible as 'colleague' remote)"
echo ""
echo "💡 To pull from colleague's repo later:"
echo "   git fetch colleague"
echo "   git pull colleague main"
echo ""
echo "💡 To push to colleague's repo:"
echo "   git push colleague <branch-name>"
echo ""
echo "💡 To push to your repo:"
echo "   git push origin <branch-name>"
echo ""

