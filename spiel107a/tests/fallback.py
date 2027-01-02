"""Simulate lack of WebGL. Regular play must not silently expose the test board."""
from compare import sync_playwright,sys,BOOT
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--disable-webgl'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(sys.argv[1])
 p.evaluate(BOOT)
 p.wait_for_selector('#rtg3dLoading button',timeout=20000)
 assert not p.locator('#board').is_visible()
 p.evaluate("zombies=[];remaining=5;phase='move';render();move(1053);RTG3D.selectField(1053)")
 assert p.evaluate("[players[0].pos,remaining]")==[0,5]
 p.locator('#switch3d').tap()
 assert p.locator('#survey107').is_visible()
 p.locator('#back107').tap()
 assert not errors,errors[:4]
 print('no 2D movement on WebGL failure')
