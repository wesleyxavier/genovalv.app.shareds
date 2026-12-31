#!/usr/bin/env python3
"""Instala o hook git `post-merge` nos repos de New/: apos `git pull`/merge,
apaga branches locais ja mergeadas em develop (prune_merged_branches.py --apply).

.git/hooks nao e versionado: rode este instalador em cada maquina.
Nao sobrescreve post-merge alheio (so o que foi gerado por este script).

Uso:
  python install_post_merge_hook.py            # instala em todos os repos de New/
  python install_post_merge_hook.py --uninstall
  python install_post_merge_hook.py caminho/repo ...
"""
import argparse
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from prune_merged_branches import find_repos, NEW_ROOT  # noqa: E402

MARK = "# managed-by: install_post_merge_hook.py"
PRUNE = (HERE / "prune_merged_branches.py").as_posix()

HOOK = f"""#!/bin/sh
{MARK}
# Apos pull/merge: apaga branches locais ja mergeadas em develop (git branch -d, seguro).
PY=$(command -v python3 || command -v python)
[ -z "$PY" ] && exit 0
"$PY" "{PRUNE}" "$(git rev-parse --show-toplevel)" --apply
exit 0
"""


def hooks_dir(repo):
    r = subprocess.run(["git", "-C", str(repo), "rev-parse", "--git-path", "hooks"],
                       capture_output=True, text=True)
    p = Path(r.stdout.strip())
    return p if p.is_absolute() else repo / p


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repos", nargs="*", type=Path)
    ap.add_argument("--uninstall", action="store_true")
    a = ap.parse_args()
    repos = [p.resolve() for p in a.repos] if a.repos else find_repos(NEW_ROOT)
    for repo in repos:
        hook = hooks_dir(repo) / "post-merge"
        name = repo.name
        if hook.exists() and MARK not in hook.read_text(encoding="utf-8", errors="ignore"):
            print(f"[pulado]     {name}: post-merge existente nao gerenciado")
            continue
        if a.uninstall:
            if hook.exists():
                hook.unlink()
                print(f"[removido]   {name}")
            continue
        hook.parent.mkdir(parents=True, exist_ok=True)
        hook.write_text(HOOK, encoding="utf-8", newline="\n")
        hook.chmod(0o755)
        print(f"[instalado]  {name}")


if __name__ == "__main__":
    main()
