"""Reproducible, fail-closed import of the two supplied snapshots. Run in spiel/."""
import sys, re, hashlib, base64, json
from pathlib import Path
sha=lambda b:hashlib.sha256(b).hexdigest()
raw=Path(sys.argv[1]).read_bytes()
assert sha(raw)=='97eed202411f893ae817f58f8f7d06a01756e9535673ef41b13c7db613538648'
source=raw.decode()
Path('media').mkdir(exist_ok=True)
media={}
def extract(m):
    ext={'image/svg+xml':'svg','image/jpeg':'jpg','image/webp':'webp','audio/wav':'wav','audio/mpeg':'mp3'}[m[1]]
    data=base64.b64decode(m[2],validate=True)
    name='media/'+sha(data)[:20]+'.'+ext
    Path(name).write_bytes(data)
    media[name]=m[0]
    return name
game=re.sub(r'data:([\w+/]+);base64,([A-Za-z0-9+/=]+)',extract,source)
# Keep the editor's JPEG data-URI import format, even after asset extraction.
registry=json.loads(game.split('const IMAGE1062=Object.freeze(')[1].split(');')[0])
for i in set(map(int,re.findall(r'"image":IMAGE1062\[(\d+)\]',game))):
    game=game.replace('"image":IMAGE1062['+str(i)+']','"image":"'+media[registry[i]]+'"')
# Only the storage namespace changes. Do not rename matching HTML ids.
storage=r"(localStorage\.(?:setItem|getItem|removeItem)\(')"
game=re.sub(storage,r'\1rettigheim3d-0100-',game)
game=game.replace('<title>Rettigheim – V1.066','<link rel="icon" href="data:,"><title>Rettigheim 3D · V0.100')
# Two local compatibility fixes. Keep reversible so the audit still checks the entire source.
fixes={
 "const a=apply63;apply63=function":"window.refresh948c=refresh948c;const a=apply63;apply63=function",
 "nodes.every(n=>n.adj.every(i=>nodeById[i]))":"nodes.every(n=>[...n.adj].every(i=>nodeById[i]))",
}
for orig,patched in fixes.items():
    assert game.count(orig)==1
    game=game.replace(orig,patched)
game=game.replace('<meta charset="utf-8">','').replace('<!doctype html>', '<!doctype html><meta charset="utf-8">')
game=re.sub(r'[ \t]+(?=\n)','',game)
# Keep all scripts in their exact parser order (including interleaved DOM and CSS).
scripts=lambda html:re.findall(r'<script[^>]*>(.*?)</script>',html,re.S)
original=scripts(source)
assert len(original)==len(scripts(game))
info=['# Skriptreihenfolge V1.066','', 'Nummer, Quellzeile, SHA-256 im Original und statisch erkennbare Deklarationen bzw. Neuzuweisungen. Lokale Funktionen können gleich heißen. Die Reihenfolge im Dokument bleibt maßgeblich.','']
for i,(before,after) in enumerate(zip(original,scripts(game)),1):
    restored=re.sub(r'media/[a-f0-9]+\.\w+',lambda m:media[m[0]],after.replace('rettigheim3d-0100-',''))
    for j,item in enumerate(registry):
        if '"image":IMAGE1062['+str(j)+']' in before:
            restored=restored.replace('"image":"'+media[item]+'"','"image":IMAGE1062['+str(j)+']')
    for orig,patched in fixes.items():restored=restored.replace(patched,orig)
    assert restored==before,i
    names=re.findall(r'\bfunction\s+(\w+)\s*\(|\b(\w+)\s*=\s*(?:async\s+)?(?:function\b|\([^)]{0,60}\)\s*=>)',before)
    info.extend([f"## {i} · Zeile {source.count(chr(10),0,source.find(before))+1}",'',sha(before.encode()),'',', '.join(a or b for a,b in names) or '–',''])
Path('skripte.md').write_text('\n'.join(info))
Path('index.html').write_text(game.replace('</body></html>','<link rel="stylesheet" href="spiel.css"><script src="bridge.js"></script></body></html>'))
print(len(media),'unique files;',len(original),'scripts verified;',len(game),'characters')
world=Path('../kartenlabor06a/index.html').read_text()
world=world.replace('<head>','<head><base href="../kartenlabor06a/">').replace('</head>','''<style>.top,#dock{display:none!important}#overlay{position:absolute;inset:0;pointer-events:none}</style>
<script src="../spiel/board.js"></script><script src="../spiel/view.js"></script></head>''')
world=world.replace('function fatal(s){','function fatal(s){parent.worldFailure?.(s);')
world=world.replace('engine.runRenderLoop','let view;\nengine.runRenderLoop').replace(' scene.render();',' view?.tick();\n scene.render();\n view?.draw();')
world=world.replace(' scene.executeWhenReady(wake);',''' view=createView({B,scene,camera,canvas,controls,sampleHeight,wake});
 window.gameView=view;
 parent.worldReady?.();
 scene.executeWhenReady(wake);''')
assert '<base ' in world
Path('world.html').write_text(world)
