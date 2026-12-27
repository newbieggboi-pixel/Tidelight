"""Run a local Playwright suite without contacting any external host."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import Browser, BrowserType
import os, runpy, sys

launch_browser = BrowserType.launch
new_context = Browser.new_context
def launch(self, **kwargs):
    if os.getenv('BROWSER_PATH'):
        kwargs['executable_path'] = os.environ['BROWSER_PATH']
    kwargs['args'] = ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
                      '--no-proxy-server', '--disable-background-networking', '--disable-dev-shm-usage']
    return launch_browser(self, **kwargs)
def context(self, **kwargs):
    kwargs['service_workers'] = 'block'
    ctx = new_context(self, **kwargs)
    def route(req):
        u = urlsplit(req.request.url)
        if u.scheme=='http' and u.hostname=='127.0.0.1' and u.port==8123:
            return req.continue_()
        return req.abort()
    ctx.route('**/*', route)
    if Path(sys.argv[0]).name not in ('fair.py','winter_test.py'):
        # Legacy flows dismiss the optional daily prompt. fair.py exercises it separately.
        ctx.add_init_script("""new MutationObserver(()=>{
          if(document.querySelector('#modal [data-f=daily]'))
            document.querySelector('#modal [data-a=close]')?.click();
        }).observe(document,{subtree:true,childList:true})""")
    return ctx
BrowserType.launch = launch
Browser.new_context = context
if __name__=='__main__':
    path=Path(__file__).resolve().parent
    if sys.argv[1] not in ('mobile.py','security.py','smoke.py','hunt.py','legends.py','fair.py','winter_test.py'):
        raise SystemExit('local suites only')
    sys.argv=sys.argv[1:]
    runpy.run_path(str(path/sys.argv[0]),run_name='__main__')

