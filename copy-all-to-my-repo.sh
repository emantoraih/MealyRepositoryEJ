#!/bin/bash

# Script to copy entire repository from dboltze to emantoraih

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📦 Copying Repository from dboltze to emantoraih"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check remotes
echo "📍 Current remotes:"
git remote -v
echo ""

# Verify myrepo exists
if ! git remote get-url myrepo &>/dev/null; then
    echo "❌ Error: 'myrepo' remote not found!"
    echo "Adding myrepo remote..."
    git remote add myrepo https://github.com/emantoraih/MealyRepositoryEJ.git
    echo "✅ Added myrepo remote"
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
echo "📤 Fetching all branches from dboltze's repository..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Fetch all branches from dboltze's repo
git fetch dboltze-repo --all

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📤 Pushing all branches to YOUR repository..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Push main branch
echo "1️⃣ Pushing main branch..."
if git push myrepo main; then
    echo "   ✅ main pushed successfully"
else
    echo "   ⚠️  main push failed or already exists"
fi
echo ""

# Push dashboard-footer-update
echo "2️⃣ Pushing dashboard-footer-update branch..."
if git push myrepo dashboard-footer-update; then
    echo "   ✅ dashboard-footer-update pushed successfully"
else
    echo "   ⚠️  dashboard-footer-update push failed"
fi
echo ""

# Push inventory-management
echo "3️⃣ Pushing inventory-management branch..."
if git push myrepo inventory-management; then
    echo "   ✅ inventory-management pushed successfully"
else
    echo "   ⚠️  inventory-management push failed"
fi
echo ""

# Push preference-update
echo "4️⃣ Pushing preference-update branch..."
if git push myrepo preference-update; then
    echo "   ✅ preference-update pushed successfully"
else
    echo "   ⚠️  preference-update push failed"
fi
echo ""

# Push any other branches from dboltze
echo "5️⃣ Checking for other branches from dboltze's repo..."
DBOLTZE_BRANCHES=$(git ls-remote --heads dboltze-repo | sed 's/.*refs\/heads\///' | grep -v HEAD)
for branch in $DBOLTZE_BRANCHES; do
    if [[ "$branch" != "main" && "$branch" != "dashboard-footer-update" && "$branch" != "inventory-management" && "$branch" != "preference-update" ]]; then
        echo "   → Pushing $branch..."
        git push myrepo "$branch" 2>/dev/null && echo "      ✅ $branch pushed" || echo "      ⚠️  $branch push failed or doesn't exist locally"
    fi
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Copy Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📍 Your repository: https://github.com/emantoraih/MealyRepositoryEJ"
echo ""
echo "🔍 Verifying branches on your repository..."
echo ""
git ls-remote --heads myrepo
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ All branches copied to your repository!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 Remotes:"
echo "   • myrepo → YOUR repository (emantoraih) ✅"
echo "   • dboltze-repo → COLLEAGUE's repository (dboltze) 👥"
echo ""

