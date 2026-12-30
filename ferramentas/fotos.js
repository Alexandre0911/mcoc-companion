// Atualiza web/fotos/lista.js com as imagens que estiverem na pasta. Correr: node ferramentas/fotos.js
// O nome do ficheiro é o do campeão, em minúsculas e com hífens: doctor-doom.webp, storm-pyramid-x.webp
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../web/fotos');
const lista = Object.fromEntries(fs.readdirSync(dir).filter(f => /^[a-z0-9-]+\.(webp|png|jpg)$/.test(f)).sort().map(f => [f.replace(/\.\w+$/, ''), f]));
fs.writeFileSync(path.join(dir, 'lista.js'), 'const FOTOS=' + JSON.stringify(lista) + ';\n');
const raw = new Function(fs.readFileSync(path.join(__dirname, '../web/dados.js'), 'utf8') + ';return RAW+"\\n"+Object.keys(BOSS).join("\\n")')();
const slugs = new Set(raw.split('\n').map(l => l.split('|')[0].normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')));
console.log(Object.keys(lista).length, 'imagens. Sem campeão correspondente:', Object.keys(lista).filter(s => !slugs.has(s)).join(', ') || 'nenhuma');
