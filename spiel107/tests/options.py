"""Both menus, actual canvas text, SVG visibility, persistence and building card."""
from compare import sync_playwright,sys,BOOT
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: (print(e.stack[:240]),errors.append(str(e))))
 p.set_default_timeout(30000)
 p.add_init_script("""{
  window.drawn=[];
  const clear=CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==="overlay")drawn.length=0;return clear.apply(this,args)};
  const base=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(t,...args){
    if(this.canvas.id==='overlay')drawn.push(t);
    return base.call(this,t,...args);
  };
 }""")
 ev=p.evaluate
 p.goto(sys.argv[1]+'?qa=1')
 ev(BOOT)
 ev("players[0].pos=12;zombies=[];render();persist()")
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim",timeout=60000)
 f=p.frames[1]
 p.wait_for_timeout(1200)
 print('3D labels',f.evaluate('drawn.slice(-14)'))
 def tap(sel):p.locator(sel).tap()
 def check(numbers,names):
  p.wait_for_timeout(1000)
  f.wait_for_function("([a,b])=>drawn.includes('012')===a&&drawn.includes('Wohnhaus')===b",arg=[numbers,names],timeout=30000)
  drawn=f.evaluate('drawn.slice()')
  print(numbers,names,drawn[:12])
  assert ('012' in drawn)==numbers and ('Wohnhaus' in drawn)==names
  assert f.locator('#labelsToggle').is_checked()==numbers and f.locator('#namesToggle').is_checked()==names
 def option(sel):
  tap('#gear992')
  tap(sel)
  tap('#settings947kDialog [data-a=close]')
 check(True,True)
 option('#showNumbers104')
 check(False,True)
 option('#showNames104')
 check(False,False)
 f.locator('#settingsBtn').tap()
 f.locator('#labelsToggle').tap()
 f.locator('#closeSettings').tap()
 check(True,False)
 ev('ViewChoice.reference()')
 p.wait_for_function("document.body.classList.contains('flatBoard')")
 print(ev("[MapOptions.get(),$('f12').outerHTML.slice(0,480)]"))
 assert p.locator('#f12 .fieldNumber104').is_visible()
 assert not p.locator('#buildingNames104 [data-field="12"]').is_visible()
 assert p.locator('#f12 .symbol948c').is_visible()
 option('#showNames104')
 option('#showNumbers104')
 assert p.locator('#buildingNames104 [data-field="12"]').is_visible()
 assert not p.locator('#f12 .fieldNumber104').is_visible()
 assert p.locator('#f12 .symbol948c').is_visible()
 p.screenshot(path='/tmp/options-flat104.png')
 assert ev('MapOptions.get()')==dict(numbers=False,names=True)
 assert ev("document.body.classList.contains('flatBoard')")
 ev('ViewChoice.reference()')
 p.wait_for_timeout(1400)
 p.wait_for_timeout(2400)
 check(False,True)
 option('#showNames104')
 tap('#more')
 assert p.locator('#sceneTitle').inner_text()=='Wohnhaus'
 assert p.locator('#sceneText').inner_text().strip()
 assert not errors
 print('all settings OK')
