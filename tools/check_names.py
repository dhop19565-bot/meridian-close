"""Fail if any tracked file (or the given commit messages) contains a blocked name.

Blocked names are stored only as SHA-256 hashes of the lower-case word, so the
names themselves never appear in the repository. Text is split into words on
anything that is not a letter or digit, and each word is hashed and compared.

Usage:
  python3 tools/check_names.py              # scan tracked files
  python3 tools/check_names.py --log RANGE  # also scan commit messages in RANGE

To block another word, add sha256(word.lower()) to BLOCKED. Do not add the word.
"""
from hashlib import sha256
from pathlib import Path
import re, subprocess, sys

BLOCKED = {
    'a44cdebe9b969d8bd1191917edb9f1a09cf6eafead96e9690657ddd121f1c2b7',
}
WORD = re.compile(rb'[A-Za-z0-9]+')
ROOT = Path(__file__).resolve().parent.parent

def hits(data):
    found = set()
    for m in WORD.finditer(data):
        w = m.group().lower()
        if sha256(w).hexdigest() in BLOCKED:
            found.add(m.start())
    return found

def main():
    bad = []
    files = subprocess.run(['git', 'ls-files', '-z'], cwd=ROOT, capture_output=True, check=True).stdout.split(b'\0')
    for name in filter(None, files):
        path = ROOT / name.decode()
        if path.is_file() and not path.is_symlink():
            data = path.read_bytes()
            for pos in sorted(hits(data)):
                bad.append(f'{name.decode()}: line {data.count(b"\n", 0, pos) + 1}')
            if hits(name):
                bad.append(f'{name.decode()}: file name')
    if '--log' in sys.argv:
        rng = sys.argv[sys.argv.index('--log') + 1]
        log = subprocess.run(['git', 'log', '--format=%H%n%B%x00', rng], cwd=ROOT, capture_output=True, check=True).stdout
        for entry in filter(None, log.split(b'\0')):
            if hits(entry):
                bad.append('commit message ' + entry.strip().split(b'\n')[0].decode()[:12])
    if bad:
        print('Blocked name found. Remove it before pushing:')
        print('\n'.join('  ' + b for b in bad))
        sys.exit(1)
    print(f'Name check passed ({len([f for f in files if f])} tracked files).')

if __name__ == '__main__':
    main()
