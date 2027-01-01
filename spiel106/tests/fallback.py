"""Simulate lack of WebGL. Check portrait controls and a move on the SVG fallback."""
from compare import sync_playwright,sys,BOOT
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--disable-webgl'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(sys.argv[1])
 p.evaluate(BOOT)
 p.wait_for_function("document.body.classList.contains('flatBoard')",timeout=10000)
 p.wait_for_timeout(500)
 assert p.locator('#board').is_visible()
 print(p.evaluate("""() => [...$('mobileButtons96').children].filter(n=>n.offsetWidth).map(n=>[n.id,n.getBoundingClientRect().right])"""))
 p.screenshot(path='/tmp/flat100.png')
 assert p.evaluate("$('mobileDock96').offsetHeight<68")
 p.evaluate("zombies=[];remaining=5;phase='move';render()")
 p.locator('#f12').tap(timeout=5000)
 p.wait_for_function("players[current].pos===12",timeout=10000)
 print('SVG move OK',errors)
 assert not errors
