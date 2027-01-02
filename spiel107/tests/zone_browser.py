"""Look at the game map from known test poses, using the shipped controls."""
from compare import sync_playwright,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 def error(e):
  errors.append(str(e)[:250])
  print('ERROR',errors[-1])
 p.on('pageerror',error)
 p.on('console',lambda msg:error(msg.text) if msg.type=='error' else None)
 p.on('response',lambda r:error(r.url) if r.status>=400 else None)
 p.goto(sys.argv[1]+'?test=1')
 p.locator('#tgo').click()
 p.locator('#setup [onclick="start()"]').click()
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim",timeout=60000)
 f=p.frames[1]
 print(f.evaluate("""()=>{
  const info=__rettigheim.inspect();
  return [info.version,info.buildings,info.roads,REGION.panels.length,REGION.props.length]
 }"""))
 labels={'overview':'Draufsicht','wall':'Stahlmauer','gate':'Durchlass','west':'Trümmer West','ruins':'Trümmer Süd'}
 for mode in [*labels,'night','low','far']:
  if mode in labels:
   p.locator('#labLaunch').click()
   p.locator('#lab102 button').filter(has_text=labels[mode]).click()
  elif mode=='night':
   f.evaluate("document.getElementById('clock').click()")
  elif mode=='low':
   f.evaluate("document.querySelector('[data-quality=low]').click()")
  else:
   f.evaluate('__rettigheim.overview()')
  p.wait_for_timeout(1450)
  counts=f.evaluate("""()=>['Stahlwand','Stahlpfosten und Draht','Ruinen','Schutthaufen','Bruchstücke'].map(n=>{
    const mesh=__rettigheim.scene.getMeshByName(n);
    return mesh.isEnabled()?mesh.thinInstanceCount:0;
  })""")
  print(mode,counts,f.evaluate('__rettigheim.inspect().pose'))
  p.screenshot(path='/tmp/zone103-'+mode+'.png')
  if mode=='wall':assert counts[0] and counts[1]
  if mode in ['ruins','west']:assert all(counts[2:])
  if mode=='far':assert not any([counts[1],*counts[3:]])
  assert p.evaluate("players[0].pos===0")
 assert not errors
