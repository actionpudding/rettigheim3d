"""Check V0.008 identity, save isolation and the board protocol in a disposable profile."""
from compare import sync_playwright,sys,BOOT
from urllib.parse import urljoin

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(urljoin(sys.argv[1],'../'))
 assert 'V0.008' in p.title()
 p.evaluate(BOOT)
 old=p.evaluate("""() => {
   players[0].name='Mira'; players[0].pos=12; persist();
   return localStorage.getItem('rettigheim3d-v008-rettigheim-game-v1029')
 }""")
 assert old
 p.goto(sys.argv[1])
 assert 'V0.107a' in p.title()
 p.locator('#resume92').tap()
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim",timeout=45000)
 print('loaded',p.evaluate("[players[0].name,players[0].pos]"))
 assert p.evaluate("players[0].name==='Mira'&&players[0].pos===12")
 frame=p.frame_locator('#rtg3dFrame')
 info=p.evaluate("$('rtg3dFrame').contentWindow.__rettigheim.inspect()")
 assert info['buildings']==1606 and info['roads']==164 and info['playerField']==12,info
 assert p.evaluate("typeof RTGItemArt.graphic==='function'&&typeof rtgDiceDraw==='function'")
 frame.locator('#settingsBtn').tap()
 frame.locator('[data-quality=low]').tap()
 def width():
  return p.evaluate("$('rtg3dFrame').contentWindow.__rettigheim.inspect().renderWidth")
 low=width()
 frame.locator('[data-quality=standard]').tap()
 assert width()>low
 frame.locator('[data-quality=low]').tap()
 assert width()==low
 p.screenshot(path='/tmp/options100.png')
 frame.locator('#closeSettings').tap()
 p.evaluate("players[0].pos=0;render();persist()")
 assert p.evaluate("localStorage.getItem('rettigheim3d-v008-rettigheim-game-v1029')")==old
 assert p.evaluate("JSON.parse(localStorage.getItem('rettigheim3d-v107a-rettigheim-game-v1029')).players[0].pos===0")
 print('save isolation and map data OK',errors)
 assert not errors
