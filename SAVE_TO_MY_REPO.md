# Save Work to Your Own GitHub Repository

## Goal
- Save all 3 branches to **YOUR OWN GitHub repository**
- Keep access to colleague's repository (dboltze/MealyRepository) for future work
- Have everything backed up in your own repo

## Step-by-Step Instructions

### Step 1: Create Your Own GitHub Repository

1. Go to https://github.com/new
2. Create a new repository:
   - **Repository name:** `MealyRepository` (or any name you prefer)
   - **Visibility:** Private or Public (your choice)
   - **DO NOT** initialize with README, .gitignore, or license
   - Click "Create repository"

3. GitHub will show you the repository URL, something like:
   - `https://github.com/YOUR_USERNAME/MealyRepository.git`
   - OR `git@github.com:YOUR_USERNAME/MealyRepository.git` (if using SSH)

### Step 2: Rename Current Remote (Colleague's Repo)

Keep colleague's repo accessible but rename it:

```bash
# Rename origin to colleague (or upstream)
git remote rename origin colleague

# Verify
git remote -v
```

### Step 3: Add Your Own Repository as Origin

```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/MealyRepository.git

# Verify both remotes
git remote -v
```

You should now have:
- `origin` → Your own repository
- `colleague` → Colleague's repository (dboltze/MealyRepository)

### Step 4: Push All Branches to Your Repository

```bash
# Push main branch
git push origin main

# Push all your feature branches
git push origin dashboard-footer-update
git push origin inventory-management
git push origin preference-update

# OR push everything at once
git push --all origin
```

### Step 5: Set Up Branch Tracking (Optional)

Set up tracking so branches know which remote to use:

```bash
git checkout dashboard-footer-update
git push -u origin dashboard-footer-update

git checkout inventory-management
git push -u origin inventory-management

git checkout preference-update
git push -u origin preference-update

git checkout main
git push -u origin main
```

### Step 6: Verify Everything is Saved

```bash
# Check what's on your repository
git ls-remote --heads origin

# Should show all 4 branches:
# - main
# - dashboard-footer-update
# - inventory-management
# - preference-update
```

---

## Working with Both Repositories

### Pull from Colleague's Repository (when you come back)
```bash
# Fetch latest from colleague's repo
git fetch colleague

# See what branches they have
git branch -r | grep colleague

# Pull specific branch
git checkout main
git pull colleague main
```

### Push to Colleague's Repository (when contributing)
```bash
# Push to colleague's repo
git push colleague <branch-name>
```

### Pull from Your Own Repository
```bash
git pull origin <branch-name>
```

---

## Quick Commands Reference

```bash
# See all remotes
git remote -v

# Pull from colleague
git pull colleague main

# Push to your repo
git push origin <branch-name>

# Push to colleague's repo
git push colleague <branch-name>
```

---

## Alternative: Keep Colleague's as Origin, Add Yours as Separate Remote

If you prefer to keep colleague's as origin:

```bash
# Keep origin as colleague's repo
# Just add your repo as "myrepo" or "backup"
git remote add myrepo https://github.com/YOUR_USERNAME/MealyRepository.git

# Push to your repo
git push myrepo --all
```

---

## Important Notes

- Your work is saved in your own repository
- You can still pull/push to/from colleague's repository when needed
- All 3 branches will be in your repository
- You can create PRs in your own repository to merge branches into main

