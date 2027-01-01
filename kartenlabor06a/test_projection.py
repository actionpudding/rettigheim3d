"""Measure screen motion, including a layout change without a window resize."""
import sys
from playwright.sync_api import sync_playwright

version = sys.argv[1] if len(sys.argv)>1 else 'kartenlabor06a'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=844,height=390), device_scale_factor=3,
                            has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:8071/{version}/')
    page.wait_for_function("document.querySelector('#bCount').textContent==='1956'")
    page.evaluate("window.initialY=BABYLON.EngineStore.LastCreatedScene.activeCamera.target.y")
    for width,height in [(844,390),(390,844),(844,390),(740,360)]:
        if width==740:
            page.evaluate("document.body.style.cssText='width:740px;height:360px'")
        else:
            page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_timeout(600)
        result=page.evaluate("""() => {
          const B=BABYLON, scene=B.EngineStore.LastCreatedScene, c=scene.activeCamera;
          const el=document.querySelector('canvas'), r=el.getBoundingClientRect();
          const viewport=new B.Viewport(0,0,r.width,r.height);
          const matrix=()=>c.getViewMatrix(true).multiply(c.getProjectionMatrix(true));
          const m=c.getProjectionMatrix(true).m;
          const aspectError=Math.abs(m[0]*r.width/(m[5]*r.height)-1);
          const capture=el.setPointerCapture;
          el.setPointerCapture=()=>{}; // Synthetic pointers have no native capture.
          const send=(type,x,y)=>el.dispatchEvent(new PointerEvent(type,{
            pointerId:12,pointerType:'touch',clientX:x,clientY:y,bubbles:true}));
          const tests=[];
          for(const [alpha,beta,radius] of [[-Math.PI/4,.94,732],[0,.035,120],
                [1.8,.7,1500],[-2.2,1.12,80]]){
            const differences=[];
            for(const [dx,dy] of [[32,0],[-32,0],[0,32],[0,-32]]){
              c.target.set(-44,window.initialY,-259);
              c.alpha=alpha;c.beta=beta;c.radius=radius;
              matrix();
              const x=r.width/2+20,y=r.height/2-24;
              const ray=scene.createPickingRay(x,y,B.Matrix.Identity(),c);
              const t=(c.target.y-ray.origin.y)/ray.direction.y;
              const point=ray.origin.add(ray.direction.scale(t));
              send('pointerdown',x,y);
              send('pointermove',x+dx/2,y+dy/2);
              send('pointermove',x+dx,y+dy);
              send('pointerup',x+dx,y+dy);
              const q=B.Vector3.Project(point,B.Matrix.Identity(),matrix(),viewport);
              differences.push(+Math.hypot(q.x-x-dx,q.y-y-dy).toFixed(3));
            }
            tests.push(differences);
          }
          el.setPointerCapture=capture;
          return {size:[r.width,r.height,el.width,el.height],aspectError,tests};
        }""")
        print(result)
        if version=='kartenlabor06a':
            assert result['size']==[width,height,width,height]
            assert result['aspectError']<.0001
            assert max(map(max,result['tests']))<.2
    if version=='kartenlabor06a':
        page.evaluate("document.body.style.cssText='';document.getElementById('low').click()")
        for w,h in [(390,844),(844,390)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(600)
            size,error=page.evaluate("""() => {
              const c=BABYLON.EngineStore.LastCreatedScene.activeCamera;
              const el=document.querySelector('canvas'), m=c.getProjectionMatrix().m;
              return [[el.width,el.height],Math.abs(m[0]*el.clientWidth/(m[5]*el.clientHeight)-1)];
            }""")
            print('low',size,error)
            assert size==[round(w*2/3),round(h*2/3)] and error<.002
    assert not errors, errors
    browser.close()
