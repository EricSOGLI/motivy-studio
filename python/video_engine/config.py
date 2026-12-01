"""Projet vidéo : lecture du fichier projet.json et valeurs par défaut.

Un projet décrit les prises, le format, les cadrages, le look et le fichier de scènes (habillages).
Tous les chemins sont relatifs au dossier du projet.
"""
import json
from dataclasses import dataclass, field
from pathlib import Path

FORMATS = {'16:9': (1920, 1080), '9:16': (1080, 1920)}

# Palettes : --orange est la couleur d'accent utilisée par les animations
PALETTES = {
    'orange': {'--ink': '#0e0e0f', '--ink2': '#1a1a1c', '--paper': '#f6f5f2', '--muted': 'rgba(246, 245, 242, 0.72)',
               '--wine': '#e8590c', '--wine2': '#ff7a1a', '--salmon': '#ff8a2a', '--orange': '#ff7a1a'},
    'roger': {'--ink': '#150d0c', '--ink2': '#221413', '--paper': '#f7efe9', '--muted': 'rgba(247, 239, 233, 0.68)',
              '--wine': '#872323', '--wine2': '#a8372d', '--salmon': '#f3a48e', '--orange': '#f3a48e'},
    'codebox': {'--ink': '#170a09', '--ink2': '#241211', '--paper': '#f8eeec', '--muted': 'rgba(248, 238, 236, 0.7)',
                '--wine': '#8b1e1e', '--wine2': '#b3302b', '--salmon': '#f0b552', '--orange': '#f0b552'},
}


@dataclass
class Take:
    id: str
    file: Path


@dataclass
class Project:
    root: Path
    name: str
    format: str
    takes: list
    cams: dict                      # nom -> [x, y, w, h] dans la source
    cam_order: list                 # alternance des cadres, le dernier sert aux moments forts
    blocks: list = field(default_factory=list)    # [prise, début, fin, rôle]
    exclude: list = field(default_factory=list)   # [prise, début, fin]
    fix: dict = field(default_factory=dict)       # corrections de transcription pour les sous-titres
    look: str = 'film'
    blur: dict = field(default_factory=dict)      # nom de cadre -> force du flou (0 = aucun)
    matte_fps: int = 4
    palette: str = 'orange'
    music: dict = field(default_factory=lambda: {'bpm': 92, 'energy': 0.5, 'level': 0.32})
    scenes: str = 'scenes.py'
    script: str = ''                # texte de référence pour corriger la transcription (facultatif)
    gap: float = 0.30               # silence maximal gardé entre deux phrases
    max_shot: float = 5.5           # durée maximale d'un plan avant changement d'angle
    tail: float = 1.2               # carton de fin après la dernière image

    @property
    def size(self):
        return FORMATS[self.format]

    @property
    def work(self):
        w = self.root / 'work'
        w.mkdir(exist_ok=True)
        return w

    def take(self, tid):
        return next(t for t in self.takes if t.id == tid)


def load(path):
    path = Path(path).resolve()
    d = json.loads(path.read_text(encoding='utf-8'))
    root = path.parent
    takes = [Take(str(t['id']), (root / t['file']).resolve()) for t in d['takes']]
    keys = {k: d[k] for k in ('blocks', 'exclude', 'fix', 'look', 'blur', 'matte_fps', 'palette', 'music', 'scenes',
                              'script', 'gap', 'max_shot', 'tail') if k in d}
    return Project(root=root, name=d['name'], format=d['format'], takes=takes, cams=d['cams'],
                   cam_order=d.get('cam_order', list(d['cams'])), **keys)
