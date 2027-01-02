'use strict';
{
const $=i=>document.getElementById(i),E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Textos: a frase em português é a chave, e as traduções estão em linguas.js. {0}, {1}… são os valores.
let LG='pt-PT';const LX=Object.keys(LINGUAS).filter(l=>l!='pt-PT'),tr=k=>TXT[k]?.[LX.indexOf(LG)]||k;
const T=(s,...v)=>tr(s.reduce((x,y,i)=>x+'{'+(i-1)+'}'+y)).replace(/\{(\d)\}/g,(_,i)=>v[i]??'');
const CN={M:'Mutant',S:'Skill',E:'Science',Y:'Mystic',C:'Cosmic',T:'Tech',X:'Superior','?':'Classe desconhecida'},BEATS={M:'S',S:'E',E:'Y',Y:'C',C:'T',T:'M'};
const MAXR={1:2,2:3,3:4,4:5,5:5,6:5,7:6},MAXA={1:0,2:0,3:0,4:1,5:1,6:1,7:6},maxS=s=>s>4?200:99,
// O Summoned Symbiote só existe a 1★, mas tem 5 ranks e a força de um 5★
SIMB='Summoned Symbiote',maxR=(s,n)=>n==SIMB&&s==1?5:MAXR[s];
const IMN={b:'sangramento',p:'veneno',i:'incinerar',s:'choque',c:'coldsnap',t:'atordoamento',n:'nullify',h:'bloqueio de cura',a:'quebra de armadura',r:'controlos invertidos',d:'drenagem de poder'};
const UTN={n:'Nullify ou Stagger',d:'Controlo de poder',h:'Bloqueio de cura',t:'Anti-evade (True Accuracy, Slow)',a:'Quebra de armadura',y:'Purificar debuffs',u:'Ataques unblockable'};
const util=(c,u)=>u=='n'?/[ng]/.test(c.a):u=='t'?/[ts]/.test(c.a):c.a.includes(u);
const TP={SSS:44,SS:35,S:27,A:18,B:9,F:0};
const CH={};for(const l of RAW.split('\n')){const[n,c,s,u,i,a,g]=l.split('|');CH[n]={n,c,s,u:+u,i,a,g,t:'',aw:0,hs:0}}
for(const t in TIERS)for(const x of TIERS[t].split(';')){const n=x.replace(/[*!]/g,''),c=CH[n];c.t=t;c.aw=x.includes('*');c.hs=x.includes('!')}
const NAMES=Object.keys(CH),clsOf=n=>CH[n]?.c||BOSS[n]||'?',norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f’']/g,'').toLowerCase();
const CT={};for(const[src,d,c]of COUNTERS)(CT[d]??=[]).push(...c.split(';').map((x,i)=>({x,i,src})));
const PR={};for(const l of PAIR.split('\n')){const[n,b,s]=l.split('|');PR[n]={b,s}}
const ST=STAT.split('\n').map(l=>{const[n,c,p,s]=l.split('|');return{n,c,p,s:s.split(',')}}),BT=BATTLE.split(';').map(x=>{const[n,c]=x.split('|');return{n,c}});
const MS={};const story=[];
for(const a in STORY)for(const l of STORY[a][1].split('\n')){const m=l.match(/^(\S+) (.*?) \((.*)\)$/),id='h'+m[1];MS[id]={id,cat:'historia',act:a,name:m[1].replace(/-/g,'.')+' '+m[2],boss:m[3].split(/, (?![^(]*\))/),path:(PATHS[m[1]]||'').split(';').filter(Boolean)}}
for(const o of OTHER)MS[o.id]=o;
const CATS={historia:'História',carina:'Desafios da Carina',especial:'Missões especiais',evento:'Eventos e side quests',siege:'Sieges',alianca:'Aliança e Battlegrounds',minha:'As minhas missões'};
// estado
const KEY='quemlevo.v1',VAZIO=()=>({v:1,t:0,ro:[],re:[],cu:{},my:[],ui:{cat:'historia',act:'7',cap:'7-3',q:'h7-3-6',boss:'',all:1}});
const SAMPLE=()=>({v:1,t:0,sample:1,ro:[['Doctor Doom',6,4,0,1,100],['Baron Zemo',7,2,0,0,0],['Silk',7,1,0,1,20],['The Serpent',7,2,0,1,20],['Kingpin',6,3,0,1,40],['Onslaught',6,4,0,1,60],['Jean Grey',7,1,0,1,20],["Jack O'Lantern",7,2,0,1,20],['Warlock',6,3,0,0,0],['Nimrod',6,3,0,1,20],['Titania',7,1,0,0,0],['Hulkling',6,4,0,0,0],['Hercules',6,5,1,1,120],['Heimdall',6,3,0,1,40],['Shang-Chi',7,1,0,1,20],['Venom',6,4,0,0,0]].map(([n,s,r,a,w,g])=>({n,s,r,a,w,g})),re:[],cu:{},my:[],ui:VAZIO().ui});
let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}
// Versão de computador (Tauri): o Rust entrega o ficheiro guardado. Vale o mais recente.
const DESK=window.__TAURI__?.core;if(DESK&&window.__QL_FILE__?.ro&&(!S?.ro||(window.__QL_FILE__.t||0)>(S.t||0)))S=window.__QL_FILE__;
// língua: a escolhida, ou a do aparelho. Quem já usava a app sem escolher continua em português
{let l=S?.lg;try{l=localStorage.getItem('mcoc.lingua')||l}catch{}
 if(!LINGUAS[l]){l='en';if(S?.ro&&!S.sample)l='pt-PT';else for(const n of navigator.languages||[]){const m=/^pt-br/i.test(n)?'pt-BR':/^pt/i.test(n)?'pt-PT':/^zh/i.test(n)?'zh-CN':n.slice(0,2).toLowerCase();if(LINGUAS[m]){l=m;break}}}LG=l}
if(!S?.ro)S=SAMPLE();
// Três plantéis, um por conta de jogo, cada um com os seus campeões e relíquias. S.ro, S.re e S.extra são sempre os do plantel escolhido.
// Gravado, o primeiro fica na raiz e os outros em "mais", para as versões antigas continuarem a ler o ficheiro.
const NP=3,novoP=p=>({ro:p?.ro||[],re:p?.re||[],extra:p?.extra||{ro:[],re:[]}});
function abre({ro,re,extra,mais,...o}){o.ps=[{ro,re,extra},...(mais||[])].slice(0,NP).map(novoP);while(o.ps.length<NP)o.ps.push(novoP());o.nomes=Array.from({length:NP},(_,i)=>String(o.nomes?.[i]||''));o.ui.p=o.ps[o.ui.p]?o.ui.p:0;
 for(const k of['ro','re','extra'])Object.defineProperty(o,k,{get(){return o.ps[o.ui.p][k]},set(v){o.ps[o.ui.p][k]=v}});return o}
const grava=()=>{const{ps,...r}=S;return JSON.stringify({...r,...ps[0],mais:ps.slice(1),lg:LG})};
const nomeP=(i=S.ui.p)=>S.nomes[i]||T`Plantel ${i+1}`,varios=()=>S.ui.p>0||S.ps.slice(1).some(p=>p.ro.length||p.re.length);
S=abre(S);
let pc='',rc='',sel=null;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let dt=0;function flush(){clearTimeout(dt);dt=0;return DESK.invoke('save_state',{json:grava()}).then(()=>{if(!S.sample&&!me?.conta)say(LOCAL())},()=>say(T`Não consegui gravar o ficheiro neste computador. Copia o texto em Dados como segurança.`))}
function keep(){try{localStorage.setItem(KEY,grava())}catch{}if(DESK){clearTimeout(dt);dt=setTimeout(flush,250)}}
const say=t=>{$('sync').textContent=t;$('p-sync').textContent=t},LOCAL=()=>DESK?T`Guardado neste computador.`:T`Guardado neste dispositivo.`;
function save(){S.t=Math.max(Date.now(),(S.t||0)+1);S.sujo=1;keep();if(me?.conta){clearTimeout(tm);tm=setTimeout(sync,800)}else if(!S.sample&&!DESK)say(LOCAL())}
// Campeões ou relíquias que esta versão ainda não conhece ficam à parte e voltam a ser enviados, para nada se perder.
function limpa(){const ok={ro:e=>CH[e.n],re:r=>(r.k=='b'?BT:ST).some(x=>x.n==r.n)};for(const p of S.ps)for(const k of['ro','re']){const t=[...p[k],...p.extra[k]];p[k]=t.filter(ok[k]);p.extra[k]=t.filter(x=>!ok[k](x))}}
const inteiro=p=>({ro:[...p.ro,...p.extra.ro],re:[...p.re,...p.extra.re]});
const envio=()=>({v:1,t:S.t,...inteiro(S.ps[0]),my:S.my,cu:S.cu,nomes:S.nomes,mais:S.ps.slice(1).map(inteiro)});
// O que havia na última vez que este aparelho e a conta estiveram iguais. Serve para distinguir "apagado aqui" de "novo lá".
const KE=e=>e.n+'|'+e.s,KR=r=>r.id,partes=d=>[d,...(d.mais||[])],marca=d=>{S.igual={nomes:d.nomes||[],ps:partes(d).map(p=>({ro:(p.ro||[]).map(KE),re:(p.re||[]).map(KR)}))}};
function adota(d,rev){const ui=S.acc==me.conta||S.sample?S.ui:{...S.ui,p:0};S=abre({v:1,ui,t:d.t||1,ro:d.ro||[],re:d.re||[],mais:d.mais,nomes:d.nomes,my:d.my||[],cu:d.cu||{},rev,acc:me.conta,sujo:0});marca(d);limpa()}
function junta(d,rev){const ig=S.acc==me.conta?S.igual:null,R=partes(d);
 const uni=(a,b=[],k,antes)=>{const A=new Set(a.map(k)),B=new Set(b.map(k)),I=new Set(antes);return[...a.filter(x=>B.has(k(x))||!I.has(k(x))),...b.filter(x=>!A.has(k(x))&&!I.has(k(x)))]};
 S.ps=S.ps.map((p,i)=>{const l=inteiro(p),I=ig?.ps[i];return novoP({ro:uni(l.ro,R[i]?.ro,KE,I?.ro),re:uni(l.re,R[i]?.re,KR,I?.re)})});
 S.nomes=S.nomes.map((n,i)=>ig?(n==(ig.nomes[i]||'')?d.nomes?.[i]||'':n):n||d.nomes?.[i]||'');S.my=uni(S.my,d.my,m=>m.id);S.cu={...d.cu,...S.cu};S.rev=rev;S.sujo=1;marca(d);limpa()}
let me=null,busy=false,again=false,tm=0,ultimo='';
async function api(m,c,b){if(DESK){const r=await DESK.invoke('pedir',{metodo:m,caminho:'/api/'+c,corpo:b?JSON.stringify(b):null});return{s:r.estado,j:JSON.parse(r.corpo)}}
 const r=await fetch('/api/'+c,{method:m,credentials:'same-origin',headers:b?{'content-type':'application/json'}:{},body:b&&JSON.stringify(b)});return{s:r.status,j:await r.json()}}
async function sync(){if(!me?.conta)return;if(busy){again=true;return}busy=true;clearTimeout(tm);
 try{const{s,j}=await api('GET','plantel');if(s==401){me.conta=null;drawAcc();say(T`A sessão terminou.`+' '+LOCAL());return}if(s!=200)throw s;
  const minha=S.acc==me.conta,antes=JSON.stringify(envio());
  if(j.dados){if(S.sample||(S.acc&&!minha)||(minha&&!S.sujo)){if(!minha||S.sample||S.rev!==j.rev)adota(j.dados,j.rev)}else if(!minha||S.rev!==j.rev)junta(j.dados,j.rev)}
  else{if(S.acc&&!minha)S=abre({...SAMPLE(),ui:{...S.ui,p:0}});S.rev=0;if(!S.sample)S.sujo=1}
  if(!S.sample)S.acc=me.conta;
  for(let i=0;S.sujo&&!S.sample&&i<5;i++){const t=S.t,d=envio(),r=await api('PUT','plantel',{rev:S.rev||0,dados:d});if(r.s==200){S.rev=r.j.rev;S.acc=me.conta;marca(d);if(S.t==t)S.sujo=0}else if(r.s==409)junta(r.j.dados,r.j.rev);else throw r.s}
  keep();if(!S.sample)say(T`Guardado na tua conta.`);if(JSON.stringify(envio())!=antes)redraw()}
 catch{say(LOCAL()+' '+T`A conta não respondeu: volto a tentar daqui a pouco.`)}
 finally{busy=false;if(again){again=false;tm=setTimeout(sync,300)}}}
async function conta(){if(!S.sample)say(LOCAL());try{const{s,j}=await api('GET','eu');me=s==200&&Array.isArray(j.servicos)?j:null}catch{me=null}drawAcc();sync()}
const SV={google:'Google',discord:'Discord'};
function drawAcc(){const on=me?.conta;$('b-conta').hidden=!me?.servicos.length&&!window.__QL_SERVER__;$('b-conta').textContent=on?T`Conta`:T`Entrar`;
 $('conta').innerHTML=(on?`<p>${T`Entraste com ${SV[me.por]}. Os teus plantéis ficam guardados na conta e aparecem em todos os aparelhos onde entrares.`}</p><div class="row"><button data-act="logout">${T`Sair`}</button><button data-act="askdel">${T`Apagar conta`}</button></div>`
 :me?.servicos.length?`<p>${T`Entra para teres o mesmo plantel no telemóvel e no computador. A app só guarda o número da tua conta, sem nome nem email.`}</p><div class="row">${me.servicos.map(s=>`<button class="go" data-act="login" data-s="${s}">${T`Entrar com ${SV[s]}`}</button>`).join('')}</div>`
 :DESK&&window.__QL_SERVER__&&!me?`<p>${T`Não consegui ligar à tua conta. O plantel está guardado neste computador.`}</p><button data-act="retry">${T`Tentar outra vez`}</button>`
 :`<p>${DESK?T`As contas não estão disponíveis de momento. O plantel fica guardado só neste computador.`:T`As contas não estão disponíveis de momento. O plantel fica guardado só neste dispositivo.`}</p>`)
 +'<p id="c-m" role="status" class="small"></p>'}
function touch(){if(S.sample){delete S.sample}}
// motor
const REF=[0,60,169,449,1126,2256,3850,9777];
const power=e=>(e.n==SIMB?1619:REF[e.s])*Math.pow(e.s==7?.8:.76,maxR(e.s,e.n)-e.r)*(1+(e.s==7?.08*e.a:e.a?.22:0));
const base=e=>{const c=CH[e.n];return(TP[c.t]??14)-(c.aw&&!e.w?9:0)-(c.hs&&(e.w?e.g:0)<80?4:0)+16*Math.log2(power(e)/3850)};
const stars=e=>e.s+'★ R'+e.r+(e.a?' A'+e.a:'');
function counter(c,d){let b=null;for(const k of CT[d]||[]){const hit=k.x[0]!='@'?k.x==c.n:/[A-Z]/.test(k.x[1])?c.c==k.x[1]:c.i.includes(k.x[1]);if(hit&&(!b||k.i<b.i))b=k}return b}
function fit(e,d,req){const c=CH[e.n],D=CH[d],dc=clsOf(d),why=[];let v=base(e),known=0;const k=d&&counter(c,d);
 if(k){known=1;v+=46-Math.min(k.i,6)*2;why.push(k.x[0]=='@'?(/[A-Z]/.test(k.x[1])?T`qualquer ${CN[k.x[1]]} serve`:k.x[1]=='z'?T`imune a buffs`:T`imune a ${tr(IMN[k.x[1]])}`):T`counter conhecido`)}
 if(BEATS[c.c]==dc||c.c=='X'&&dc!='X'&&dc!='?'){v+=14;why.push(T`vantagem de classe`)}else if(BEATS[dc]==c.c){v-=14;why.push(T`desvantagem de classe`)}
 if(D){const im=[...'bpikc'].filter(x=>D.a.includes(x)).map(x=>x=='k'?'s':x).filter(x=>c.i.includes(x));if(im.length){v+=Math.min(12,im.length*6);why.push(T`imune a ${im.map(x=>tr(IMN[x])).join(', ')}`)}
  if(EVADE.includes(d)&&util(c,'t')){v+=7;why.push(T`trava o evade`)}
  if(D.a.includes('r')&&c.a.includes('h')){v+=6;why.push(T`bloqueia a cura`)}
  if(D.a.includes('w')&&util(c,'d')){v+=5;why.push(T`controla o poder`)}}
 for(const r of req){const im=r[0]=='i',ok=im?c.i.includes(r[1]):util(c,r[1]);v+=ok?15:-13;if(ok)why.push(im?T`imune a ${tr(IMN[r[1]])}`:LG=='de'?tr(UTN[r[1]]):tr(UTN[r[1]]).toLowerCase())}
 if(!why.length||(why.length==1&&why[0]==T`desvantagem de classe`))why.push(c.t?'tier '+c.t:T`força bruta`);
 return{e,v,known,why:[...new Set(why)],src:k?.src}}
function allowed(e,rule){const c=CH[e.n];if(!rule)return true;return(!rule.stars||rule.stars.includes(e.s))&&(!rule.cls||rule.cls.includes(c.c))&&(!rule.not||!rule.not.includes(c.c))&&(!rule.names||rule.names.includes(e.n))&&(!rule.tags||[...rule.tags].some(t=>c.g.includes(t)))}
function bestTeam(pool,foes,req,size){const one={};for(const e of pool)if(!one[e.n]||base(e)>base(one[e.n]))one[e.n]=e;const P=Object.values(one),team=[];
 const M=foes.map(f=>new Map(P.map(e=>[e,fit(e,f.n,req)]))),cur=foes.map(()=>-60);
 const gen=e=>fit(e,'',req).v,nb=foes.filter(f=>f.boss).length;
 while(team.length<size&&team.length<P.length){let b=null,bv=-1e9;for(const e of P){if(team.includes(e))continue;let g=0;foes.forEach((f,i)=>g+=Math.max(0,M[i].get(e).v-cur[i])*(f.boss?1.8:1));const dup=team.filter(x=>CH[x.n].c==CH[e.n].c).length;if(nb)foes.forEach((f,i)=>{if(f.boss)g+=M[i].get(e).v*.45/nb});g+=gen(e)*.16-dup*3;if(g>bv){bv=g;b=e}}team.push(b);foes.forEach((f,i)=>cur[i]=Math.max(cur[i],M[i].get(b).v))}
 return{team,M,P}}
const reserve=(e,foes,M)=>{const i=foes.findIndex((f,i)=>f.boss&&M[i].get(e).known);return i<0?`<span>${T`Reserva da equipa`}</span>`:`<span>${T`Reserva para ${`<b>${E(foes[i].n)}</b>`}: ${E(M[i].get(e).why.slice(0,2).join(', '))}`}</span>`};
const relName=r=>r.k=='b'?r.n+' (Battlecast)':r.n+': '+r.p+' + '+r.x;
function relicsFor(team){const used=new Set(),o={};for(const e of team){const c=CH[e.n];let b=null,bv=-1;for(const r of S.re){if(used.has(r.id)||r.c!=c.c||(r.n=='The Cosmic Egg'&&e.n!='Venom the Duck'))continue;const p=PR[e.n];let v=r.s*10+r.r*3+(r.i?4:0);if(p&&r.n==(r.k=='b'?p.b:p.s))v+=25;if(r.e==e.n)v+=12;if(v>bv){bv=v;b=r}}if(b){used.add(b.id);o[e.n]=b}}return o}
// Retratos: vêm de fotos/ (ver servidor/src/fotos.rs). No computador vêm do servidor. Sem retrato, um emblema com as iniciais.
let FOTOS={},FB='fotos/';
async function fotos(){try{let j;if(DESK){if(!window.__QL_SERVER__)return;const r=await DESK.invoke('pedir',{metodo:'GET',caminho:'/fotos/lista.json',corpo:null});if(r.estado!=200)return;j=JSON.parse(r.corpo);FB=window.__QL_SERVER__+'/fotos/'}else{const r=await fetch('fotos/lista.json',{cache:'no-cache'});if(!r.ok)return;j=await r.json()}
 const l=Object.fromEntries(Object.entries(j).filter(([k,f])=>/^[a-z0-9-]+\.(webp|png|jpg)(\?v=\d+)?$/.test(f)));if(JSON.stringify(l)!=JSON.stringify(FOTOS)){FOTOS=l;if(view!='dados')drawKeepAll()}}catch{}}
const drawKeepAll=()=>{const y=scrollY;redraw();scrollTo(0,y)};
document.addEventListener('error',ev=>{const t=ev.target;if(t.matches?.('.pic img')){const i=document.createElement('i');i.textContent=t.dataset.i;t.replaceWith(i)}},true);
const slug=n=>norm(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),ini=n=>{const w=n.replace(/\(.*/,'').split(/[\s-]+/).filter(x=>x&&!/^(the|of)$/i.test(x));return w.length>1?w[0][0]+w.at(-1)[0]:w[0].slice(0,2)};
const pic=n=>{const f=FOTOS[slug(n)];return`<span class="pic k${clsOf(n)}" aria-hidden="true">${f?`<img src="${E(FB+f)}" alt="" data-i="${E(ini(n))}" loading="lazy" decoding="async">`:`<i>${E(ini(n))}</i>`}</span>`};
// relíquias: o retrato do campeão da estátua, num nicho. A Cosmic Egg tem imagem própria. Sem imagem, um emblema
const picR=(n,c)=>{const f=FOTOS[slug(n)];return`<span class="pic nicho k${c}" aria-hidden="true">${f?`<img src="${E(FB+f)}" alt="" data-i="${E(ini(n))}" loading="lazy" decoding="async">`:`<i>${E(ini(n))}</i>`}</span>`};
// missão
const CAPS={'1-1':'Challenge the Conqueror','2-1':'Surrender to the Contest','3-1':'Shadows Revealed','3-2':'Mysterious Origins','4-1':'Metamorphosis','4-2':'Evolution','4-3':'Revolution','4-4':'Devastation','5-1':'Fracture','5-2':'Collector Bound','5-3':'The Struggle','5-4':'Cornerstone','6-1':'Great Revival','6-2':'Guidance','6-3':'Lordly Caliber','6-4':'Succession','7-1':'Brave New Battlerealm','7-2':'Upset the Meta','7-3':'A Matter of Time','7-4':'Kangdom Come','8-1':'Casting Shadows','8-2':'Blinding Light','8-3':'Illumination','8-4':'Darkest Dawn','9-1':'The Reckoning','9-2':'Inquisition','9-3':'Vengeance','9-4':'Redemption','E-1':'Vengeance Assembled','E-2':'Broken Lines','E-3':'Vicious Variances','E-4':'Last Struggle'};
const mis=()=>MS[S.ui.q]||S.my.find(m=>m.id==S.ui.q);
const opt=(v,t,s)=>`<option value="${E(v)}"${v==s?' selected':''}>${E(t)}</option>`;
function cu(){return S.cu[S.ui.q]??={f:[],r:[],off:[]}}
const capOf=m=>m.id.slice(1,4);
function pronto(m){const pool=S.ro.filter(e=>allowed(e,m.rule));if(!pool.length)return m.rule?T`Nenhum campeão teu cumpre as regras`:'';if(!m.boss.length)return'';const k=m.boss.filter(b=>pool.some(e=>counter(CH[e.n],b))).length;return k?m.boss.length>1?T`Tens counter para ${k} de ${m.boss.length} bosses`:T`Tens counter para o boss`:''}
function qCard(m){const h=m.cat=='historia',num=h?m.name.split(' ')[0]:'',t=h?m.name.slice(num.length+1):m.name,p=pronto(m);return`<button class="q" data-act="openq" data-q="${m.id}"><span class="qt">${num?`<span class="num">${num}</span>`:''}<b>${E(tr(t))}</b><span class="small dim">${m.boss.length?(m.boss.length>1?'Bosses: ':'Boss: ')+E(m.boss.join(', ')):E(tr(m.sub||'')||T`Indicas tu os defensores`)}${m.boss.length&&m.sub?'<br>'+E(tr(m.sub)):''}</span></span><span class="qp n${Math.min(m.boss.length,4)}">${m.boss.slice(0,4).map(pic).join('')}</span><span class="qb"><span>${T`Ver quem levar`}</span>${p?`<small>${p}</small>`:''}</span></button>`}
function drawHome(){const u=S.ui,all=Object.values(MS);$('m-pl').innerHTML=aviso();$('m-cats').innerHTML=Object.entries(CATS).map(([k,t])=>`<button data-act="cat" data-c="${k}" aria-pressed="${u.cat==k}"><b>${tr(t)}</b><span class="small">${k=='minha'?S.my.length:all.filter(m=>m.cat==k).length}</span></button>`).join('');
 const st=u.cat=='historia';$('m-acts').hidden=$('m-caps').hidden=!st;$('m-body').classList.toggle('two',st);
 if(!STORY[u.act])u.act='7';const caps=Object.keys(CAPS).filter(c=>c[0]==u.act);if(!caps.includes(u.cap))u.cap=caps[0];
 if(st){$('m-acts').innerHTML=Object.keys(STORY).map(a=>`<button data-act="act" data-a="${a}" aria-pressed="${u.act==a}">${tr(STORY[a][0])}</button>`).join('');
  $('m-caps').innerHTML=caps.map(c=>`<button data-act="cap" data-c="${c}" aria-pressed="${u.cap==c}"><span class="num">${c.replace('-','.')}</span><b>${CAPS[c]}</b></button>`).join('')}
 const l=u.cat=='minha'?S.my:all.filter(m=>m.cat==u.cat&&(!st||capOf(m)==u.cap));
 $('m-cards').innerHTML=l.map(qCard).join('')+(['minha','evento','siege','alianca'].includes(u.cat)?`<button class="q novo" data-act="newm"><span class="qt"><b>${T`Criar missão`}</b><span class="small dim">${T`Para qualquer evento, siege ou caminho que não esteja aqui. Escolhes os defensores e as regras.`}</span></span></button>`:'')}
function drawMission(){const m=det&&mis(),o=$('m-out');$('m-home').hidden=!!m;o.hidden=!m;if(!m){det=false;drawHome();return}
 const u=S.ui,multi=!m.all&&m.boss.length>1;if(multi){if(!m.boss.includes(u.boss))u.boss=m.boss[0]}else u.boss='';
 const k=cu(),size=m.size||5,bosses=S.ui.boss?[S.ui.boss]:m.boss;
 const foes=[...bosses.map(n=>({n,boss:1})),...(m.path||[]).map(n=>({n})),...k.f.map(n=>({n,add:1}))].filter(f=>f.add||!k.off.includes(f.n));
 const pool=S.ro.filter(e=>allowed(e,m.rule)),{team,M,P}=bestTeam(pool,foes,k.r,size),rel=relicsFor(team);
 const job=e=>foes.map((f,i)=>({f,x:M[i].get(e),best:team.every(t=>M[i].get(t).v<=M[i].get(e).v)})).filter(j=>j.best);
 const tip=foes.map(f=>TIPS[f.n]&&`<p style="margin-top:8px"><b>${E(f.n)}.</b> ${E(tr(TIPS[f.n]))}</p>`).filter(Boolean).join('');
 let h=`<button data-act="back">${T`← Todas as missões`}</button><h2 style="margin:16px 0 4px">${E(tr(m.name))}</h2>${aviso()}`;
 if(multi)h+=`<p class="dim">${T`Que boss tem o teu caminho?`}</p><div class="bosses">${m.boss.map(b=>`<button data-act="boss" data-b="${E(b)}" aria-pressed="${u.boss==b}">${pic(b)}<b>${E(b)}</b></button>`).join('')}</div>`;
 if(!foes.length)h+=`<p>${E(m.sub?tr(m.sub)+'. ':'')}${T`Ainda não tenho os defensores desta missão. Acrescenta-os abaixo para a equipa ser escolhida contra eles. Por agora vês os teus mais fortes.`}</p>`;
 else if(m.sub)h+=`<p>${E(tr(m.sub))}</p>`;
 if(!team.length)h+=`<p style="margin:16px 0"><b>${S.ro.length?T`Nenhum campeão do teu plantel cumpre as regras desta missão.`:T`O plantel "${E(nomeP())}" está vazio.`}</b></p><button class="go" data-act="addc">${T`Adicionar campeões`}</button>`;
 else h+=`<h3 style="margin-top:20px">${size==1?T`Leva este`:T`Leva estes`}</h3><div class="team">${team.map(e=>{const c=CH[e.n],j=job(e),r=rel[e.n],g=j.slice(0,3);return`<article class="card k${c.c}"><div class="st"><span>${stars(e)}</span><span>${c.t||''}</span></div>${pic(e.n)}<div class="big">${E(e.n)}</div><div class="vs">${g.length?g.map(x=>`<span><b>${E(x.f.n)}</b>: ${E(x.x.why.slice(0,2).join(', '))}</span>`).join('')+(j.length>3?`<span>${T`e mais ${j.length-3}`}</span>`:''):foes.length?reserve(e,foes,M):`<span>${E(fit(e,'',k.r).why.join(', '))}</span>`}${r?`<span class="rl">${picR(r.n,r.c)}<span><b>${T`Relíquia`}</b>: ${E(relName(r))}, ${r.s}★ R${r.r}</span></span>`:''}</div></article>`}).join('')}</div>`;
 if(tip)h+=`<h3>${T`Como se ganha`}</h3>${tip}<div style="height:28px"></div>`;
 if(foes.length){h+=`<h3 style="margin-bottom:12px">${m.path?.length||foes.length>1?T`Luta a luta`:T`O boss`}</h3>`+foes.map((f,i)=>{const top=P.map(e=>M[i].get(e)).sort((a,b)=>b.v-a.v).slice(0,3),own=new Set(P.map(e=>e.n)),miss=(CT[f.n]||[]).map(x=>x.x).filter(x=>x[0]!='@'&&!own.has(x)).slice(0,4);
  return`<div class="foe k${clsOf(f.n)}"><div>${pic(f.n)}<h3>${E(f.n)}</h3><span class="small dim">${f.boss?'Boss':T`No caminho`}, ${tr(CN[clsOf(f.n)])}</span><br><button class="x" data-act="off" data-n="${E(f.n)}" data-add="${f.add||''}">${T`Retirar`}</button></div><div><ol>${top.map(t=>`<li class="k${CH[t.e.n].c}"><span><b>${E(t.e.n)}</b> <span class="small">${stars(t.e)}</span></span><span class="small"><span class="tag${t.known?' ok':''}">${t.known?'Counter':T`Estimativa`}</span> ${E(t.why.join(', '))}</span></li>`).join('')||'<li>${T`Sem campeões que possam entrar.`}</li>'}</ol>${miss.length?`<p class="small dim" style="margin-top:8px">${m.rule?T`Counters que te faltam com estas regras`:T`Counters que não tens`}: ${E(miss.join(', '))}</p>`:''}</div></div>`}).join('')}
 const gone=k.off.filter(n=>[...bosses,...(m.path||[])].includes(n));
 h+=`<details ${foes.length?'':'open'} style="margin-top:20px"><summary>${T`Ajustar a esta missão`}</summary>
 <label>${T`Acrescentar um defensor do teu caminho`}<input id="m-add" list="dl" autocomplete="off" placeholder="${T`Escreve o nome e escolhe`}"></label>
 <fieldset><legend>${T`O campeão tem de ser imune a`}</legend><div class="seg">${Object.entries(IMN).map(([c,t])=>`<button data-act="req" data-r="i${c}" aria-pressed="${k.r.includes('i'+c)}">${tr(t)}</button>`).join('')}</div></fieldset>
 <fieldset><legend>${T`Ou precisa de`}</legend><div class="seg">${Object.entries(UTN).map(([c,t])=>`<button data-act="req" data-r="u${c}" aria-pressed="${k.r.includes('u'+c)}">${tr(t)}</button>`).join('')}</div></fieldset>
 <div class="row" style="margin-top:16px"><button data-act="newm">${T`Criar missão nova`}</button>${k.f.length||k.r.length||gone.length?`<button data-act="reset">${T`Repor esta missão`}</button>`:''}${m.cat=='minha'?`<button data-act="delm">${T`Apagar esta missão`}</button>`:''}</div></details>`;
 o.innerHTML=h}
// listas
const KL='MSEYCT';
function clsBar(id,cur){$(id).innerHTML=[...KL].map(c=>`<button class="k${c}" data-act="${id}" data-c="${c}" aria-pressed="${cur==c}">${CN[c]}</button>`).join('')}
const RAR=[7,6,5,4,3,2,1];
function chCard(n){const c=CH[n],v=Object.fromEntries(vers(n).map(e=>[e.s,e])),e=sel?.n==n&&v[sel.s];
 return`<article class="ch k${c.c}${Object.keys(v).length?' own':''}" id="ch-${slug(n)}"><div class="ct">${pic(n)}<div><h3>${E(n)}</h3><span class="small dim">${CN[c.c]}${c.t?', tier '+c.t:''}</span></div></div>
 <div class="sts" role="group" aria-label="${T`Versões de ${E(n)}`}">${RAR.map(s=>`<button data-act="star" data-n="${E(n)}" data-s="${s}" class="${v[s]?'on':c.s.includes(s)?'':'na'}" aria-pressed="${!!v[s]}"${e&&e.s==s?' aria-expanded="true"':''}>${s}★${v[s]?`<small>R${v[s].r}${v[s].a?' A'+v[s].a:''}</small>`:''}</button>`).join('')}</div>
 ${e?`<div class="pan"><fieldset><legend>${T`${e.s}★, rank`}</legend>${ps('r',rng(1,maxR(e.s,e.n)),e.r)}</fieldset>${MAXA[e.s]?`<fieldset><legend>${T`Ascensão`}</legend>${ps('a',rng(0,MAXA[e.s]),e.a,a=>a?(e.s==7?'A'+a:T`Ascendido`):T`Não`)}</fieldset>`:''}<fieldset><legend>${T`Despertado`}</legend><div class="row">${ps('w',[0,1],e.w,w=>w?T`Sim`:T`Não`)}${e.w?`<label class="sig">${T`Assinatura`}<input id="sig" type="number" inputmode="numeric" min="1" max="${maxS(e.s)}" value="${e.g||1}"></label>`:''}</div></fieldset>
 ${c.s.includes(e.s)?'':`<p class="small dim">${T`A wiki não regista este campeão com ${e.s}★.`}</p>`}${e.a&&!c.u?`<p class="small dim">${T`A wiki não o dá como ascendível. Confirma no jogo.`}</p>`:''}<div class="row"><button data-act="rmv">${T`Remover ${e.s}★`}</button><button data-act="fecha">${T`Fechar`}</button></div></div>`:''}</article>`}
const ps=(k,vals,cur,lab=x=>x)=>`<div class="seg">${vals.map(x=>`<button data-act="pset" data-k="${k}" data-v="${x}" aria-pressed="${x==cur}">${lab(x)}</button>`).join('')}</div>`;
const edita=()=>S.ro.find(e=>sel&&e.n==sel.n&&e.s==sel.s);
function card(n){const o=$('ch-'+slug(n));if(o)o.outerHTML=chCard(n);soma()}
function soma(){const k=new Set(S.ro.map(e=>e.n)).size;$('p-sum').textContent=k?(k==1?T`1 campeão`:T`${k} campeões`)+', '+(S.ro.length==1?T`1 versão`:T`${S.ro.length} versões`)+'.':T`Toca nas estrelas das versões que tens.`;drawPl()}
function drawPl(){$('pl').hidden=!!S.sample;$('pl-s').innerHTML=S.ps.map((p,i)=>opt(i,nomeP(i)+(p.ro.length?` (${new Set(p.ro.map(e=>e.n)).size})`:` (${T`vazio`})`),S.ui.p)).join('');$('pl-r').disabled=!S.ro.length&&!S.extra.ro.length}
const aviso=()=>varios()&&!S.sample?`<button class="x" data-go="plantel">${T`Plantel: ${`<b>${E(nomeP())}</b>`}`}</button>`:'';
function drawRoster(){clsBar('p-c',pc);const all=S.ui.all??!S.ro.length,f=norm($('p-f').value),s=+$('p-s').value,o=$('p-o').value,tiers=Object.keys(TP),G={};for(const e of S.ro)(G[e.n]??=[]).push(e);
 for(const b of document.querySelectorAll('[data-act=quais]'))b.setAttribute('aria-pressed',(b.dataset.v=='1')==!!all);
 const top=n=>Math.max(-1,...(G[n]||[]).filter(e=>!s||e.s==s).map(power)),ti=n=>(tiers.indexOf(CH[n].t)+9)%9;
 const l=(all?NAMES:Object.keys(G)).filter(n=>(!f||norm(n).includes(f))&&(!s||(G[n]||[]).some(e=>e.s==s)||(all&&CH[n].s.includes(s)))&&(!pc||CH[n].c==pc)).sort((a,b)=>o=='n'?a.localeCompare(b):(o=='f'?top(b)-top(a):0)||ti(a)-ti(b)||a.localeCompare(b));
 soma();$('p-l').innerHTML=l.map(chCard).join('')||(all||S.ro.length?`<p>${T`Nenhum campeão com estes filtros.`}</p>`:`<p>${T`Ainda não tens campeões. Escolhe "Todos os campeões" para os marcares.`}</p>`)}
function drawRelics(){clsBar('r-c',rc);const l=S.re.filter(r=>!rc||r.c==rc).sort((a,b)=>b.s-a.s||b.r-a.r||a.n.localeCompare(b.n));
 $('r-pl').innerHTML=aviso();$('r-sum').textContent=S.re.length?(S.re.length==1?T`1 relíquia.`:T`${S.re.length} relíquias.`)+' '+T`Toca numa para a editar.`:T`Regista cada relíquia em separado: a mesma estátua com runas diferentes conta como outra relíquia.`;
 $('r-l').innerHTML=l.map(r=>`<button class="it k${r.c}" data-act="edr" data-id="${r.id}">${picR(r.n,r.c)}<span class="rt"><b>${E(r.n)}</b><span class="st">${r.s}★ R${r.r}${r.i?', '+T`inata`:''}</span><span class="small dim">${r.k=='b'?'Battlecast'+(r.x?', '+T`runas: ${E(r.x)}`:''):'Statcast, '+E(r.p)+' + '+E(r.x)}${r.e?'<br>'+T`Em ${E(r.e)}`:''}</span></span></button>`).join('')}
// tier list: cada campeão na linha do seu tier, por classe e nome
const TL=Object.keys(TP),porTier=t=>NAMES.filter(n=>(CH[n].t||'')==t).sort((a,b)=>(KL.indexOf(CH[a].c)+9)%9-(KL.indexOf(CH[b].c)+9)%9||a.localeCompare(b));
const ondeT=n=>CH[n].t?'tier '+CH[n].t:T`sem tier na lista`;
function drawTiers(){const cara=n=>{const c=CH[n],b=(c.aw?'★':'')+(c.hs?'+':'');return`<li class="tc k${c.c}" id="tl-${slug(n)}" data-n="${E(n)}"><span class="tp">${pic(n)}${b?`<span class="tb" title="${[c.aw&&T`Melhor despertado`,c.hs&&T`Melhor com assinatura alta`].filter(Boolean).join('. ')}">${b}</span>`:''}</span><span>${E(n)}</span></li>`};
 $('t-l').innerHTML=[...TL,''].map(t=>{const l=porTier(t);return l.length?`<section class="tr" data-t="${t}"><h3><div><b>${t||T`Sem tier`}</b><span>${l.length}</span></div></h3><ul>${l.map(cara).join('')}</ul></section>`:''}).join('');buscaT(0)}
// realça os que correspondem à procura. Com várias palavras, têm de estar todas no nome
let achados=[],qualT=0;
function buscaT(salta){const q=slug($('t-f').value).split('-').filter(Boolean),junto=q.join('');achados=[];$('t-l').classList.toggle('busca',!!q.length);
 for(const o of document.querySelectorAll('#t-l .tc')){const n=slug(o.dataset.n),sim=q.length&&(q.every(w=>n.includes(w))||n.replace(/-/g,'').includes(junto));o.classList.toggle('sim',!!sim);o.classList.remove('este');if(sim)achados.push(o)}
 for(const o of document.querySelectorAll('#t-l .tr'))o.classList.toggle('sim',!!o.querySelector('.sim'));
 // primeiro o nome igual, depois os que começam pelo que se escreveu
const ja=q.join('-'),peso=o=>{const n=slug(o.dataset.n);return n==ja?0:n.startsWith(ja)?1:2};achados.sort((a,b)=>peso(a)-peso(b));qualT=0;
 const l=achados.map(o=>o.dataset.n);$('t-m').textContent=!q.length?'':!l.length?T`Nenhum campeão com esse nome.`:l.length==1?`${l[0]}: ${ondeT(l[0])}.`:T`${l.length} campeões`+'. '+l.slice(0,3).map(n=>`${n}: ${ondeT(n)}`).join('; ')+(l.length>3?'; '+T`e mais ${l.length-3}`:'')+'.';
 if(salta)mostraT()}
function mostraT(){const o=achados[qualT];if(!o)return;achados.forEach(x=>x.classList.toggle('este',x==o));const r=o.getBoundingClientRect(),topo=document.querySelector('header').offsetHeight+$('t-b').offsetHeight+12,baixo=(visualViewport?.height??innerHeight)-8;if(r.top<topo-4||r.bottom>baixo)scrollTo(0,scrollY+r.top-topo)}
{const h=document.querySelector('header'),mede=()=>{const d=document.documentElement.style;d.setProperty('--topo',h.offsetHeight+'px');d.setProperty('--topo2',h.offsetHeight+$('t-b').offsetHeight+'px')},o=new ResizeObserver(mede);o.observe(h);o.observe($('t-b'))}
// editores
let D=null;const dlg=$('dlg'),seg=(k,vals,cur,na=()=>0,lab=x=>x)=>`<div class="seg">${vals.map(v=>`<button data-set="${k}" data-v="${E(v)}" class="${na(v)?'na':''}" aria-pressed="${v==cur}">${E(lab(v))}</button>`).join('')}</div>`;
const rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
function drawDlg(){const d=D;let h='';
 if(d.type=='confirma')h=`<h2 id="dlg-h">${E(d.t)}</h2><p style="margin:12px 0 20px">${E(d.p)}</p><div class="row"><button class="go" data-act="${d.a}">${E(d.b)}</button><button data-act="close">${T`Cancelar`}</button></div>`;
 if(d.type=='cap')h=desenhaCap();
 if(d.type=='nome')h=`<h2 id="dlg-h">${T`Mudar o nome`}</h2><label style="margin:12px 0 20px">${T`Nome do plantel`}<input id="f-nome" maxlength="30" autocomplete="off" value="${E(S.nomes[d.i])}" placeholder="${T`Plantel ${d.i+1}`}"></label><div class="row"><button class="go" data-act="grnome">${T`Guardar`}</button><button data-act="close">${T`Cancelar`}</button></div>`;
 if(d.type=='relic'){const list=(d.k=='b'?BT:ST).filter(x=>x.c==d.c);if(!list.some(x=>x.n==d.n)){d.n=list[0].n;d.x=''}const st=d.k=='s'&&list.find(x=>x.n==d.n);if(st){d.p=st.p;if(!st.s.includes(d.x))d.x=st.s[0]}
 // as Battlecast vão de 3★ a 6★, menos a Cosmic Egg, que existe a 6★ e 7★
 const ss=d.k!='b'?rng(5,7):d.n=='The Cosmic Egg'?[6,7]:rng(3,6);d.s=Math.min(Math.max(d.s,ss[0]),ss.at(-1));const own=[...new Set(S.ro.filter(e=>CH[e.n].c==d.c).map(e=>e.n))].sort();
 h=`<div class="k${d.c}"><h2 id="dlg-h">${d.old?E(d.n):T`Nova relíquia`}</h2></div><fieldset><legend>${T`Tipo`}</legend>${seg('k',['s','b'],d.k,()=>0,k=>k=='s'?'Statcast':'Battlecast')}</fieldset><fieldset><legend>${T`Classe`}</legend>${seg('c',[...KL],d.c,()=>0,c=>CN[c])}</fieldset><fieldset><legend>${T`Estátua`}</legend><div class="seg estatuas">${list.map(x=>`<button data-set="n" data-v="${E(x.n)}" aria-pressed="${x.n==d.n}">${picR(x.n,d.c)}<span>${E(x.n)}</span></button>`).join('')}</div></fieldset>
 ${st?`<fieldset><legend>${T`Runas: ${E(st.p)} e`}</legend>${seg('x',st.s,d.x)}</fieldset>`:`<label style="margin-top:16px">${T`Runas que tens ativas (opcional)`}<input id="f-x" maxlength="120" value="${E(d.x||'')}" placeholder="${T`Por exemplo: Fúria, Precisão`}"></label>`}
 <fieldset><legend>${T`Estrelas`}</legend>${seg('s',ss,d.s,()=>0,s=>s+'★')}</fieldset><fieldset><legend>Rank</legend>${seg('r',rng(1,5),d.r)}</fieldset><fieldset><legend>${T`Habilidade inata desbloqueada`}</legend>${seg('i',[0,1],d.i,()=>0,w=>w?T`Sim`:T`Não`)}</fieldset>
 <label style="margin-top:16px">${T`Equipada em`}<select id="f-e">${opt('',T`Ninguém`,d.e)}${own.map(n=>opt(n,n,d.e)).join('')}</select></label>
 <div class="row" style="margin-top:20px"><button class="go" data-act="saver">${T`Guardar`}</button>${d.old?`<button data-act="dupr">${T`Duplicar`}</button><button data-act="delr">${T`Remover`}</button>`:''}<button data-act="close">${T`Cancelar`}</button></div>`}
 if(d.type=='mission')h=`<h2 id="dlg-h">${T`Nova missão`}</h2><label style="margin-top:12px">${T`Nome`}<input id="n-n" maxlength="60" placeholder="${T`Por exemplo: Siege de sábado`}"></label><fieldset><legend>${T`Tamanho da equipa`}</legend>${seg('z',rng(1,5),d.z)}</fieldset><fieldset><legend>${T`Estrelas permitidas. Nenhuma marcada quer dizer todas`}</legend><div class="seg">${rng(1,7).map(s=>`<button data-multi="st" data-v="${s}" aria-pressed="${d.st.includes(s)}">${s}★</button>`).join('')}</div></fieldset><fieldset><legend>${T`Classes permitidas. Nenhuma marcada quer dizer todas`}</legend><div class="seg">${[...KL].map(c=>`<button data-multi="cl" data-v="${c}" aria-pressed="${d.cl.includes(c)}">${CN[c]}</button>`).join('')}</div></fieldset><p class="small dim" style="margin-top:12px">${T`Depois de guardar, acrescentas os defensores e as condições.`}</p><div class="row" style="margin-top:16px"><button class="go" data-act="savem">${T`Guardar`}</button><button data-act="close">${T`Cancelar`}</button></div>`;
 dlg.innerHTML=h}
const open=d=>{D=d;drawDlg();if(!dlg.open)dlg.showModal()};
function pull(){if($('f-x'))D.x=$('f-x').value.trim();if($('f-e'))D.e=$('f-e').value;if($('n-n'))D.nm=$('n-n').value}
const vers=n=>S.ro.filter(e=>e.n==n);
let undo=null;function toast(t,u){undo=u;$('toast').innerHTML=`<span>${E(t)}</span>${u?`<button data-act="undo">${T`Anular`}</button>`:''}`;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,6000)}
function line(e){return`${e.s} ${e.n} r${e.r}${e.a?' a'+e.a:''}${e.w?' s'+(e.g||1):''}`}
function drawData(){$('d-pl').textContent=S.sample?'':T`Estas linhas são do plantel "${nomeP()}". Para copiar ou importar noutro, escolhe-o primeiro na página Plantel.`;$('d-t').value=[...S.ro.map(line),...S.re.map(({id,...r})=>'R'+JSON.stringify(r))].join('\n')}
function imp(){const by={};NAMES.forEach(n=>by[norm(n)]=n);const bad=[];let ok=0;const L=$('d-t').value.split('\n').map(x=>x.trim()).filter(Boolean);if(S.sample&&L.length)S.ro=[],S.re=[],touch();
 for(const l of L){if(l.startsWith('R{')){try{const r=JSON.parse(l.slice(1)),b=(r.k=='b'?BT:ST).find(x=>x.n==r.n);if(!b)throw 0;const o={k:r.k=='b'?'b':'s',n:b.n,c:b.c,p:b.p||'',x:b.s?(b.s.includes(r.x)?r.x:b.s[0]):String(r.x||'').slice(0,120),s:Math.min(Math.max(+r.s||5,3),7),r:Math.min(Math.max(+r.r||1,1),5),i:r.i?1:0,e:CH[r.e]?r.e:''};const key=x=>[x.k,x.n,x.x,x.s,x.r,x.i,x.e].join();const have=S.re.filter(x=>key(x)==key(o)).length;imp.c??={};imp.c[key(o)]=(imp.c[key(o)]||0)+1;if(imp.c[key(o)]>have)S.re.push({id:uid(),...o});ok++}catch{bad.push(l)}continue}
  const m=l.match(/^([1-7])\s*(?:★|\*)?\s+(.+?)(?:\s+r([1-6]))?(?:\s+a([0-6]))?(?:\s+s(\d{1,3}))?$/i),n=m&&by[norm(m[2])];if(!n){bad.push(l);continue}const s=+m[1],e={n,s,r:Math.min(+m[3]||1,maxR(s,n)),a:Math.min(+m[4]||0,MAXA[s]),w:+m[5]?1:0,g:Math.min(+m[5]||0,maxS(s))};S.ro=S.ro.filter(x=>x.n!=n||x.s!=s);S.ro.push(e);ok++}
 imp.c=null;if(ok){limpa();save()}$('sample').hidden=!S.sample;$('d-m').textContent=T`${ok} linhas importadas.`+(bad.length?' '+T`Não reconheci: ${bad.slice(0,5).join(' | ')+(bad.length>5?' '+T`e mais ${bad.length-5}`:'')}. Confirma o nome em inglês e se o rank existe.`:'')}
// ações
const VS=['missao','plantel','reliquias','tiers','dados'];let view='missao',det=false;
const redraw=()=>{$('sample').hidden=!S.sample;({missao:drawMission,plantel:drawRoster,reliquias:drawRelics,tiers:drawTiers,dados:drawData})[view]()};
function go(v,hash=1){const m=/^m-(\w[\w-]*)$/.exec(v);if(m&&(MS[m[1]]||S.my.some(x=>x.id==m[1]))){S.ui.q=m[1];det=true;view='missao'}else{det=false;view=VS.includes(v)?v:'missao'}
 for(const x of VS){$('v-'+x).hidden=x!=view;$('t-'+x).setAttribute('aria-selected',x==view)}const h=det?'m-'+S.ui.q:view;if(hash&&location.hash.slice(1)!=h)location.hash=h;redraw();scrollTo(0,0)}
const done=()=>{dlg.close();save();redraw()};
const A={
 keep(){touch();save();S.ui.all=0;go('plantel')},fresh(){S=abre({...VAZIO(),my:S.my,cu:S.cu,acc:S.acc,rev:S.rev});save();go('plantel')},
 nome(){open({type:'nome',i:S.ui.p});$('f-nome').select()},grnome(){S.nomes[D.i]=$('f-nome').value.trim().replace(/\s+/g,' ').slice(0,30);done()},
 askreset(){const n=new Set(S.ro.map(e=>e.n)).size;open({type:'confirma',t:T`Reset a "${nomeP()}"?`,p:(n==1?T`O campeão é retirado deste plantel.`:T`Os ${n} campeões são retirados deste plantel.`)+' '+T`As relíquias e os outros plantéis ficam como estão.`,a:'reset3',b:T`Retirar todos`})},
 reset3(){const p=S.ps[S.ui.p],ro=p.ro,ex=p.extra.ro,i=S.ui.p;p.ro=[];p.extra.ro=[];sel=null;S.ui.all=1;done();toast(T`"${nomeP()}" ficou sem campeões.`,()=>{const q=S.ps[i],h=new Set(q.ro.map(KE));q.ro=[...q.ro,...ro.filter(e=>!h.has(KE(e)))];q.extra.ro=ex;S.ui.all=0})},
 addc(){S.ui.all=1;go('plantel');$('p-f').focus()},quais(b){S.ui.all=+b.dataset.v;sel=null;keep();drawRoster()},
 star(b){const n=b.dataset.n,s=+b.dataset.s,old=sel?.n,has=S.ro.some(e=>e.n==n&&e.s==s);if(!has){S.ro.push({n,s,r:1,a:0,w:0,g:0});touch();save();$('sample').hidden=true}sel=has&&sel?.n==n&&sel.s==s?null:{n,s};if(old&&old!=n)card(old);card(n);$('ch-'+slug(n))?.querySelector(`[data-act=star][data-s="${s}"]`)?.focus({preventScroll:true})},
 pset(b){const e=edita(),k=b.dataset.k;if(!e)return;e[k]=+b.dataset.v;if(k=='w')e.g=e.w?e.g||1:0;touch();save();card(e.n);$('ch-'+slug(e.n))?.querySelector(`[data-act=pset][data-k="${k}"][data-v="${b.dataset.v}"]`)?.focus({preventScroll:true})},
 fecha(){const n=sel?.n;sel=null;if(n)card(n)},
 rmv(){const e=edita();if(!e)return;S.ro=S.ro.filter(x=>x!=e);sel=null;touch();save();redraw();toast(T`${e.n} ${e.s}★ removido.`,()=>S.ro.push(e))},
 cat(b){S.ui.cat=b.dataset.c;keep();drawHome()},act(b){S.ui.act=b.dataset.a;S.ui.cap='';keep();drawHome()},cap(b){S.ui.cap=b.dataset.c;keep();drawHome()},
 openq(b){go('m-'+b.dataset.q)},back(){go('missao')},boss(b){S.ui.boss=b.dataset.b;keep();drawKeep()},
 conta(){go('dados')},async login(b){if(!DESK){keep();location.href='/auth/'+b.dataset.s+'/entrar';return}$('c-m').textContent=T`Continua no browser que se abriu.`;try{await DESK.invoke('entrar',{servico:b.dataset.s});await conta();go('plantel')}catch(e){$('c-m').textContent=trE(e)}},
 async logout(){await sync();if(S.sujo&&!S.sample){$('c-m').textContent=T`Ainda há alterações por enviar para a conta. Tenta outra vez quando tiveres ligação.`;return}try{await api('POST','sair')}catch{$('c-m').textContent=T`O servidor não respondeu. Tenta outra vez.`;return}me.conta=null;S=abre(SAMPLE());keep();say('');drawAcc();go('missao')},
 askdel(){open({type:'confirma',t:T`Apagar a conta?`,p:T`A conta e os plantéis guardados no servidor são apagados de vez, em todos os aparelhos. Os plantéis que tens neste dispositivo ficam.`,a:'delacc',b:T`Apagar conta`})},
 async delacc(){dlg.close();try{const r=await api('DELETE','conta');if(r.s!=200)throw 0;me.conta=null;delete S.acc;delete S.rev;delete S.igual;keep();say(LOCAL());drawAcc();toast(T`Conta apagada.`)}catch{$('c-m').textContent=T`Não foi possível apagar. Tenta outra vez.`}},
 async procurar(b){b.disabled=true;$('v-m').textContent=T`A procurar…`;try{const r=await DESK.invoke('procurar');if(r.nova){b.dataset.act='atualizar';b.className='go';b.textContent=T`Atualizar para a versão ${r.nova}`;$('v-m').textContent=T`Há uma versão nova. A aplicação fecha e volta a abrir já atualizada. O teu plantel fica como está.`}else $('v-m').textContent=T`Já tens a versão mais recente.`}catch(e){$('v-m').textContent=trE(e)}b.disabled=false},
 async atualizar(b){b.disabled=true;$('v-m').textContent=T`A transferir…`;try{await flush();await DESK.invoke('atualizar')}catch(e){$('v-m').textContent=trE(e);b.disabled=false}},
 async retry(){$('c-m').textContent=T`A ligar…`;await conta();fotos();if(!me)$('c-m').textContent=T`Ainda sem ligação.`},
 addr(){open({type:'relic',k:'s',c:rc||'S',n:'',x:'',s:6,r:1,i:0,e:''})},edr(b){open({type:'relic',...S.re.find(r=>r.id==b.dataset.id),old:1})},
 saver(){pull();const{type,old,...r}=D;r.s=+r.s;r.r=+r.r;r.i=+r.i;if(r.k=='b')r.p='';if(r.e)S.re.forEach(x=>{if(x.id!=r.id&&x.e==r.e)x.e=''});if(old)S.re=S.re.map(x=>x.id==r.id?r:x);else S.re.push({...r,id:uid()});touch();done();toast(T`Relíquia guardada.`)},
 dupr(){pull();const{type,old,...r}=D;S.re.push({...r,id:uid(),e:''});touch();done();toast(T`Relíquia duplicada.`)},
 delr(){const r=S.re.find(x=>x.id==D.id);if(!r)return dlg.close();S.re=S.re.filter(x=>x!=r);touch();done();toast(T`Relíquia removida.`,()=>S.re.push(r))},
 close(){dlg.close()},undo(){undo?.();undo=null;$('toast').hidden=true;save();redraw()},
 'p-c'(b){pc=pc==b.dataset.c?'':b.dataset.c;drawRoster()},'r-c'(b){rc=rc==b.dataset.c?'':b.dataset.c;drawRelics()},
 req(b){const k=cu(),r=b.dataset.r;k.r=k.r.includes(r)?k.r.filter(x=>x!=r):[...k.r,r];save();drawKeep()},
 off(b){const k=cu(),n=b.dataset.n;if(b.dataset.add)k.f.splice(k.f.indexOf(n),1);else k.off.push(n);save();drawKeep()},
 reset(){delete S.cu[S.ui.q];save();drawKeep()},
 newm(){open({type:'mission',z:5,st:[],cl:[]})},savem(){pull();const id='m'+uid(),rule={};if(D.st.length)rule.stars=D.st;if(D.cl.length)rule.cls=D.cl.join('');S.my.push({id,cat:'minha',name:D.nm.trim()||T`Missão sem nome`,boss:[],size:+D.z,rule});S.ui.cat='minha';dlg.close();save();go('m-'+id)},
 delm(){const m=mis();S.my=S.my.filter(x=>x!=m);save();go('missao');toast(T`Missão apagada.`,()=>{S.my.push(m);S.ui.q=m.id})},
 imp,async copy(){try{await navigator.clipboard.writeText($('d-t').value);toast(T`Copiado.`)}catch{$('d-t').select();toast(T`Seleciona e copia o texto.`)}}};
function drawKeep(){const op=document.querySelector('#m-out details')?.open,y=scrollY;drawMission();const d=document.querySelector('#m-out details');if(d&&op)d.open=true;scrollTo(0,y)}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.go)return go(d.go);if(d.set){pull();const v=/^\d+$/.test(d.v)?+d.v:d.v;D[d.set]=v;if(d.set=='c')D.e='';const y=dlg.scrollTop;drawDlg();dlg.scrollTop=y;dlg.querySelector(`[data-set="${d.set}"][data-v="${CSS.escape(d.v)}"]`)?.focus();return}
 if(d.multi){pull();const v=d.multi=='st'?+d.v:d.v,a=D[d.multi];D[d.multi]=a.includes(v)?a.filter(x=>x!=v):[...a,v];const nm=D.nm;drawDlg();$('n-n').value=nm;return}
 A[d.act]?.(b);if(d.set=='z'&&D.nm)$('n-n').value=D.nm});
document.addEventListener('input',ev=>{const t=ev.target;if(t.id=='p-f')drawRoster();if(t.id=='t-f'){buscaT(0);clearTimeout(buscaT.t);buscaT.t=setTimeout(mostraT,250)}if(t.id=='m-add'){const n=ALL.find(x=>x==t.value);if(n){cu().f.push(n);save();drawKeep();$('m-add')?.focus({preventScroll:true})}}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id=='p-s'||t.id=='p-o')drawRoster();if(t.id=='ling')lingua(t.value);if(t.id=='pl-s'){S.ui.p=+t.value;sel=null;undo=null;$('toast').hidden=true;S.ui.all=S.ro.length?0:1;keep();drawRoster()}if(t.id=='sig'){const e=edita();if(e){e.g=Math.min(Math.max(Math.round(+t.value)||1,1),maxS(e.s));t.value=e.g;touch();save()}}});
document.addEventListener('keydown',ev=>{if(ev.key=='Enter'&&ev.target.id=='t-f'&&achados.length){ev.preventDefault();clearTimeout(buscaT.t);qualT=ev.target.dataset.q==ev.target.value?(qualT+1)%achados.length:0;ev.target.dataset.q=ev.target.value;mostraT()}if(ev.key=='Enter'&&ev.target.id=='f-nome'){ev.preventDefault();A.grnome()}});
addEventListener('hashchange',()=>{go(location.hash.slice(1)||'missao',0)});
const ALL=[...NAMES,...Object.keys(BOSS)].sort();const dl=document.createElement('datalist');dl.id='dl';dl.innerHTML=ALL.map(n=>`<option value="${E(n)}">`).join('');document.body.append(dl);

// mensagens que vêm do programa de computador: "frase" ou "frase: pormenor"
function trE(e){e=String(e);const t=tr(e),i=e.indexOf(': ');return t!=e||i<0?t:tr(e.slice(0,i))+e.slice(i)}
// Textos fixos da página (data-t). As etiquetas HTML ficam de fora da chave, como {0}, {1}…
const FIX=[...document.querySelectorAll('[data-t]')].map(o=>{const g=[],k=o.innerHTML.trim().replace(/<[^>]+>/g,x=>'{'+(g.push(x)-1)+'}');return{o,k,g}}),FIXP=[...document.querySelectorAll('[data-tp]')].map(o=>({o,k:o.placeholder}));
function fixos(){document.documentElement.lang=LG;for(const{o,k,g}of FIX)o.innerHTML=tr(k).replace(/\{(\d+)\}/g,(_,i)=>g[i]??'');for(const{o,k}of FIXP)o.placeholder=tr(k);
 const s=$('p-s').value;$('p-s').innerHTML=opt('',T`Todas`,s)+rng(1,7).reverse().map(x=>opt(x,x+'★',s)).join('');
 $('ling').innerHTML=Object.entries(LINGUAS).map(([k,n])=>opt(k,n,LG)).join('');
 if(DESK)$('versao').innerHTML=`<h3>${T`Versão ${E(window.__QL_VERSAO__||'')}`}</h3><button data-act="procurar">${T`Procurar atualizações`}</button><p id="v-m" role="status" class="small"></p>`}
function lingua(l){LG=LINGUAS[l]?l:'en';try{localStorage.setItem('mcoc.lingua',LG)}catch{}keep();fixos();drawAcc();redraw();pilula();if(!S.sample)say(me?.conta&&!S.sujo?T`Guardado na tua conta.`:LOCAL())}
function boot(){go(location.hash.slice(1)||'missao',0)}
limpa();fixos();
boot();drawAcc();conta();fotos();
if(DESK)addEventListener('pagehide',()=>dt&&flush());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)me?sync():conta()});setInterval(()=>{if(!document.hidden&&!document.activeElement?.matches('input,textarea'))sync()},45000);
// Adicionar campeões ao plantel a partir de capturas do ecrã "My Champions". A leitura das imagens está em captura.js.
let CAP=null,caras=null,pedidoN=0,luz=null;
// PI típico de cada rank no nível máximo, sem assinatura, aferido com contas reais. Maestrias e assinatura mudam-no, por isso o rank é sempre uma estimativa.
const PIR={1:[100,190],2:[280,430,620],3:[560,850,1200,1630],4:[1230,1850,2500,3250,4080],5:[2450,3800,5200,6600,8200],6:[6500,9000,10600,12200,14000],7:[15400,19000,22800,27000,31200,35500]};
// quanto sobe o PI com a ascensão: nos 7★ são 8% por nível, nos outros há um só nível
const subida=(s,a)=>a?s==7?1+.08*a:{4:1.3,5:1.2,6:1.22}[s]||1:1;
// um 7★ rank 5 despertado chega aqui só com a assinatura, por isso abaixo disto não dá para o distinguir de um rank 6
const R5S200=44000;
function rankPI(s,pi,w,a){if(!pi)return 1;const b=pi/subida(s,a);if(s==7&&w&&b>R5S200)return 6;const v=Math.log(b/(w?(s<4?1.35:1.13):1)),L=s==7&&w?PIR[7].slice(0,5):PIR[s];let m=0;L.forEach((p,i)=>{if(Math.abs(Math.log(p)-v)<Math.abs(Math.log(L[m])-v))m=i});return m+1}
const ambiguo=e=>{const b=e.pi/subida(e.s,e.a);return e.s==7&&e.w&&!e.tocado&&!e.ja&&b>31500&&b<=R5S200};
const estima=e=>{if(!e.tocado)e.r=e.max?maxR(e.s,e.n):rankPI(e.s,e.pi,e.w,e.a)};
// Leitores em paralelo, no máximo em metade dos núcleos, para sobrar processador para o resto do aparelho.
const quantos=()=>{const n=navigator.hardwareConcurrency||2,m=navigator.deviceMemory||4,tel=!DESK&&matchMedia('(pointer:coarse)').matches;return Math.max(1,Math.min(n>>1,m<=2?1:tel?3:6))};
function leitor(){const w=new Worker(document.querySelector('script[data-captura]').dataset.captura),esp={};let n=0;
 w.onmessage=({data:d})=>{const p=esp[d.id];delete esp[d.id];d.erro?p[1](new Error(d.erro)):p[0](d.r)};
 w.onerror=e=>{w.morto=true;for(const k in esp){esp[k][1](new Error(e.message||T`O leitor de capturas parou.`));delete esp[k]}};
 w.faz=(m,t=[])=>new Promise((a,b)=>{const id=++n;esp[id]=[a,b];w.postMessage({...m,id},t)});return w}
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
// Os retratos da app servem de referência. Carregam-se só quando alguém usa as capturas.
function carregaCaras(conta){return caras??=(async()=>{if(!Object.keys(FOTOS).length)await fotos();const L=NAMES.filter(n=>FOTOS[slug(n)]),[c,x]=tela(100,100);let feitos=0,i=0;const R=[];
 const um=async()=>{while(i<L.length){const n=L[i++],im=new Image();im.crossOrigin='anonymous';const u=FB+FOTOS[slug(n)];im.src=DESK?u+(u.includes('?')?'&':'?')+'c=1':u;try{await im.decode();x.clearRect(0,0,100,100);x.drawImage(im,0,0,100,100);const d=x.getImageData(0,0,100,100);R.push({n,c:clsOf(n),w:100,h:100,d:d.data})}catch{}conta(++feitos/L.length)}};
 await Promise.all(Array.from({length:8},um));if(R.length<Math.max(50,L.length*.9))throw new Error(T`Não consegui carregar os retratos dos campeões. Confirma a ligação à internet e tenta outra vez.`);
 const w=leitor();try{return await w.faz({f:'caras',R},R.map(r=>r.d.buffer))}finally{w.terminate()}})().catch(e=>{caras=null;throw e})}
const duvida=q=>q.length<2||q[0].m>70||(q[1].m/q[0].m<1.3&&!(q[0].c!=q[1].c&&q[0].m<45));
// O que falta ler e o que já se leu ficam neste aparelho até se guardar ou descartar. Se o sistema fechar a app a meio, retoma-se daí.
const bd=f=>new Promise((a,b)=>{const o=indexedDB.open('mcoc-capturas',1);o.onupgradeneeded=()=>o.result.createObjectStore('x');o.onerror=()=>b(o.error);o.onsuccess=()=>{const t=o.result.transaction('x','readwrite'),r=f(t.objectStore('x'));t.oncomplete=()=>{o.result.close();a(r?.result)};t.onabort=()=>{o.result.close();b(t.error)}}}).catch(()=>null);
const estadoCap=c=>({pl:c.pl,L:c.L,falhas:c.falhas,passo:c.passo,total:c.total,feitas:c.feitas,tent:c.tent,fila:c.fila.map(({id,nome,rk})=>({id,nome,rk}))});
const gravaCap=(c,fim)=>{if(CAP==c&&c.solta)return bd(x=>{if(fim)x.delete('f'+fim);x.put(estadoCap(c),'estado')})};
function guardaCap(){const c=CAP;clearTimeout(guardaCap.t);guardaCap.t=setTimeout(()=>c&&gravaCap(c),400)}
// só um separador de cada vez trata das capturas guardadas
const tranca=()=>new Promise(a=>{if(!navigator.locks)return a(()=>{});navigator.locks.request('mcoc-capturas',{ifAvailable:true},l=>l?new Promise(s=>a(s)):a(null)).catch(()=>a(null))});
async function apagaCap(){const c=CAP;CAP=null;clearTimeout(guardaCap.t);luz?.release().catch(()=>{});luz=null;pilula();if(!c)return;c.leitores.forEach(w=>w.terminate());if(c.solta){await bd(x=>x.clear());c.solta()}}
const novaCap=o=>({fase:'inicio',L:[],falhas:[],erro:'',passo:0,pl:S.ui.p,fila:[],total:0,feitas:0,tent:0,rk:0,leitores:[],t:'',p:0,solta:null,...o});
const aVer=()=>dlg.open&&D?.type=='cap';
function pilula(){const c=CAP,b=$('capw');b.hidden=!c||aVer()||(c.fase=='inicio'&&!c.erro);if(b.hidden)return;const n=c.L.length;b.classList.toggle('go',c.fase=='rever');b.style.setProperty('--p',c.fase=='ler'?c.p*100+'%':'0%');
 b.textContent=c.fase=='ler'?c.t:c.fase=='rever'?n==1?T`1 campeão por confirmar. Ver lista`:T`${n} campeões por confirmar. Ver lista`:c.fase=='parada'?c.fila.length==1?T`1 captura por ler. Continuar`:T`${c.fila.length} capturas por ler. Continuar`:T`Não consegui ler as capturas. Ver`}
function diz(c,t,p){if(CAP!=c)return;c.t=t;c.p=p;if($('cap-t')&&aVer()){$('cap-t').textContent=t;$('cap-p').value=p}pilula()}
async function acende(){try{if(CAP?.fase=='ler'&&!document.hidden&&(!luz||luz.released))luz=await navigator.wakeLock?.request('screen')??null}catch{}}
document.addEventListener('visibilitychange',acende);
async function lerCapturas(fs){const im=[...fs].filter(f=>f.type.startsWith('image/')),c=CAP;if(!im.length||!c||!['inicio','rever'].includes(c.fase))return;if(!c.L.length)c.pl=S.ui.p;
 c.falhas=[];c.fila=im.map(b=>({id:++pedidoN,nome:b.name||T`Imagem colada`,b,rk:c.rk}));c.total=im.length;c.feitas=0;c.tent=0;const vai=corre(c);
 c.solta??=await tranca();if(CAP!=c)return c.solta?.();if(c.solta)await bd(x=>{for(const f of c.fila)x.put(f.b,'f'+f.id);x.put(estadoCap(c),'estado')});return vai}
// sem OffscreenCanvas (browsers antigos) a imagem abre-se na página
async function le1(w,f,c){try{return await w.faz({f:'le',b:f.b,pista:c.passo})}catch(e){if(e.message!='SEM_TELA')throw e;const b=await createImageBitmap(f.b),z=Math.min(1,2400/b.width,3600/b.height),[t,x]=tela(Math.round(b.width*z),Math.round(b.height*z));x.drawImage(b,0,0,t.width,t.height);const d=x.getImageData(0,0,t.width,t.height);return w.faz({f:'le',d,pista:c.passo},[d.data.buffer])}}
async function corre(c){c.fase='ler';c.erro='';c.t=T`A preparar os retratos`;c.p=0;if(aVer())drawDlg();pilula();acende();const conta=()=>diz(c,T`A ler capturas, ${c.feitas} de ${c.total} prontas`,.1+.9*c.feitas/c.total);
 try{const refs=await carregaCaras(p=>diz(c,T`A preparar os retratos`,p*.1));if(CAP!=c)return;conta();const livres=[...c.fila];
  const um=async()=>{let w=null;const novo=async()=>{w=leitor();c.leitores.push(w);await w.faz({f:'refs',refs})};await novo();
   while(livres.length&&CAP==c){const f=livres.shift();try{const r=await le1(w,f,c);if(CAP!=c)return;if(r.cartas.length>4)c.passo=r.passo;if(!r.cartas.length)c.falhas.push(T`${f.nome}: não encontrei cartas de campeões.`);for(const k of r.cartas)junta1(c,k,f.rk)}catch{if(CAP!=c)return;c.falhas.push(T`${f.nome}: não consegui ler a imagem.`);if(w.morto)await novo()}
    c.fila=c.fila.filter(x=>x!=f);c.feitas++;c.tent=0;conta();gravaCap(c,f.id)}
   w.terminate()};
  await Promise.all(Array.from({length:Math.min(quantos(),livres.length)},um));
 }catch(e){c.erro=e.message}
 if(CAP!=c)return;c.leitores.forEach(w=>w.terminate());c.leitores=[];c.fase=c.erro&&c.fila.length?'parada':c.L.length?'rever':'inicio';luz?.release().catch(()=>{});luz=null;gravaCap(c);if(aVer()){drawDlg();dlg.scrollTop=0}pilula()}
async function retoma(){const solta=await tranca();if(!solta)return;const e=await bd(x=>x.get('estado'));if(!e||CAP)return solta();
 const fila=[];for(const f of e.fila||[]){const b=await bd(x=>x.get('f'+f.id));if(b)fila.push({...f,b})}if(CAP)return solta();
 if(!fila.length&&!e.L?.length){await bd(x=>x.clear());return solta()}
 pedidoN=Math.max(pedidoN,0,...e.L.map(z=>z.id),...fila.map(f=>f.id));const c=CAP=novaCap({...e,fila,solta,pl:S.ps[e.pl]?e.pl:0,tent:(e.tent||0)+1});await gravaCap(c);
 // se já falhou várias vezes seguidas sem avançar, espera que a pessoa mande continuar
 if(fila.length&&c.tent<3)corre(c);else{c.fase=fila.length?'parada':'rever';pilula()}}
function junta1(c,k,rk){const[m,x]=tela(72,72);x.putImageData(new ImageData(k.f,72,72),0,0);const n=k.q[0]?.n,d=duvida(k.q)||k.c&&k.q[0].c!=k.c?'n':k.es<.6?'s':'',max=k.b==1&&k.s!=7,a=MAXA[k.s]?Math.min(Math.max(k.a,0),MAXA[k.s]):0;
 const e={id:++pedidoN,n:n||'',s:k.s,w:k.w,a,ad:a>0&&k.s==7&&!k.ac,pi:k.pi,max,r:max?maxR(k.s,n):rankPI(k.s,k.pi,k.w,a),al:k.q.slice(0,4).map(q=>q.n),d,on:!d,m:k.q[0]?.m??999,tocado:false,f:m.toDataURL('image/jpeg',.8)};
 // rank escolhido no filtro do jogo: é certo, não se estima
 if(rk)Object.assign(e,{rk,r:Math.min(rk,maxR(e.s,e.n)),tocado:true,max:false});
 // o mesmo campeão em duas capturas (as filas repetem-se ao deslizar): fica a leitura que tem o PI, ou a mais segura
 const i=c.L.findIndex(z=>z.n==e.n&&z.s==e.s&&!z.d&&!d);if(i>=0){const z=c.L[i];if(rk&&!z.rk){c.L[i]=e;jaTem(e);return}if(!!z.rk==!!rk&&(!z.tocado||rk)&&(!z.pi&&e.pi||!!z.pi==!!e.pi&&e.m<z.m))c.L[i]=e;return}c.L.push(e);jaTem(e)}
const meu=e=>S.sample?null:S.ro.find(x=>x.n==e.n&&x.s==e.s);
function jaTem(e){const x=meu(e);e.ja=!!x;if(x&&e.a>0&&!x.a&&!e.tocado){e.ja=false;e.sobe=true;estima(e);return e}if(x&&!e.tocado){e.r=e.max?Math.max(x.r,maxR(e.s,e.n)):x.r}return e}
const muda=e=>{const x=meu(e);return!x||x.r!=e.r||(e.w&&!x.w)||(e.at?e.a!=x.a:e.a>x.a)};
// a correção de um rank vale para os que têm PI igual ou mais alto (ou mais baixo), nas mesmas condições
function propaga(e){if(!e.pi)return 0;let n=0;for(const z of CAP.L){if(z==e||z.tocado||z.max||z.ja||z.s!=e.s||z.w!=e.w||z.a!=e.a||!z.pi)continue;const r=z.pi>=e.pi&&z.r<e.r||z.pi<=e.pi&&z.r>e.r?e.r:z.r;if(r!=z.r){z.r=r;n++}}return n}
const linhaCap=e=>`<li class="cap${e.on?'':' off'}" id="cap-${e.id}"><label class="cx"><input type="checkbox" data-cap="${e.id}"${e.on?' checked':''}${e.n?'':' disabled'} aria-label="${T`Adicionar ${E(e.n||'?')}`}"></label><img src="${e.f}" alt="" width="56" height="56">
<div class="cn">${e.ed?`<label>${T`Estrelas`}<select data-caps="${e.id}">${rng(1,7).map(s=>opt(s,s+'★',e.s)).join('')}</select></label><label>${T`Campeão`}<input list="dl-c" id="cap-n-${e.id}" data-capn="${e.id}" value="${E(e.n)}" autocomplete="off"></label>${e.al.length?`<span class="row">${e.al.map(n=>`<button data-act="capes" data-i="${e.id}" data-n="${E(n)}">${E(n)}</button>`).join('')}</span>`:''}`:`<b>${E(e.n||T`Não reconheci`)}</b><span class="small dim">${e.s}★${e.w?', '+T`despertado`:''}${e.a?', '+(e.s==7?T`ascensão ${e.a}`:T`ascendido`):''}${e.pi?`, PI ${e.pi.toLocaleString('en-US')}`:''}</span>${e.d?`<span class="small av">${e.d=='s'?T`Confirma as estrelas`:T`Confirma se é este campeão`}</span>`:''}${e.ad?`<span class="small av">${T`Confirma o nível da ascensão`}</span>`:''}${ambiguo(e)?`<span class="small av">${T`Com este PI tanto pode ser rank 5 como 6`}</span>`:''}<button class="x" data-act="capn" data-i="${e.id}">${T`Corrigir`}</button>`}</div>
<div class="cr">${e.s==7||e.ed&&MAXA[e.s]?`<label>${T`Ascensão`}<select data-capa="${e.id}">${rng(0,MAXA[e.s]).map(a=>opt(a,a?e.s==7?T`Nível ${a}`:T`Ascendido`:T`Sem ascensão`,e.a)).join('')}</select></label>`:''}<span class="small dim">${e.rk&&e.r==Math.min(e.rk,maxR(e.s,e.n))?T`Rank do filtro`:e.max?T`Rank máximo`:e.ja&&!e.tocado?T`Rank que já tinhas`:e.tocado?'Rank':e.pi?T`Rank estimado`:T`Sem PI à vista, escolhe o rank`}</span><div class="seg" role="group" aria-label="${T`Rank de ${E(e.n)}`}">${rng(1,maxR(e.s,e.n)).map(r=>`<button data-act="capr" data-i="${e.id}" data-v="${r}" aria-pressed="${e.r==r}">${r}</button>`).join('')}</div></div></li>`;
function contaCap(){const n=CAP.L.filter(e=>e.on&&muda(e)).length;return[n,n?n==1?T`Guardar 1 campeão`:T`Guardar ${n} campeões`:T`Nada para guardar`]}
function desenhaCap(){const c=CAP;if(c.fase=='ler')return`<h2 id="dlg-h">${T`Adicionar por capturas`}</h2><p id="cap-t" role="status" style="margin:16px 0 8px">${E(c.t)}</p><progress id="cap-p" max="1" value="${c.p}" aria-labelledby="cap-t"></progress><p class="small dim" style="margin-top:14px">${T`Podes fechar esta janela e continuar a usar a app. Se saíres da app, a leitura pode parar, e continua quando voltares.`}</p><div class="row" style="margin-top:20px"><button class="go" data-act="close">${T`Continuar a usar a app`}</button><button data-act="capx">${T`Cancelar leitura`}</button></div>`;
 const falhas=(c.erro?`<p class="av" role="alert">${E(c.erro)}</p>`:'')+(c.falhas.length?`<ul class="small av">${c.falhas.map(f=>`<li>${E(f)}</li>`).join('')}</ul>`:''),escolhe=(t,go)=>`<label class="btn${go?' go':''}">${t}<input type="file" id="cap-f" accept="image/*" multiple></label>`;
 if(c.fase=='parada')return`<h2 id="dlg-h">${c.fila.length==1?T`1 captura por ler`:T`${c.fila.length} capturas por ler`}</h2><p style="margin:12px 0">${T`A leitura ficou a meio.`}</p>${falhas}<div class="row" style="margin-top:20px"><button class="go" data-act="capcont">${T`Continuar`}</button><button data-act="capx">${T`Descartar`}</button></div>`;
 if(c.fase=='inicio')return`<h2 id="dlg-h">${T`Adicionar por capturas`}</h2><ol class="passos"><li>${T`No jogo, abre <b>My Champions</b> e escolhe um rank no filtro. As cartas não mostram o rank, e assim fica certo.`}</li><li>${T`Tira uma captura do ecrã, desliza até às cartas seguintes e repete. O PI, o número por baixo do nome, tem de estar visível.`}</li><li>${T`Diz aqui que rank escolheste e junta as capturas dele. Para os outros ranks, usa depois "Juntar mais".`}</li></ol>${falhas}
 <fieldset><legend>${T`Rank escolhido no filtro do jogo`}</legend><div class="seg" id="cap-rk">${rng(0,6).map(r=>`<button data-act="caprk" data-v="${r}" aria-pressed="${c.rk==r}">${r||T`Não filtrei`}</button>`).join('')}</div><p class="small dim" style="margin-top:6px">${c.rk?T`Todos os campeões destas capturas entram com rank ${c.rk}.`:T`Sem filtro, o rank é estimado pelo PI e pode falhar.`}</p></fieldset>
 <div class="solta" style="margin-top:16px">${escolhe(T`Escolher capturas`,1)}<span class="small dim">${T`Também podes arrastá-las para aqui ou colá-las com Ctrl+V.`}</span></div><p class="small dim" style="margin:14px 0">${T`As capturas são lidas neste aparelho e não são enviadas a ninguém. Ficam guardadas nele só até serem lidas. Os campeões entram em "${E(nomeP(c.L.length?c.pl:S.ui.p))}", e vês a lista antes de guardar.`}</p><div class="row">${c.L.length?`<button data-act="capvolta">${T`Voltar à lista`}</button>`:`<button data-act="close">${T`Cancelar`}</button>`}</div>`;
 const ord=(a,b)=>b.s-a.s||b.pi-a.pi||a.n.localeCompare(b.n),d=c.L.filter(e=>e.d||!e.n).sort(ord),iguais=c.L.filter(e=>!e.d&&e.n&&e.ja&&!muda(e)&&(!e.tocado||e.rk)),resto=c.L.filter(e=>!d.includes(e)&&!iguais.includes(e)).sort(ord),[n,bt]=contaCap();
 const grupos=[...new Set(resto.map(e=>e.s))].map(s=>{const g=resto.filter(e=>e.s==s);return`<section><div class="head"><h3>${s}★ <span class="dim">${g.length}</span></h3><div class="seg" role="group" aria-label="${T`Rank de todos os ${s}★`}"><span class="small dim">${T`Todos no rank`}</span>${rng(1,MAXR[s]).map(r=>`<button data-act="capt" data-s="${s}" data-v="${r}">${r}</button>`).join('')}</div></div><ul class="caps">${g.map(linhaCap).join('')}</ul></section>`}).join('');
 return`<h2 id="dlg-h">${c.L.length==1?T`1 campeão encontrado`:T`${c.L.length} campeões encontrados`}</h2>${c.L.some(e=>!e.rk)?`<p class="small" style="margin:8px 0">${T`O jogo não mostra o rank nestas cartas. Onde diz "estimado", calculei-o pelo PI, por isso confirma-o. Se corrigires um, acerto também os que têm PI acima ou abaixo dele. Para teres o rank certo, filtra por rank no jogo antes de tirares as capturas.`}</p>`:''}${falhas}
 ${d.length?`<section><h3>${T`Por confirmar`} <span class="dim">${d.length}</span></h3><ul class="caps">${d.map(linhaCap).join('')}</ul></section>`:''}${grupos}${iguais.length?`<details><summary>${T`${iguais.length} já no plantel, sem alterações`}</summary><p class="small dim">${E(iguais.map(e=>`${e.n} ${e.s}★`).join(', '))}</p></details>`:''}
 <div class="barra"><button class="go" id="cap-ok" data-act="capok"${n?'':' disabled'}>${bt}</button><button data-act="capmais">${T`Juntar mais`}</button><button data-act="capx">${T`Descartar`}</button></div>`}
function refazCap(){guardaCap();const y=dlg.scrollTop;drawDlg();dlg.scrollTop=y}
const umaCap=i=>CAP?.L.find(e=>e.id==i);
function botaoCap(){guardaCap();const[n,t]=contaCap();$('cap-ok').textContent=t;$('cap-ok').disabled=!n}
function nomeCap(e,n){e.n=n;e.d='';e.ed=false;e.on=true;e.ja=false;const o=CAP.L.find(z=>z!=e&&!z.d&&z.n==n&&z.s==e.s);if(o)CAP.L=CAP.L.filter(z=>z!=o);estima(e);jaTem(e);refazCap();$('cap-'+e.id)?.scrollIntoView({block:'nearest'})}
Object.assign(A,{
 porcap(){const c=CAP??=novaCap();if(c.fase!='inicio'&&S.ui.p!=c.pl){S.ui.p=c.pl;sel=null;keep();redraw()}c.L.forEach(jaTem);dlg.classList.add('largo');open({type:'cap'});pilula()},
 caprk(b){CAP.rk=+b.dataset.v;refazCap();dlg.querySelector(`[data-act=caprk][data-v="${CAP.rk}"]`).focus({preventScroll:true})},capmais(){CAP.fase='inicio';CAP.rk=0;CAP.falhas=[];drawDlg();dlg.scrollTop=0},capvolta(){CAP.fase='rever';drawDlg();dlg.scrollTop=0},
 capx(){apagaCap();dlg.close()},capcont(){CAP.tent=0;corre(CAP)},
 capn(b){const e=umaCap(b.dataset.i);e.ed=true;refazCap();$('cap-n-'+e.id).select()},
 'capes'(b){nomeCap(umaCap(b.dataset.i),b.dataset.n)},
 capr(b){const e=umaCap(b.dataset.i);e.r=+b.dataset.v;e.tocado=true;e.max=false;if(e.n&&!e.d)e.on=true;const n=propaga(e);refazCap();$('cap-'+e.id)?.querySelector(`[data-act=capr][data-v="${e.r}"]`)?.focus({preventScroll:true});if(n)$('cap-'+e.id).querySelector('.cr .small').textContent=T`Acertei mais ${n}`},
 capt(b){for(const e of CAP.L)if(e.s==+b.dataset.s&&!e.d&&e.n){e.r=+b.dataset.v;e.tocado=true;e.max=false}refazCap()},
 capok(){const L=CAP.L.filter(e=>e.on&&e.n&&muda(e)),i=S.ui.p,antes=S.ro.map(e=>({...e})),era=S.sample,re=S.re;apagaCap();if(era){S.ro=[];S.re=[]}touch();let novos=0;
  for(const e of L){const x=S.ro.find(z=>z.n==e.n&&z.s==e.s);if(x){x.r=e.r;if(e.w&&!x.w){x.w=1;x.g=1}x.a=e.at?e.a:Math.max(x.a,e.a)}else{novos++;S.ro.push({n:e.n,s:e.s,r:e.r,a:e.a,w:e.w,g:e.w?1:0})}}
  sel=null;S.ui.all=0;const nv=new Set(L.map(KE)),t=[novos?novos==1?T`1 adicionado`:T`${novos} adicionados`:'',L.length-novos?L.length-novos==1?T`1 atualizado`:T`${L.length-novos} atualizados`:''].filter(Boolean).join(', ');done();
  toast(t+'.',()=>{const p=S.ps[i],h=new Map(antes.map(e=>[KE(e),e]));if(era){p.ro=antes;p.re=re;S.sample=era;return}p.ro=p.ro.filter(e=>!nv.has(KE(e))||h.has(KE(e))).map(e=>nv.has(KE(e))?h.get(KE(e)):e)})}
});
dlg.addEventListener('close',()=>{dlg.classList.remove('largo');if(CAP?.fase=='inicio'){if(CAP.L.length)CAP.fase='rever';else return apagaCap()}pilula()});
dlg.addEventListener('change',ev=>{const t=ev.target;if(t.id=='cap-f')return void lerCapturas(t.files);if(t.dataset.capa){const e=umaCap(t.dataset.capa);e.a=+t.value;e.at=true;e.ad=false;if(!e.ja)estima(e);refazCap();$('cap-'+e.id)?.querySelector('[data-capa]')?.focus({preventScroll:true});return}if(t.dataset.caps){const e=umaCap(t.dataset.caps);e.s=+t.value;e.a=Math.min(e.a,MAXA[e.s]);e.tocado=false;return nomeCap(e,e.n)}if(t.dataset.capn){const n=NAMES.find(x=>norm(x)==norm(t.value));if(n)nomeCap(umaCap(t.dataset.capn),n);return}if(t.dataset.cap){const e=umaCap(t.dataset.cap);e.on=t.checked;if(e.on&&e.d){e.d='';jaTem(e)}$('cap-'+e.id).classList.toggle('off',!e.on);botaoCap()}});
dlg.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.capn){const e=umaCap(t.dataset.capn),n=NAMES.find(x=>norm(x)==norm(t.value));if(n&&n!=e.n&&(ev.inputType=='insertReplacementText'||!NAMES.some(x=>x!=n&&norm(x).startsWith(norm(n)))))nomeCap(e,n)}});
document.addEventListener('paste',ev=>{if(!aVer())return;const f=[...ev.clipboardData.files];if(f.length){ev.preventDefault();lerCapturas(f)}});
for(const t of['dragover','drop'])document.addEventListener(t,ev=>{if(!ev.dataTransfer?.types.includes('Files'))return;ev.preventDefault();if(t=='drop'&&aVer())lerCapturas(ev.dataTransfer.files)});
retoma();
{const d=document.createElement('datalist');d.id='dl-c';d.innerHTML=NAMES.map(n=>`<option value="${E(n)}">`).join('');document.body.append(d)}
window.__t={fit,get CAP(){return CAP},bestTeam,get S(){return S},MS,CH,go};
}
