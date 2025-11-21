#!/bin/bash

# Script to push all branches to GitHub and show PR creation links

echo "🚀 Pushing all branches to GitHub..."
echo ""

# Check current branch
CURRENT_BRANCH=$(git branch --show-current)
echo "📍 Current branch: $CURRENT_BRANCH"
echo ""

# Get remote repository URL
REMOTE_URL=$(git remote get-url origin)
REPO_OWNER=$(echo $REMOTE_URL | sed -E 's/.*github\.com[:/]([^/]+)\/([^/]+)\.git/\1/')
REPO_NAME=$(echo $REMOTE_URL | sed -E 's/.*github\.com[:/]([^/]+)\/([^/]+)\.git/\2/')

echo "📦 Repository: $REPO_OWNER/$REPO_NAME"
echo ""

# Push all branches
echo "📤 Pushing branches..."
git push origin dashboard-footer-update
git push origin inventory-management
git push origin preference-update

echo ""
echo "✅ All branches pushed successfully!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔗 Create Pull Requests:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1️⃣ Dashboard & Footer Update:"
echo "   https://github.com/$REPO_OWNER/$REPO_NAME/compare/main...dashboard-footer-update"
echo ""
echo "2️⃣ Inventory Management:"
echo "   https://github.com/$REPO_OWNER/$REPO_NAME/compare/main...inventory-management"
echo ""
echo "3️⃣ Preferences Update:"
echo "   https://github.com/$REPO_OWNER/$REPO_NAME/compare/main...preference-update"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 Instructions:"
echo "   1. Click each link above to create a Pull Request"
echo "   2. Add a descriptive title and description"
echo "   3. Review the changes"
echo "   4. Merge them one by one (recommended order: 1, 2, 3)"
echo ""

