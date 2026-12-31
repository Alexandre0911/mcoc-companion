// Traz os retratos dos campeões para web/fotos/ e atualiza a lista. Precisa de Node 18 ou mais recente, sem instalar mais nada.
//   node ferramentas/fotos.js            traz os que faltam, da Marvel Contest of Champions Wiki
//   node ferramentas/fotos.js --lista    só atualiza a lista com o que já está na pasta
// Podes pôr imagens tuas na pasta: doctor-doom.png, storm-pyramid-x.webp. Nunca são substituídas.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '../web/fotos'), WIKI = process.env.WIKI || 'https://marvel-contestofchampions.fandom.com';
const ANFITRIAO = process.env.WIKI ? new URL(WIKI).host : 'static.wikia.nocookie.net', MAX = 1024 * 1024;
const UA = { 'user-agent': 'QuemLevo/0.3 (https://github.com/Alexandre0911/mcoc-companion)' };
const slug = n => n.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pausa = ms => new Promise(r => setTimeout(r, ms));
const tipo = b => b.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpg' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null;
const tem = () => Object.fromEntries(fs.readdirSync(DIR).filter(f => /^[a-z0-9-]+\.(webp|png|jpg)$/.test(f)).sort().map(f => [f.replace(/\.\w+$/, ''), f]));
function lista() { const l = tem(); fs.writeFileSync(path.join(DIR, 'lista.json'), JSON.stringify(l) + '\n'); return Object.keys(l).length; }

async function pedir(url, n = 3) {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) }); if (r.ok) return r; if (r.status < 500 && r.status !== 429) throw Object.assign(new Error('HTTP ' + r.status), { fim: 1 }); throw new Error('HTTP ' + r.status); }
    catch (e) { if (e.fim || i === n) throw e; await pausa(2000 * i); }
  }
}
async function main() {
  fs.mkdirSync(DIR, { recursive: true });
  const nomes = new Function(fs.readFileSync(path.join(__dirname, '../web/dados.js'), 'utf8') + ';return [...RAW.split("\\n").map(l=>l.split("|")[0]),...Object.keys(BOSS)]')();
  if (!process.argv.includes('--lista')) {
    const ja = tem(), falta = [...new Set(nomes)].filter(n => !ja[slug(n)]), sem = []; let ok = 0;
    console.log(`${falta.length} retratos por trazer.`);
    for (let i = 0; i < falta.length; i += 40) {
      const b = falta.slice(i, i + 40), q = new URLSearchParams({ format: 'json', formatversion: 2, action: 'query', redirects: 1, prop: 'imageinfo', iiprop: 'url', iiurlwidth: 200, titles: b.map(n => `File:${n} portrait.png`).join('|') });
      const j = (await (await pedir(`${WIKI}/api.php?${q}`)).json()).query, vai = {};
      for (const x of [...(j.normalized || []), ...(j.redirects || [])]) vai[x.from] = x.to;
      const url = Object.fromEntries(j.pages.filter(p => p.imageinfo).map(p => [p.title, p.imageinfo[0].thumburl || p.imageinfo[0].url]));
      for (const n of b) {
        let t = `File:${n} portrait.png`; for (let k = 0; k < 3 && vai[t]; k++) t = vai[t];
        try {
          if (!url[t]) throw new Error('não existe na wiki');
          if (new URL(url[t]).host !== ANFITRIAO) throw new Error('endereço inesperado');
          const d = Buffer.from(await (await pedir(url[t])).arrayBuffer()), ext = tipo(d);
          if (!ext || d.length > MAX) throw new Error('não é uma imagem válida');
          const f = path.join(DIR, `${slug(n)}.${ext}`); fs.writeFileSync(f + '.tmp', d); fs.renameSync(f + '.tmp', f);
          if (++ok % 25 === 0) console.log(`${ok} de ${falta.length}`);
        } catch (e) { sem.push(`${n} (${e.message})`); }
        await pausa(process.env.WIKI ? 0 : 150);
      }
    }
    console.log(`${ok} retratos guardados.`); if (sem.length) console.log(`Sem retrato, ficam com o emblema: ${sem.join(', ')}`);
  }
  console.log(`${lista()} imagens na lista.`);
}
main().catch(e => { lista(); console.error('Parou a meio: ' + e.message + '. Corre outra vez para continuar.'); process.exit(1); });
