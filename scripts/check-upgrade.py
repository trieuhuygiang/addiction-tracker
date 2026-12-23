"""Smoke-test two locally trusted ZIPs in a disposable directory with a fresh PGlite database.
Usage after npm ci: python3 scripts/check-upgrade.py PATH_TO_9_4_0_ZIP PATH_TO_10_PATCH_ZIP
The local port 3941 must be free.
"""
import os, sys,time,tempfile,zipfile,subprocess,shutil
import urllib.request as req, urllib.parse as parse,json,http.cookiejar
from pathlib import Path
from contextlib import contextmanager
base=Path(sys.argv[1])
patch=Path(sys.argv[2])
tmp=tempfile.TemporaryDirectory()
cwd=Path(tmp.name)
with zipfile.ZipFile(base) as z:z.extractall(cwd)
shutil.copytree(Path(__file__).resolve().parents[1]/'node_modules',cwd/'node_modules')
os.environ.update(PORT='3941',NODE_ENV='test',HOST='127.0.0.1',DATA_DIR=str(cwd/'data'),DB_NAME='',DB_HOST='',DATABASE_URL='')
url='http://127.0.0.1:3941'
@contextmanager
def run():
 proc=subprocess.Popen(['node','src/server.js'],cwd=cwd)
 try:
  for i in range(310):
   if proc.poll() is not None:raise RuntimeError('Server stopped')
   try:
    if req.urlopen(url+'/login',timeout=1).status==200:break
   except OSError:pass
   time.sleep(.25)
  else: raise RuntimeError('No server')
  yield
 finally:
  if proc.poll() is None:proc.terminate();proc.wait(timeout=15)
sess=req.build_opener(req.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def state():
 return json.load(sess.open(url+'/api/retreat'))
with run():
 r=sess.open(url+'/signup',parse.urlencode(dict(username='upgrade094',password='a',confirmPassword='a',remember='on')).encode())
 assert r.status==200 and r.url.endswith('/dashboard'),r.url
 old=state()
 changes=dict(havenName='Kim Vân Thử',guard=12,form=2,retinue=[[13,2],[14,2],[15,2]],ornaments=[[i%9,140+32*i,470,90,bool(i%2)] for i in range(24)],wish='My private wish',climate=11,hour=4,season=2)
 resp=sess.open(req.Request(url+'/api/retreat',data=json.dumps(dict(account=old['account'],rev=old['rev'],changes=changes)).encode(),headers={'Content-Type':'application/json'}))
 assert resp.status==200
 before=state()
 assert all(before['prefs'][k]==v for k,v in changes.items())
 print('v9.4.0 ready')
for i in (1,2):
 with zipfile.ZipFile(patch) as z:z.extractall(cwd)
 with run():
  page=sess.open(url+'/tong-mon')
  assert 'valley.js?v=10.1.0' in page.read().decode(), page.url
  after=state()
  for key in ('account','rev','prefs','shared'):assert after[key]==before[key],key
  print('v10.1.0 overlay',i,'OK session + account + prefs + rev + shared')
