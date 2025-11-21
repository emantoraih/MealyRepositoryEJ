# Git Remote Names - Clear Reference

## 📍 Current Remote Setup

- **`myrepo`** → **YOUR repository** (emantoraih/MealyRepository)
  - This is where YOU save YOUR work
  - URL: `https://github.com/emantoraih/MealyRepository.git`

- **`dboltze-repo`** → **COLLEAGUE's repository** (dboltze/MealyRepository)
  - This is your colleague's repository
  - Use this when you come back to work on the shared project
  - URL: `https://github.com/dboltze/MealyRepository.git`

## 🎯 Commands Reference

### Push to YOUR Repository (save your work)
```bash
git push myrepo main
git push myrepo dashboard-footer-update
git push myrepo inventory-management
git push myrepo preference-update
```

### Pull from YOUR Repository
```bash
git pull myrepo main
```

### Pull from COLLEAGUE's Repository (when working together)
```bash
git fetch dboltze-repo
git pull dboltze-repo main
```

### Push to COLLEAGUE's Repository (when contributing back)
```bash
git push dboltze-repo <branch-name>
```

## 💡 Remember

- **myrepo** = Your repository (emantoraih)
- **dboltze-repo** = Colleague's repository (dboltze)

## 🔍 Check Current Remotes

```bash
git remote -v
```

