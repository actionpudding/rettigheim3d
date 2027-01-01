"""Rebuild spiel from the local V0.008 host and the checked-in Kartenlabor 06a."""
import base64, gzip, hashlib, re
from pathlib import Path

here = Path(__file__).resolve().parents[1]
root = here.parent
source = (root/'index.html').read_bytes()
assert hashlib.sha256(source).hexdigest() == '0515dfd1856b65c549a317fb1fb40d27f7073560b8e8638edfd5be57e8c09981'
game = source.decode()
assert '<title>Rettigheim 3D – V0.008</title>' in game
def replace_once(text, old, new):
    assert text.count(old)==1,old[:60]
    return text.replace(old,new)

# Reuse V0.008's actual HUD from the compressed board, but replace its geometry,
# gestures and engine with 06a. No run-time decompression of the old game board.
payload=re.search(r'<script type="application/octet-stream" id="rtg3dPayload">([^<]+)</script>', game)
board=gzip.decompress(base64.b64decode(payload[1])).decode()
game=game.replace(payload[0],'')
loader=game[game.index(" try{\n  const packed=byId('rtg3dPayload')"):game.index('\n}\nfunction blocked()',game.index('async function ensureFrame'))]
game=replace_once(game,loader," frame.src='world.html';")
game=game.replace('V0.008','V0.103')
game=replace_once(game,'.map>*:not(#rtg3dFrame)', 'body:not(.flatBoard) .map>*:not(#rtg3dFrame)')
game=re.sub(r'[ \t]+(?=\n)','',game)
# Copy older local saves/settings once, only read prior namespaces.
game=game.replace('rettigheim3d-v008-', 'rettigheim3d-v100-')
game=replace_once(game,"const old=localStorage.getItem('rettigheim3d-v007-'+key)",
    "const old=localStorage.getItem('rettigheim3d-v008-'+key)??localStorage.getItem('rettigheim3d-0100-'+key)??localStorage.getItem('rettigheim3d-v007-'+key)")
game=replace_once(game,'<title>', '<link rel="icon" href="data:,"><title>')
game=replace_once(game,'<image href="" width="1536"', '<image href="media/6e86de26b2a58129b775.svg" width="1536"')
game=replace_once(game,'</body></html>', '<link rel="stylesheet" href="spiel.css"><script src="board.js"></script><script src="bridge.js"></script></body></html>')
# Verify that every original executable block through rules1066 is present.
def scripts(html):
    return [m for m in re.finditer(r'<script([^>]*)>(.*?)</script>',html,re.S) if 'octet-stream' not in m[1]]
original=scripts(source.decode())
assert len(original)==73
media={}
def extract(m):
    ext={'image/jpeg':'jpg','image/webp':'webp','audio/wav':'wav','audio/mpeg':'mp3'}[m[1]]
    data=base64.b64decode(m[2],validate=True)
    name='media/'+hashlib.sha256(data).hexdigest()[:20]+'.'+ext
    assert (here/name).read_bytes()==data
    media[name]=m[0]
    return name
game=re.sub(r'data:([\w+/]+);base64,([A-Za-z0-9+/=]+)',extract,game)
info=['# Skriptreihenfolge der Ausgangsdatei V0.008','',
      'Quellzeilen und SHA-256 beziehen sich auf die unveränderte index.html im Stamm. Block 3 migriert Speicherstände. Der letzte Block lädt in V0.103 das Spielbrett aus world.html. Der komprimierte Karteninhalt ist kein ausführbares Skript.','']
blocks=scripts(game)
assert len(blocks)==75 and 'bridge.js' in blocks[-1][1]
for i,(before,after) in enumerate(zip(original,blocks),1):
    if i not in (3,73):
        restored=re.sub(r'media/[a-f0-9]+\.\w+',lambda m:media[m[0]],after[2]).replace('rettigheim3d-v100-','rettigheim3d-v008-').replace('V0.103','V0.008')
        assert restored==before[2],i
    names=re.findall(r'\bfunction\s+(\w+)\s*\(|\b(\w+)\s*=\s*(?:async\s+)?(?:function\b|\([^)]{0,60}\)\s*=>)',after[2])
    info.extend([f"## {i} · Zeile {before.string.count(chr(10),0,before.start())+1}",'',hashlib.sha256(before[2].encode()).hexdigest(),'',', '.join(a or b for a,b in names) or '–',''])
(here/'skripte.md').write_text('\n'.join(info))
# Redirect every host storage call before the migration script can run.
assert game.count('localStorage') == game.count('localStorage.') == 34
game=game.replace('localStorage.', 'rtgStorage().')
game=replace_once(game,'</head>',"""<script>
const rtgTesting=['test','qa'].some(key=>new URLSearchParams(location.search).get(key)==='1');
const rtgStorage=(()=>{
 if(!rtgTesting)return ()=>window.localStorage;
 const values=new Map();
 const memory={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
 return ()=>memory;
})();
</script></head>""")
game=replace_once(game,'toggleGM=()=>{};', 'if(!rtgTesting)toggleGM=()=>{};')
game=replace_once(game,' selectField(id){',''' selectField(id){
  if(rtgTesting&&!byId('gm').hidden){
    byId('gmField').value=id;
    loadEvent();
    return {};
  }''')
game=replace_once(game,'</body>', '<script src="testing.js"></script></body>')
(here/'index.html').write_text(game)
print(len(original),'host scripts,',len(media),'media files')
hud=board[board.index('<header class="hud-top">'):board.index('<div id="loading"')].replace('V0.008','V0.103')
hud=hud.replace('id="fps"','id="mapFps"')
hud=hud[:hud.index('<p>V0.103 · Babylon')] + """<p>V0.103 · Kartenlabor 06a · 1.606 Gebäude · 157 Felder · 180 Verbindungen</p>
<p>LoD2 und DGM1 vom LGL. Fassaden, Vegetation und Ausstattung sind teilweise geschätzt. Die Spielorte entsprechen nicht unbedingt heutigen Adressen.</p>
<a target="_blank" rel="noopener" href="../spiel/README.md">Dokumentation und Quellen</a></aside>"""
css=board.split('<style>',1)[1].split('</style>')[0]
world=(root/'kartenlabor06a/index.html').read_text()
credits=world.split('<div id="attrib">')[1].split('</div>')[0].replace('Datenquelle: LGL, ','').replace('>www.lgl-bw.de<','>LGL<')
world=replace_once(world,'<head>','<head><base href="../kartenlabor06a/">')
world=re.sub('<title>.*?</title>','<title>Rettigheim 3D · V0.103 · Kartenlabor 06a</title>',world)
world=replace_once(world,'</head>',f'''<style>{css}</style><link rel="stylesheet" href="../spiel/world.css">
<script src="../spiel/board.js"></script><script src="../spiel/view.js"></script><script src="../spiel/hud.js"></script></head>''')
world=replace_once(world,'<div id="fatal"',f'<div id="mapHud">{hud}<div id="credits">{credits}</div></div><div id="fatal"')
world=replace_once(world,'function fatal(s){','function fatal(s){parent.worldFailure?.(s);')
world=replace_once(world,' const scale=low?2/3:1;', ' const scale=low?2/3:(window.mapScale||1);')
world=replace_once(world,'engine.runRenderLoop','let view;\nengine.runRenderLoop')
world=replace_once(world,' if(performance.now()>awakeUntil)', ' if(view?.covered)return;\n if(performance.now()>awakeUntil&&!view?.measuring)')
world=replace_once(world,' scene.render();',' view?.tick();\n scene.render();\n view?.draw();')
world=replace_once(world,' scene.executeWhenReady(wake);',''' const ctx={B,scene,camera,canvas,controls,sampleHeight,wake,engine,syncSize,roadHeight:(x,z)=>elevationAt(RELIEF_DATA.elevation,x,z,true)-140.31};
 const pieces=createView(ctx);
 view=window.__rettigheim=createBoard(ctx,pieces);
 parent.RTG3D?.ready();
 scene.executeWhenReady(wake);''')

# Keep 06a's atlas, camera, shaders, frustum filtering and renderer. Bind
# the clipped assets at build time instead of loading either old dataset.
lab=root/'kartenlabor06a'
grid=(lab/'grid.js').read_text()
grid=replace_once(grid,'for(let i=Math.min(a,c);','if(!b&&!d)continue;\n  for(let i=b&&d?Math.min(a,c):a+c;')
grid=replace_once(grid,'    const u=Math.max','    if(!b)return;\n    const u=Math.max')
land=(lab/'landscape.js').read_text()
land=replace_once(land,'    previous=null;', '''    groups.push(...buildPerimeter(B,scene,ground,add,metal));
    previous=null;''')
land=replace_once(land,'  const rows=new','  const metal=steelMaterial(B,scene,wake,grain);\n  const rows=new')
land=replace_once(land,'[surface,props]','[surface,props,metal]')
land=replace_once(land,'low?800:1400]', 'low?800:1400,Infinity,low?125:230,Infinity,low?310:550,low?100:180]')
materials=(lab/'materials.js').read_text()
environment=grid+'\n'+land+'\n'+materials
for name in ['roads.bin.gz','instances.bin','lighting.png','land.jpg','surfaces.bin']:
    environment=replace_once(environment,'"'+name+'"','"../spiel/zone/'+name+'"')
(here/'zone/environment.js').write_text('// Generated by tools/import_game.py from Kartenlabor 06a.\n'+environment)
world=replace_once(world,'fetch("rettigheim.bin")','fetch("../spiel/zone/rettigheim.bin")')
world=replace_once(world,'<script src="region.js"></script><script src="grid.js"></script><script src="landscape.js"></script><script src="materials.js"></script>',
    '<script src="../spiel/zone/region.js"></script><script src="../spiel/perimeter.js"></script><script src="../spiel/zone/environment.js"></script>')
world=world.replace('2,48 km²','1,28 km²').replace('Fassaden, Vegetation und Ausstattung sind teilweise geschätzt.', 'Mauer, Ruinen und Schutt sind fiktiv. Fassaden und Vegetation sind teilweise geschätzt.')
(here/'world.html').write_text(world)
