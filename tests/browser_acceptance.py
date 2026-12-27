from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root/'public')))
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1366,900),(390,844)]:
  page=browser.new_page(viewport={'width':w,'height':h},accept_downloads=True);errs=[];external=[]
  page.on('pageerror',lambda r:errs.append(str(r)))
  page.on('request',lambda r:external.append(r.url) if not r.url.startswith(url) else None)
  page.goto(url);page.locator('#sample').click();page.locator('#results').wait_for(state='visible')
  assert page.locator('#verdict').inner_text()=='NEEDS REVIEW'
  page.locator('#p-trade').select_option('missing')
  assert page.locator('#verdict').inner_text()=='BLOCKER IDENTIFIED'
  page.locator('#p-vat').select_option('missing')
  assert page.locator('#missingCount').inner_text()=='1'
  assert page.locator('#matches').inner_text().find('line 2')!=-1
  with page.expect_download() as event:page.locator('#download').click()
  assert event.value.suggested_filename=='TenderLens-Review.txt'
  downloaded=Path(event.value.path()).read_text()
  assert 'BLOCKER IDENTIFIED' in downloaded and 'Illustrative' in downloaded
  page.locator('#save').click();page.reload();page.locator('#restore').click()
  assert page.locator('#verdict').inner_text()=='BLOCKER IDENTIFIED'
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  assert not errs,errs
  assert not external,external
  page.screenshot(path='/tmp/tenderlens-%s.png'%w,full_page=True)
  page.locator('#clear').click();assert page.locator('#results').is_hidden()
  assert page.evaluate("localStorage.getItem('oms-tenderlens-review-v1')") is None
  print(w,h,'PASS: analysis / blockers / conditional requirement / report download / storage / clear / no external requests / no errors / no overflow')
  page.close()
 browser.close()
server.shutdown()
