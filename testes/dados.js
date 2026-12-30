// Confirma que todos os nomes em web/dados.js existem. Correr: node testes/dados.js
const fs=require('fs');const D=new Function(fs.readFileSync(require('path').join(__dirname,'../web/dados.js'),'utf8')+';return{RAW,TIERS,BOSS,EVADE,COUNTERS,STORY,PATHS,OTHER,STAT,BATTLE,PAIR}')();
const N=new Set(D.RAW.split('\n').map(l=>l.split('|')[0]));const K=n=>N.has(n)||n in D.BOSS;const bad=[];
const seen={};for(const t in D.TIERS)D.TIERS[t].split(';').forEach(x=>{const n=x.replace(/[*!]/g,'');if(!N.has(n))bad.push('tier '+n);if(seen[n])bad.push('dup '+n);seen[n]=1});
D.COUNTERS.forEach(([s,d,c])=>{if(!K(d))bad.push('def '+d);c.split(';').forEach(x=>{if(x[0]!='@'&&!N.has(x))bad.push('cnt '+x)})});
let q=0;for(const a in D.STORY)D.STORY[a][1].split('\n').forEach(l=>{const m=l.match(/^(\S+) (.*?) \((.*)\)$/);q++;m[3].split(/, (?![^(]*\))/).forEach(b=>{if(!K(b))bad.push(m[1]+' '+b)})});
for(const p in D.PATHS)D.PATHS[p].split(';').forEach(b=>K(b)||bad.push(p+' '+b));D.OTHER.forEach(o=>[...o.boss,...(o.rule?.names||[])].forEach(b=>K(b)||bad.push(o.id+b)));
D.EVADE.forEach(b=>K(b)||bad.push('ev'+b));D.PAIR.split('\n').forEach(l=>K(l.split('|')[0])||bad.push(l));
console.log(N.size,'campeões',q,'missões','sem tier:',[...N].filter(n=>!seen[n]).join('; '),'| erros:',bad)
if(bad.length)process.exit(1);
