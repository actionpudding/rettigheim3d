"""Test the real menu and test sessions in Chromium with a saved game."""
from compare import sync_playwright,sys,BOOT
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:(print(e.stack[:300]),errors.append(str(e))))
 p.set_default_timeout(8000)
 ev=p.evaluate
 click=lambda sel:p.locator(sel).click()
 url=sys.argv[1]
 p.goto(url)
 ev(BOOT)
 ev("players[0].name='Mira';persist()")
 saved=ev('JSON.stringify(localStorage)')
 p.goto(url)
 click('#testEntry')
 for mode in ('none','single','double'):
  print(mode)
  p.locator('#tfight').select_option(mode)
  p.locator('#tinf').fill('26')
  p.locator('#tstart').select_option('32')
  p.locator('#tnpc').check()
  click('#tgo')
  ev("$('a0_0').value=1;$('a0_1').value=3")
  click('#setup [onclick="start()"]')
  print(ev('[phase,players.length,players[0]?.inf,players[0]?.inv.length,clockLabel1065a()]'))
  p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim",timeout=35000)
  assert ev('players[0].inf===26&&players[0].inv.length===30')
  assert ev('players[0].a[0]===1&&players[0].a[1]===3')
  if mode=='none':
   for _ in range(10):
    if not p.locator('#sms925[open]').count():break
    click('#sms925 button')
    p.wait_for_timeout(300)
   p.screenshot(path='/tmp/launch102.png')
   click('#labLaunch')
   print(p.locator('#lab102').inner_text()[:250])
   assert ev("$('rtg3dFrame').contentWindow.__rettigheim.inspect().npcs.length>0")
   p.locator('#lab102 button').filter(has_text='Spielleiter').click()
   ev("RTG3D.selectField(12)")
   assert ev("+$('gmField').value===12&&players[0].pos===0")
   ev('toggleGM()')
   click('#labLaunch')
   p.locator('#lab102 button').filter(has_text='Ego').click()
   assert ev("$('rtg3dFrame').contentWindow.__rettigheim.inspect().streetActive")
   click('#labLaunch')
   assert '1,70 m' in p.locator('#lab102 output').inner_text()
   p.locator('#lab102 button').filter(has_text='ISO').click()
   p.wait_for_function("$('rtg3dFrame').contentWindow.__rettigheim.inspect().pose.beta>.5")
   ev('RTG3D.selectField(12)')
   print(ev('[phase,players[0].pos]'))
   assert ev('players[0].pos===12')
  else:
   assert ev("phase==='fight'")
   if mode=='double':assert ev('distances(players[0].pos)[players[1].pos]===3')
  ev('persist()')
  assert ev('JSON.stringify(localStorage)')==saved
  p.reload()
 p.goto(url)
 click('#resume92')
 assert ev("players[0].name==='Mira'")
 assert not errors
 print('saved game intact')
