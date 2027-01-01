"""Run with Playwright, Chromium and the repository served on port 8071."""
import statistics
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',
        args=['--enable-unsafe-swiftshader'])
    for version in ('05','04a'):
        page=browser.new_page(viewport=dict(width=844,height=390),device_scale_factor=1,
                              has_touch=True,is_mobile=True)
        page.on('console',lambda msg: print(msg.text[:600]) if msg.type=='error' else None)
        page.on('pageerror',lambda e: print(e))
        page.goto('http://127.0.0.1:8071/kartenlabor'+version+'/')
        page.wait_for_function("document.querySelector('#bCount').textContent==='2899'")
        page.evaluate("""() => {
          window.s=BABYLON.EngineStore.LastCreatedScene;
          window.c=s.activeCamera;
          window.engine=s.getEngine();
          engine.stopRenderLoop();
          window.stats=new BABYLON.SceneInstrumentation(s);
          stats.captureFrameTime=true;
          s.render();
        }""")
        page.wait_for_function('s.isReady()')
        print(version,page.evaluate('engine._gl.getParameter(engine._gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)'))
        for view in ['village','church','night']:
            if view=='church':
                page.evaluate("""() => {
                    c.target.set(-36,3,-51);c.alpha=-.85;c.beta=1.09;c.radius=80;
                }""")
            if view=='night':
                page.evaluate("""() => {
                    document.querySelector('#clock').click();
                }""")
            sample=page.evaluate("""async () => {
                const times=[];
                for(let i=0;i<9;i++){
                    await new Promise(requestAnimationFrame);
                    const start=performance.now();
                    s.render();
                    await engine.readPixels(0,0,1,1);
                    if(i>1)times.push(performance.now()-start);
                }
                const buildings=['wall','roof'].map(k=>s.getMeshByName(k));
                return [times,stats.drawCallsCounter.current,s.getActiveIndices(),
                    buildings.map(m=>m.getTotalIndices()/3),
                    buildings.map(m=>m.material.isReady(m))];
            }""")
            print(view,round(statistics.median(sample[0]),1),sample[1:])
            assert sample[3]==[48301,19300] and all(sample[4])
            page.screenshot(path='/tmp/'+version+view+'.png')
        page.close()
    browser.close()
