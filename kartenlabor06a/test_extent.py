from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto('http://127.0.0.1:8071/kartenlabor06a/')
    page.wait_for_function("document.querySelector('#bCount').textContent==='1956'")
    page.evaluate("""() => {
        window.s=BABYLON.EngineStore.LastCreatedScene;
        window.c=s.activeCamera;
        window.click=id=>document.getElementById(id).click();
        window.state=()=>[c.target.x,c.target.z,c.radius,c.lowerRadiusLimit,c.upperRadiusLimit];
    }""")
    for w,h in [(390,844),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(600)
        page.evaluate("click('top')")
        page.wait_for_timeout(1500)
        print(page.evaluate("state()"))
        assert page.evaluate('state().slice(0,2)')==[-44,-259]
        page.screenshot(path=f'/tmp/06a-{w}.png')
    page.evaluate("click('reset')")
    page.wait_for_timeout(1200)
    page.screenshot(path='/tmp/06a-3d.png')
    for key in ['clock','relief']:
        page.evaluate(f"click('{key}')")
        page.wait_for_timeout(1100)
        assert page.evaluate("""() => s.meshes.every(m=>m.getVerticesData('position').every(Number.isFinite))
           && s.getMeshByName('wall').getTotalIndices()===33212*3 &&
              s.getMeshByName('roof').getTotalIndices()===13349*3""")
    assert not errors,errors
    print('OK')
    browser.close()
