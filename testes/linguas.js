// Confirma que todos os textos da app têm tradução, com os mesmos valores e etiquetas. Correr: node testes/linguas.js
const fs=require('fs'),R=require('path').join(__dirname,'../web/');const s=fs.readFileSync(R+'app.js','utf8'),K=new Map;
function lit(i){ // i logo a seguir a T`
 let k='',n=0;for(;;){const c=s[i];if(c=='`')return[k,i+1];if(c=='\\'){k+=s[i+1];i+=2;continue}if(c=='$'&&s[i+1]=='{'){let d=1;i+=2;while(d){const x=s[i];if(x=='`'){i=lit(i+1)[1];continue}if(x=="'"||x=='"'){let j=i+1;while(s[j]!=x){if(s[j]=='\\')j++;j++}i=j+1;continue}if(x=='{')d++;if(x=='}')d--;i++}k+='{'+(n++)+'}';continue}k+=c;i++}}
const re=/(?<![\w$])T`/g;let m;while(m=re.exec(s)){K.set(lit(m.index+2)[0],'app')}
const h=fs.readFileSync(R+'index.html','utf8');for(const x of h.matchAll(/<(\w+)[^>]*\sdata-t(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)){let n=0;K.set(x[2].trim().replace(/<[^>]+>/g,()=>'{'+(n++)+'}'),'html')}for(const x of h.matchAll(/placeholder="([^"]+)"[^>]*data-tp/g))K.set(x[1],'html');
const A=new Function(s.slice(s.indexOf('const IMN='),s.indexOf('const util='))+';return[IMN,UTN]')();for(const o of A)for(const v of Object.values(o))K.set(v,'dados');K.set('Classe desconhecida','dados');
const D=new Function(fs.readFileSync(R+'dados.js','utf8')+';return{STORY,OTHER,TIPS}')();for(const v of Object.values(D.TIPS))K.set(v,'dica');for(const o of D.OTHER)if(o.sub)K.set(o.sub,'sub');K.set('Epílogo','dados');
const c=s.match(/const CATS=\{(.*?)\};/)[1];for(const x of c.matchAll(/'([^']+)'/g))K.set(x[1],'dados');
for(const x of['O servidor não respondeu.','As contas ainda não estão disponíveis nesta versão.','O login expirou. Tenta outra vez.','O login foi cancelado ou demorou demasiado.','A resposta do GitHub não faz sentido.','A versão nova ainda não está pronta. Tenta mais tarde.','Não consegui chegar ao GitHub. Vê a ligação à internet.','A transferência foi interrompida.','O ficheiro é maior do que devia.','A transferência falhou. Tenta mais tarde.','O ficheiro chegou diferente do original e não foi instalado.','O GitHub não respondeu. Tenta mais tarde.','As atualizações automáticas só funcionam no Windows.','Já tens a versão mais recente.','Não consegui abrir o instalador'])K.set(x,'rust');K.set('Torre de evento','dados');
const{LINGUAS,TXT}=new Function(fs.readFileSync(R+'linguas.js','utf8')+';return{LINGUAS,TXT}')(),L=Object.keys(LINGUAS).slice(1),mau=[];
const marcas=t=>(t.match(/\{\d\}|<[^>]+>/g)||[]).sort().join();
for(const k of K.keys()){if(!TXT[k])mau.push('falta: '+k);else L.forEach((l,i)=>{const t=TXT[k][i];if(!t)mau.push(l+' sem: '+k);else if(marcas(t)!=marcas(k))mau.push(l+' com valores trocados: '+k)})}
for(const k in TXT)if(!K.has(k))mau.push('já não se usa: '+k);
console.log(K.size,'textos em',L.length+1,'línguas | erros:',mau);if(mau.length)process.exit(1);
