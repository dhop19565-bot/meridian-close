"""Build in isolation. Record test results, then publish a portable source bundle."""
from pathlib import Path
import sys, base64, re, tempfile, shutil, subprocess, os
from handoff import ROOT, version, sources, load, save, package, checkpoint, fingerprint

def render(folder, number):
    d=folder/'dist'
    page=(d/'index.html').read_text(encoding='utf-8')
    page=page.replace('<html lang="en-GB">',f'<html lang="en-GB" data-release="{number}">')
    page=page.replace('<link rel="stylesheet" href="style.css">','<style>'+(d/'style.css').read_text(encoding='utf-8')+'</style>')
    for tag,f in [('pdfcore','pdf.min.mjs'),('pdfworker','pdf.worker.min.mjs')]:
        page=page.replace('id="'+tag+'"></script>', 'id="'+tag+'">'+base64.b64encode((folder/'vendor'/f).read_bytes()).decode()+'</script>')
    page=page.replace('</body>', '<script type="text/plain" id="pdflicense">'+(folder/'vendor/PDFJS-LICENSE.txt').read_text(encoding='utf-8')+'</script></body>')
    scripts=re.findall(r'<script src="([\w-]+\.js)"></script>',page)
    if not scripts or len(set(scripts))!=len(scripts):raise ValueError('Check script order and duplicates.')
    for f in scripts:
        code=(d/f).read_text(encoding='utf-8')
        if '</script' in code.lower(): raise ValueError('Unsafe closing tag in '+f)
        page=page.replace(f'<script src="{f}"></script>','<script>'+code+'</script>')
    if '<script src=' in page or f'data-release="{number}"' not in page:raise ValueError('Check dist/index.html.')
    dest=folder/f'Meridian_Close_V{number}.html'
    dest.write_text(page,encoding='utf-8')
    return dest

def main():
    out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else ROOT/'build'
    out.mkdir(exist_ok=True,parents=True)
    n=version()
    s=load()
    phase='staging source'
    passed=[]
    baseline=fingerprint()
    save(s,'Verification started','Verification incomplete. Rerun python3 build.py if interrupted.')
    try:
        with tempfile.TemporaryDirectory(dir=out) as tmp:
            folder=Path(tmp)
            for f in sources()+['HANDOFF.md','progress.json']:
                (folder/f).parent.mkdir(parents=True,exist_ok=True)
                shutil.copy2(ROOT/f,folder/f)
            phase='rendering the HTML'
            html=render(folder,n)
            tests=sorted(folder.glob('test*.cjs'))
            if not tests:raise RuntimeError('Tests missing.')
            for test in tests:
                phase=test.name
                print('Running',phase,flush=True)
                subprocess.run(['node',phase,html.name],cwd=folder,check=True)
                passed.append(phase)
            phase='checking for concurrent edits'
            if baseline!=fingerprint():raise RuntimeError('Sources changed during tests. Rerun.')
            phase='packaging'
            save(s,f'V{n} passed all {len(passed)} automated suites.',
                 f'Passed {len(passed)} suites against the staged build with Node and Python. '+', '.join(passed)+'. UI simulation and mocked connectors only. Live browser and production services remain unverified.')
            package(out/f'Meridian_Close_V{n}_Worker.zip',html)
            os.replace(html,out/html.name)
    except (Exception,KeyboardInterrupt) as e:
        problem=f'Build stopped at {phase} ({type(e).__name__}). Passed so far: '+(', '.join(passed) or 'none')+'. Rerun python3 build.py and resolve the first failure before releasing.'
        save(s,'Interrupted or failed during '+phase,problem)
        checkpoint()
        raise
    print('Verified app and source saved to',out)

if __name__=='__main__':
    main()
