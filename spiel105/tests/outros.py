"""Test all four original preview entry points, not the route requirements."""
from compare import sync_playwright,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 for i in range(4):
  p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(sys.argv[1]+'?test=1')
  p.locator('#testConfig1016 button').filter(has_text='Spielenden').click()
  p.locator('#endingTest1056 button').nth(i).click()
  p.wait_for_function("document.querySelector('.ending1065 img')?.naturalWidth>0",timeout=6000)
  print(i+1,p.locator('.ending1065').get_attribute('data-music1057'),p.locator('.endingPosition1065').inner_text())
  p.locator('.ending1065 [data-next]').click()
  p.locator('.ending1065 [data-skip]').click()
  print('errors',errors)
  assert not errors
  p.close()
