"""Measure the map backing store and UI on orientation changes without WebGL."""
from compare import sync_playwright,sys,BOOT
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,device_scale_factor=3)
 p.route("**/world.html",lambda r:r.fulfill(body='<body></body>',content_type='text/html'))
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(sys.argv[1])
 ev=p.evaluate
 ev(BOOT)
 ev("""()=>{Object.assign(players[0],{name:"Mira",pos:1053,visited107:[0,1053]});render();FieldMap.open()}""")
 p.wait_for_timeout(500)
 for w,h in [(844,390),(390,844),(667,375),(844,390)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.wait_for_timeout(450)
  print('dimensions',ev("()=>{const c=document.querySelector('#survey107 canvas');return [innerWidth,innerHeight,c.clientWidth,c.clientHeight,c.width,c.height]}"))
  p.wait_for_function("""()=>{const c=document.querySelector('#survey107 canvas');
    return c.width===c.clientWidth*2&&c.height===c.clientHeight*2&&Math.abs(c.clientWidth-innerWidth)<6&&Math.abs(c.clientHeight-innerHeight)<6}""")
  print(w,h,ev("""()=>{const c=document.querySelector('#survey107 canvas');return [c.width,c.height]}"""))
  assert ev("""()=>{const boxes=[...document.querySelectorAll('#survey107 header,#survey107 #back107,#survey107 footer,#survey107 nav')].map(e=>e.getBoundingClientRect());
   return boxes.every((a,i)=>a.left>=0&&a.right<=innerWidth+.01&&a.bottom<=innerHeight+.01&&
      boxes.every((b,j)=>i===j||a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right))}""")
  p.screenshot(path='/tmp/card107-%d.png'%w)
 p.locator('#back107').tap()
 p.wait_for_timeout(300)
 assert p.locator('#switch3d svg').bounding_box()['width']<=36
 p.screenshot(path='/tmp/dock107.png')
 assert ev("players[0].pos===1053&&players[0].visited107.length===2")
 assert not errors,errors[:4]
