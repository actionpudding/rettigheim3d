"""Verify HUD layout and the actual running scene, including low power mode."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=844,height=390),is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto('http://127.0.0.1:8071/kartenlabor06/')
    page.wait_for_function("document.querySelector('#bCount').textContent==='2899'")
    page.evaluate("""() => {
      window.s=BABYLON.EngineStore.LastCreatedScene;
      window.c=s.activeCamera;
      window.click=id=>document.getElementById(id).click();
      window.go=(x,z,r)=>{c.target.set(x,5,z);c.radius=r;c.beta=1.04;
          window.dispatchEvent(new Event('focus'))};
      go(100,115,98);
    }""")
    page.wait_for_timeout(1600)
    page.screenshot(path='/tmp/06homes.png')
    for w,h in [(844,390),(390,844),(375,667),(320,568),(568,320),(667,375),(932,430)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(120)
        result=page.evaluate("""() => {
          const box=e=>e.getBoundingClientRect();
          const fits=r=>r.left>=0 && r.right<=innerWidth+.01 && r.bottom<=innerHeight+.01 && r.top>=0;
          const toolbar=document.querySelector('.controls'), credits=document.querySelector('#attrib');
          const check=()=> fits(box(toolbar)) && fits(box(credits)) &&
            box(toolbar).bottom<box(credits).top &&
            [...toolbar.children].every(b=>fits(box(b)) && box(b).height>=44 &&
               b.scrollWidth<=b.clientWidth+1);
          const day=check();
          click('clock');
          const night=check();
          click('details');
          const info=box(document.querySelector('#info'));
          const open=check() && info.bottom<box(toolbar).top && fits(info);
          click('details');
          click('clock');
          return [day,night,open];
        }""")
        print(w,h,result)
        assert all(result)
        if w==390:
            page.screenshot(path='/tmp/06portrait.png')
    page.evaluate("click('low'); click('clock'); click('relief'); go(100,115,70)")
    page.wait_for_timeout(1500)
    assert page.evaluate("""() => s.getMeshByName('wall').getTotalIndices()===144903 &&
        s.getMeshByName('Laterne').thinInstanceCount>0 &&
        s.getMeshByName('Gelände und Wege').material.getEffect().isReady()""")
    page.screenshot(path='/tmp/06low.png')
    print('errors',errors)
    assert not errors
    browser.close()
