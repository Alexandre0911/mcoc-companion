"""Mede a memória da interface durante milhares de ações. Precisa de: pip install playwright e do Google Chrome."""
import threading,http.server,functools,pathlib
from playwright.sync_api import sync_playwright as P
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8125),functools.partial(H,directory=str(pathlib.Path(__file__).parent.parent/'web')));threading.Thread(target=s.serve_forever,daemon=True).start()
MOCK="window.__n=0;window.__TAURI__={core:{invoke:async(c,a)=>{window.__n++;window.__last=a.json}}};window.__QL_FILE__=JSON.parse(localStorage.getItem('f')||'null');"
RUN="""async n=>{const q=s=>document.querySelector(s),S=__t.S;for(let k=0;k<n;k++){for(const v of['missao','plantel','reliquias','dados'])q('#t-'+v).click();q('#t-plantel').click();q('#p-l .it').click();q('[data-star="3"]').click();q('[data-act=savec]').click();const ids=Object.keys(__t.MS),m=__t.MS[ids[k%ids.length]];S.ui.cat=m.cat;if(m.act)S.ui.act=m.act;S.ui.q=m.id;q('#t-missao').click();const r=q('[data-act=req]');r?.click();q('[data-act=reset]')?.click();if(k%50==0)await new Promise(r=>setTimeout(r,0))}q('#t-missao').click()}"""
with P() as p:
 b=p.chromium.launch(channel='chrome',args=['--no-sandbox']);c=b.new_context();c.add_init_script(MOCK);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:8125/');g.wait_for_timeout(500)
 g.click('[data-act=keep]')
 d=c.new_cdp_session(g);d.send('HeapProfiler.enable')
 def h():
  d.send('HeapProfiler.collectGarbage');g.wait_for_timeout(300);d.send('HeapProfiler.collectGarbage');m={x['name']:x['value'] for x in d.send('Performance.getMetrics')['metrics']};return round(m['JSHeapUsedSize']/1024),m['Nodes'],m['JSEventListeners']
 d.send('Performance.enable');g.evaluate(RUN,300);a=h();out=[a]
 for _ in range(4):g.evaluate(RUN,750);out.append(h())
 print('KB, nós, listeners:',out);g.wait_for_timeout(500);print('gravou',g.evaluate('__n>0&&JSON.parse(__last).ro.length'),g.inner_text('#sync'))
 print('ms por equipa com 600 versões:',g.evaluate("""()=>{const S=__t.S,o=S.ro,N=Object.keys(__t.CH);const pool=[];for(const n of N)for(const s of[6,7])pool.push({n,s,r:3,a:0,w:1,g:50});const t=performance.now();for(let i=0;i<20;i++)__t.bestTeam(pool,[{n:'Superior Kang',boss:1},{n:'Stryfe'},{n:'Punisher'},{n:'Rhino'},{n:'Thing'},{n:'Hela'},{n:'Nova'}],[],5);return [pool.length,(performance.now()-t)/20]}"""),er)
