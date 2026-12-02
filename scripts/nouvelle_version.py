"""Publie une nouvelle version de Motivy.

  python scripts/nouvelle_version.py 0.3.0

1. vérifie que CHANGELOG.md contient une section « ## [0.3.0] » (écris-la avant) et que les tests passent ;
2. met à jour VERSION et desktop/package.json ;
3. crée le commit « version 0.3.0 » et le tag v0.3.0, puis pousse.
GitHub crée ensuite la release tout seul (.github/workflows/release.yml) avec les notes du CHANGELOG, et
l'application des utilisateurs leur propose la mise à jour au prochain démarrage.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]


def sh(*cmd, **kw):
    print('$', ' '.join(cmd))
    return subprocess.run(cmd, cwd=RACINE, check=True, **kw)


def main():
    if len(sys.argv) != 2 or not re.fullmatch(r'\d+\.\d+\.\d+', sys.argv[1]):
        sys.exit(__doc__)
    v = sys.argv[1]
    actuelle = (RACINE / 'VERSION').read_text(encoding='utf-8').strip()
    if tuple(map(int, v.split('.'))) <= tuple(map(int, actuelle.split('.'))):
        sys.exit(f'{v} doit être plus grand que la version actuelle ({actuelle}).')
    if f'## [{v}]' not in (RACINE / 'CHANGELOG.md').read_text(encoding='utf-8'):
        sys.exit(f'Ajoute d\'abord une section « ## [{v}] - AAAA-MM-JJ » dans CHANGELOG.md.')
    if subprocess.run(['git', 'status', '--porcelain'], cwd=RACINE, capture_output=True, text=True).stdout.strip():
        sys.exit('Il reste des modifications non enregistrées : fais un commit avant de publier.')
    sh(sys.executable, '-m', 'pytest', '-q', 'python/tests')
    (RACINE / 'VERSION').write_text(v + '\n', encoding='utf-8')
    pkg = RACINE / 'desktop' / 'package.json'
    d = json.loads(pkg.read_text(encoding='utf-8'))
    d['version'] = v
    pkg.write_text(json.dumps(d, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    sh('git', 'add', 'VERSION', 'desktop/package.json')
    sh('git', 'commit', '-m', f'version {v}')
    sh('git', 'tag', '-a', f'v{v}', '-m', f'Motivy {v}')
    sh('git', 'push', '--follow-tags')
    print(f'\nVersion {v} publiée. La release GitHub se crée automatiquement.')


if __name__ == '__main__':
    main()
