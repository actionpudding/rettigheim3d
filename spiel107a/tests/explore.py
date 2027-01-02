"""Private maps, real step commits, save/reload and two isolated profiles."""
from compare import sync_playwright,sys,BOOT
from urllib.parse import urljoin
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:(print(str(e)[:250]),errors.append(str(e))))
 ev=p.evaluate
 p.set_default_timeout(50000)
 url=sys.argv[1]
 p.goto(url)
 ev(BOOT)
 ev("""()=>{if(players.length===1)players.push(structuredClone(players[0]));
 players[0].name='Mira';players[1].name='Ada';current=0;zombies=[];phase='move';remaining=4;render()}""")
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim?.inspect().details")
 f=p.frames[1]
 known=lambda:ev("players.slice(0,2).map(p=>p.visited107)")
 print('start',known())
 assert known()==[[0],[0]]
 assert f.evaluate('__rettigheim.streetActive')
 assert f.locator('#clay').is_hidden() and f.locator('#focusBtn').is_hidden()
 ev('move(1053)')
 assert ev('players[0].pos===0')
 f.locator('[data-field="1053"]').tap()
 p.wait_for_function("!StreetWalk.locked()")
 print('landed',known())
 assert known()==[[0,1053],[0]]
 p.locator('#switch3d').tap()
 p.wait_for_timeout(700)
 assert ev("document.querySelector('#survey107 strong').textContent.includes('Mira')")
 p.screenshot(path='/tmp/private107.png')
 def digest():
  return ev("""()=>{const c=document.querySelector('#survey107 canvas'),pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  let lit=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i])lit++;
  return lit}""")
 assert p.locator('#survey107 .north svg').bounding_box()['width']<=22
 before=digest()
 assert 0<before<844*390*.65,before
 p.touchscreen.tap(399,183)
 p.mouse.move(380,192);p.mouse.down();p.mouse.move(485,250,steps=6);p.mouse.up()
 p.locator('#in107').tap()
 p.wait_for_timeout(350)
 assert digest()!=before
 p.locator('#center107').tap()
 p.wait_for_timeout(300)
 initial=digest()
 cdp=p.context.new_cdp_session(p)
 for kind,coords in [('Start',[(360,195),(480,195)]),('Move',[(300,195),(540,195)]),('End',[])]:
  cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(id=j+1,x=x,y=y) for j,(x,y) in enumerate(coords)]))
 p.wait_for_timeout(300)
 assert digest()>initial,(digest(),initial)
 p.set_viewport_size(dict(width=390,height=844))
 p.wait_for_timeout(400)
 assert p.locator('#back107').bounding_box()['x']<300
 match="()=>{const c=document.querySelector('#survey107 canvas');return Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<.002}"
 p.wait_for_function(match)
 print('portrait',ev("let c107=document.querySelector('#survey107 canvas');[c107.width,c107.height,c107.clientWidth,c107.clientHeight]"))
 p.screenshot(path='/tmp/private-portrait107.png')
 p.set_viewport_size(dict(width=844,height=390))
 p.wait_for_timeout(400)
 p.wait_for_function(match)
 ev("RTG3D.selectField(789)")
 assert ev("[players[0].pos,remaining]")==[1053,3] and known()==[[0,1053],[0]]
 ev("current=1;phase='move';remaining=5;render()")
 p.wait_for_timeout(350)
 assert ev("document.querySelector('#survey107 strong').textContent.includes('Ada')&&$('known107').textContent.startsWith('1 ')")
 p.locator('#back107').tap()
 p.wait_for_timeout(350)
 f.locator('[data-field="1055"]').tap()
 p.wait_for_function("!StreetWalk.locked()")
 assert known()==[[0,1053],[0,1055]],known()
 assert ev("[players[1].pos,remaining]")==[1055,4]
 print('independent',known())
 ev("persist()")
 save="localStorage.getItem('rettigheim3d-v107a-rettigheim-game-v1029')"
 saved=ev(save)
 p.reload()
 p.locator('#resume92').tap()
 assert known()==[[0,1053],[0,1055]]
 assert ev('[current,remaining]')==[1,4]
 p.locator('#switch3d').tap()
 assert p.locator('#known107').inner_text().startswith('2 ')
 print('reload OK')
 saved=ev(save)
 p.goto(url+'?test=1')
 p.locator('#tgo').click()
 p.locator('#setup [onclick="start()"]').click()
 ev("move(1053);persist()")
 assert ev("[players[0].pos,players[0].visited107]")==[1053,[0,1053]]
 assert ev(save)==saved
 print('isolated test OK')
 assert not errors,errors[:4]
