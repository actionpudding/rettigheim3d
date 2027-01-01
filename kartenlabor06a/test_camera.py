"""Run with Playwright, Chromium and the repository served on port 8071."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=844, height=390),
                            has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8071/kartenlabor06a/')
    page.wait_for_function("document.querySelector('#bCount').textContent==='1956'")
    page.wait_for_timeout(1600)
    session = page.context.new_cdp_session(page)

    def state():
        return page.evaluate("""() => {
          const c=BABYLON.EngineStore.LastCreatedScene.activeCamera;
          return [c.target.x,c.target.z,c.alpha,c.beta,c.radius];
        }""")

    def touch(kind, *points):
        session.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=[
            dict(id=i+1,x=x,y=y) for i,(x,y) in enumerate(points)]))

    def drag(start, end):
        touch('Start', *start)
        touch('Move', *end)
        touch('End')
        print(state())
        return state()

    initial = state()
    print('start', initial)
    pan = drag([(400,190)], [(460,190)])
    assert pan[0] < initial[0]-10 and pan[1] < initial[1]-10 and pan[2:] == initial[2:]
    pinch = drag([(360,190),(480,190)], [(320,190),(520,190)])
    assert pinch[4] < pan[4]*.8 and pinch[2:4] == pan[2:4]
    tilt = drag([(360,190),(480,190)], [(360,214),(480,214)])
    assert tilt[3] < pinch[3] and tilt[2] == pinch[2] and tilt[4] == pinch[4]
    turn = drag([(360,190),(480,190)], [(364,170),(476,210)])
    assert turn[2] > tilt[2] and turn[3] == tilt[3]
    page.wait_for_timeout(450)
    assert state() == turn
    page.locator('#reset').tap()
    page.wait_for_timeout(800)
    assert all(abs(a-b)<.001 for a,b in zip(initial,state()))
    # Use explicit event timestamps to model two taps 150 ms apart.
    import time
    start = time.time()
    for i in range(4):
        session.send("Input.dispatchTouchEvent",dict(
            type="touchEnd" if i%2 else "touchStart", timestamp=start+i*.075,
            touchPoints=[] if i%2 else [dict(id=1,x=490,y=195)]))
    page.wait_for_timeout(900)
    print('tap',state())
    assert state()[0]>initial[0] and abs(state()[4]-initial[4]/2)<.01
    for w,h in [(667,375),(844,390),(932,430)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.evaluate("""() => [...document.querySelectorAll('.controls button')]
            .every(b=>{const r=b.getBoundingClientRect();return r.left>=0 &&
             r.right<=innerWidth && r.height>=44 && r.bottom<=innerHeight})""")
    assert not errors, errors
    print('OK')
    browser.close()
