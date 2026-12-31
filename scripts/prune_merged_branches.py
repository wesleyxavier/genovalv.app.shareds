#!/usr/bin/env python3
"""Remove branches LOCAIS ja mergeadas em develop, nos repos de New/.

Seguro por padrao: dry-run. So apaga com --apply, usando `git branch -d`
(que recusa branch nao mergeada). Nunca apaga: main, master, develop,
branch atual, nem branch com worktree ativo.

Limitacao: squash/rebase-merge nao e detectado (commits diferentes);
essas branches ficam na lista "nao mergeadas".

Uso:
  python prune_merged_branches.py                 # dry-run em todos os repos de New/
  python prune_merged_branches.py --apply         # apaga
  python prune_merged_branches.py --fetch --apply # git fetch --prune antes
  python prune_merged_branches.py caminho/repo ...  # so repos informados
"""
import argparse
import subprocess
import sys
from pathlib import Path

PROTECTED = {"main", "master", "develop"}
SKIP_DIRS = {"node_modules", "worktrees", ".git", "dist", ".next"}
NEW_ROOT = Path(__file__).resolve().parents[2]  # New/ (script vive em New/Shareds/scripts)


def git(repo, *args):
    r = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True)
    return r.returncode, r.stdout.strip(), r.stderr.strip()


def find_repos(root, max_depth=2):
    repos = []

    def walk(d, depth):
        if (d / ".git").exists():
            repos.append(d)
            return
        if depth >= max_depth:
            return
        for c in sorted(d.iterdir()):
            if c.is_dir() and c.name not in SKIP_DIRS:
                walk(c, depth + 1)

    walk(root, 0)
    return repos


def base_ref(repo):
    # Prefere origin/develop (mais fiel ao remoto); cai para develop local.
    for ref in ("refs/remotes/origin/develop", "refs/heads/develop"):
        if git(repo, "rev-parse", "--verify", "--quiet", ref)[0] == 0:
            return ref
    return None


def process(repo, apply, fetch):
    try:
        label = str(repo.relative_to(NEW_ROOT))
    except ValueError:
        label = str(repo)
    print(f"\n== {label}")
    if fetch:
        git(repo, "fetch", "origin", "--prune", "--quiet")
    base = base_ref(repo)
    if not base:
        print("  sem develop: pulado")
        return 0, 0
    _, current, _ = git(repo, "branch", "--show-current")
    fmt = "%(refname:short)|%(worktreepath)"
    _, merged_out, _ = git(repo, "for-each-ref", f"--merged={base}", f"--format={fmt}", "refs/heads")
    _, all_out, _ = git(repo, "for-each-ref", f"--format={fmt}", "refs/heads")

    def parse(out):
        return {l.split("|")[0]: l.split("|", 1)[1] for l in out.splitlines() if l}

    merged, everything = parse(merged_out), parse(all_out)
    deleted = failed = 0
    for name in sorted(everything):
        if name in PROTECTED or name == current:
            continue
        if name not in merged:
            print(f"  [mantida]   {name}  (nao mergeada em {base.split('/', 2)[-1]})")
            continue
        if merged[name]:
            print(f"  [mantida]   {name}  (worktree ativo: {merged[name]})")
            continue
        if not apply:
            print(f"  [apagaria]  {name}")
            deleted += 1
            continue
        rc, _, err = git(repo, "branch", "-d", name)
        if rc == 0:
            print(f"  [apagada]   {name}")
            deleted += 1
        else:
            print(f"  [ERRO]      {name}: {err}")
            failed += 1
    if not deleted and not failed:
        print("  nada a apagar")
    return deleted, failed


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repos", nargs="*", type=Path, help="repos (default: todos em New/)")
    ap.add_argument("--apply", action="store_true", help="apaga de fato (default: dry-run)")
    ap.add_argument("--fetch", action="store_true", help="git fetch origin --prune antes")
    a = ap.parse_args()

    repos = [p.resolve() for p in a.repos] if a.repos else find_repos(NEW_ROOT)
    print(("APPLY" if a.apply else "DRY-RUN") + f": {len(repos)} repo(s)")
    total = bad = 0
    for r in repos:
        d, f = process(r, a.apply, a.fetch)
        total += d
        bad += f
    verb = "apagadas" if a.apply else "seriam apagadas"
    print(f"\nTotal: {total} {verb}, {bad} erro(s).")
    if not a.apply and total:
        print("Rode com --apply para executar.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
