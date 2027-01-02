"""View preference, queue takeover, multi-touch and narrow layouts."""
from compare import sync_playwright,BOOT,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(60000)
 p.goto(sys.argv[1]+'?qa=1')
 ev=p.evaluate
 ev(BOOT)
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim")
 f=p.frames[1]
 # Switch between the immediate first tabletop step and the queued second one.
 ev("""()=>{
    zombies=[];phase='move';remaining=4;render();
    const view=$('rtg3dFrame').contentWindow.__rettigheim;
    view.selectField(12);view.setMode('ego');
 }""")
 p.wait_for_function("!StreetWalk.locked()")
 assert ev("[players[0].pos,phase,remaining]")==[1053,'move',3]
 print('tabletop route stopped before 012, rest 3')
 ev("players[0].pos=14;render()")
 eye=f.evaluate("__rettigheim.inspect().eye")
 frame=p.locator('#rtg3dFrame').bounding_box()
 cdp=p.context.new_cdp_session(p)
 for kind,coords in [('Start',[(310,135),(400,140)]),('Move',[(210,100),(450,160)]),('End',[])]:
  cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(id=j+1,x=a+frame['x'],y=b+frame['y']) for j,(a,b) in enumerate(coords)]))
 assert f.evaluate('__rettigheim.inspect().eye')==eye
 for w,h in [(667,375),(390,844),(844,390)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.wait_for_timeout(650)
  p.screenshot(path='/tmp/ego-layout-%d.png'%w)
  assert f.evaluate("""()=>{
    const rects=['#streetRoads','#streetStatus','.cam-tools','#credits'].map(k=>document.querySelector(k).getBoundingClientRect());
    return rects.every((a,i)=>a.left>=0&&a.right<=innerWidth+.01&&a.bottom<=innerHeight+.01&&
      rects.every((b,j)=>i===j||a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right));
  }"""),w
  assert f.evaluate('__rettigheim.inspect().eye')==eye
  print(w,h,'no overlap, no drift')
 for mode in ('iso','top','ego','auto'):
  f.evaluate('mode=>__rettigheim.setMode(mode)',mode)
  assert f.evaluate("__rettigheim.streetActive")==(mode=='ego')
  assert ev("localStorage.getItem('rettigheim3d-v107a-view')===null")
  assert ev("[players[0].pos,phase,remaining]")==[14,'move',3]
 print('view preferences OK',errors)
 assert not errors
