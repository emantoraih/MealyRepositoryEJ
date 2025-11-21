#!/bin/bash

# Script to push all branches to YOUR OWN repository (emantoraih)

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📤 Pushing All Branches to YOUR Repository (emantoraih)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check current remotes
echo "📍 Current remotes:"
git remote -v
echo ""

# Check if myrepo remote exists
if ! git remote get-url myrepo &>/dev/null; then
    echo "❌ Error: 'myrepo' remote not found!"
    echo ""
    echo "Setting up remotes..."
    git remote add myrepo https://github.com/emantoraih/MealyRepository.git
    echo "✅ Added 'myrepo' remote"
    echo ""
fi

MY_REPO_URL=$(git remote get-url myrepo)
echo "📦 Your repository: $MY_REPO_URL"
echo ""

# Check if repository exists
echo "🔍 Checking if repository exists on GitHub..."
if git ls-remote myrepo &>/dev/null; then
    echo "✅ Repository found!"
    echo ""
else
    echo "❌ Repository not found!"
    echo ""
    echo "⚠️  Please create the repository on GitHub first:"
    echo "   1. Go to: https://github.com/new"
    echo "   2. Repository name: MealyRepository"
    echo "   3. DO NOT initialize with README, .gitignore, or license"
    echo "   4. Click 'Create repository'"
    echo ""
    echo "Then run this script again."
    exit 1
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📤 Pushing branches..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Push main branch
echo "1️⃣ Pushing main branch..."
if git push -u myrepo main; then
    echo "   ✅ main pushed successfully"
else
    echo "   ⚠️  main push failed (might be empty or conflict)"
fi
echo ""

# Push dashboard-footer-update
echo "2️⃣ Pushing dashboard-footer-update branch..."
if git push -u myrepo dashboard-footer-update; then
    echo "   ✅ dashboard-footer-update pushed successfully"
else
    echo "   ⚠️  dashboard-footer-update push failed"
fi
echo ""

# Push inventory-management
echo "3️⃣ Pushing inventory-management branch..."
if git push -u myrepo inventory-management; then
    echo "   ✅ inventory-management pushed successfully"
else
    echo "   ⚠️  inventory-management push failed"
fi
echo ""

# Push preference-update
echo "4️⃣ Pushing preference-update branch..."
if git push -u myrepo preference-update; then
    echo "   ✅ preference-update pushed successfully"
else
    echo "   ⚠️  preference-update push failed"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Push Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📍 Your repository: https://github.com/emantoraih/MealyRepository"
echo ""
echo "🔍 Verifying branches on your repository..."
echo ""
git ls-remote --heads myrepo
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💡 Remember:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   • myrepo = YOUR repository (emantoraih) ✅ Save your work here"
echo "   • dboltze-repo = COLLEAGUE's repository (dboltze) 👥 Work together here"
echo ""
echo "   To pull from colleague's repo: git pull dboltze-repo main"
echo "   To push to your repo: git push myrepo <branch-name>"
echo ""
