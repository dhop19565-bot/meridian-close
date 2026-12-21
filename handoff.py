"""Portable development checkpoints. Python standard library only."""
from pathlib import Path
from datetime import datetime, timezone
from hashlib import sha256
from zipfile import ZipFile, ZIP_DEFLATED
import argparse, json, os, tempfile

ROOT = Path(__file__).resolve().parent
STATE = ROOT/'progress.json'
VERSION = ROOT/'VERSION'
DOCS = ['progress.json', 'HANDOFF.md']
INCLUDE = ['VERSION', 'README.md', 'CLAUDE.md', 'AGENTS.md', 'HANDOVER.md', 'build.py', 'handoff.py',
           'worker.cjs', 'notify.cjs', 'smtp.cjs', 'agents.cjs', 'sign-in-setup.cjs', 'Start_Meridian.command',
           'Start_Meridian_Sign_In.command', 'sample-expenses.csv', 'config.example.json']

def version():
    return int(VERSION.read_text().strip())

def sources():
    files = [ROOT/x for x in INCLUDE]
    files.extend(ROOT.glob('test*.cjs'))
    files.extend((ROOT/'dist').glob('*.*'))
    files.extend((ROOT/'vendor').glob('*.*'))
    for folder in ('tools', 'docs', 'fixtures'):
        files.extend((ROOT/folder).rglob('*.*'))
    return sorted(str(f.relative_to(ROOT)) for f in files if f.is_file()
                  and not f.name.startswith('.') and not f.is_symlink())

def fingerprint():
    return {p:sha256((ROOT/p).read_bytes()).hexdigest() for p in sources()}

def changed(old, new):
    return sorted(k for k in set(old)|set(new) if old.get(k)!=new.get(k))

def write(path, text):
    with tempfile.NamedTemporaryFile('w', dir=path.parent, encoding='utf-8', delete=False) as h:
        h.write(text)
    os.replace(h.name, path)

def load():
    return json.loads(STATE.read_text(encoding='utf-8'))

def describe(s):
    diff = changed(s['files'], fingerprint())
    current = version()
    lines = [f"# Meridian Close V{current} handover", "",
        f"Last checkpoint {s['updated']} UTC", "",
        "## Resume here", "", s['goal'], "", "**Next action**", "", s['next'], "",
        "**Blockers and limits**", "", s['blocker'] or 'No recorded blocker.', "",
        "## Verification", "", s['checks'], ""]
    if diff or s['version']!=current:
        lines += ["**Changed since checkpoint. Prior checks may be stale.**", "",
                  *['- '+f for f in diff], ""]
    lines += ["## Recent checkpoints, newest first", ""]
    for e in reversed(s['events'][-12:]):
        lines += [f"- {e['at']} · V{e['version']} · {e['note']}"]
    lines += ["", "## Recovery", "",
        "Run python3 handoff.py status before editing. That command compares current source with the checkpoint even if the preceding agent stopped abruptly. Read CLAUDE.md for the module map, controls and build instructions. Use the newest working folder or checkpoint ZIP if it has edits newer than the release. A checkpoint ZIP contains source only.", ""]
    return '\n'.join(lines)

def save(s, note, checks=None):
    now = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')
    new = fingerprint()
    delta = changed(s.get('files',{}),new)
    stale = bool(delta) or s.get('version')!=version()
    s.update(updated=now,version=version(),files=new)
    if checks is not None:
        s['checks']=checks
    elif stale:
        s['checks']='Source changed. Run python3 build.py to verify this checkpoint.'
    s['events'].append(dict(at=now,version=version(),note=note,changed=delta))
    write(STATE,json.dumps(s,indent=2,ensure_ascii=False)+'\n')
    write(ROOT/'HANDOFF.md',describe(s))

def package(path, html=None):
    path.parent.mkdir(exist_ok=True,parents=True)
    files=sources()+DOCS
    missing=set(INCLUDE)-set(files)
    if missing: raise RuntimeError('Missing package files '+str(sorted(missing)))
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        archive=Path(folder)/'temp.zip'
        with ZipFile(archive,'w',compression=ZIP_DEFLATED) as z:
            for name in files:
                z.write(ROOT/name,name)
            if html: z.write(html,html.name)
        with ZipFile(archive) as z:
            if z.testzip(): raise ValueError('Archive verification failed')
        os.replace(archive,path)

def checkpoint():
    name=f'Meridian_Close_V{version()}_Checkpoint.zip'
    path=ROOT/'build'/name
    package(path)
    print('Resume source saved in',path)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest='command',required=True)
    sub.add_parser('status')
    a=sub.add_parser('begin')
    a.add_argument('--version',type=int)
    a.add_argument('--goal',required=True)
    c=sub.add_parser('checkpoint')
    c.add_argument('--done',required=True)
    for cmd in (a,c):
        cmd.add_argument('--next',required=True)
        cmd.add_argument('--blocker',default=None)
    args=p.parse_args()
    s=load()
    if args.command=='status':
        print(describe(s))
        return
    if args.command=='begin':
        if args.version is not None:
            if args.version not in (version(),version()+1): p.error('Choose the current or next version.')
            if args.version!=version():write(VERSION,str(args.version)+'\n')
        s['goal']=args.goal
        note='Started · '+args.goal
    else:
        note=args.done
    s['next']=args.next
    if args.blocker is not None:s['blocker']=args.blocker
    save(s,note)
    checkpoint()

if __name__=='__main__':
    main()
