# MCOC Companion App

Aplicação para jogadores de Marvel Contest of Champions. Registas o teu plantel e as tuas relíquias, escolhes uma missão e a app diz-te quem levar e porquê.

- **Plantel:** campeões de 1★ a 7★, com várias versões do mesmo campeão, rank (com os limites de cada raridade), ascensão e assinatura.
- **Relíquias:** Battlecast e Statcast. A mesma estátua com runas diferentes conta como outra relíquia.
- **Missões:** história até ao Epílogo, desafios da Carina, missões especiais, eventos, Sieges, modos de aliança e missões criadas por ti.

## Usar

- **Telemóvel ou computador, no browser:** <https://mcoc.coraminegaol.eu>
- **Windows 10 e 11:** descarrega o [MCOC-Companion-App-Setup.exe](https://github.com/Alexandre0911/mcoc-companion/releases). As versões seguintes instalam-se em Dados, no botão "Procurar atualizações".

## Pastas

| Pasta | Conteúdo |
|---|---|
| `web/` | A aplicação: `app.js` tem a interface e o motor, `dados.js` tem os dados do jogo, `captura.js` lê as capturas do ecrã |
| `servidor/` | Contas com Google ou Discord e plantel sincronizado. [Como instalar](servidor/README.md) |
| `desktop/` | Versão para computador em Rust, com Tauri 2 |
| `testes/` | Verificação dos dados e medição de memória |

## Correr

**Com contas:** `docker compose up -d --build`, depois de seguires o [guia do servidor](servidor/README.md).

**Só a web, sem contas:** serve a pasta `web/`, por exemplo com `python3 -m http.server -d web`, e abre `http://localhost:8000`.

**Computador:** com o [Rust](https://rustup.rs) instalado:

```
cd desktop/src-tauri
cargo test --release
cargo build --release --features custom-protocol
```

O endereço do servidor vai dentro da aplicação: escreve-o em `desktop/src-tauri/servidor.txt` antes de compilar. Quem a instala nunca o vê.

A compilação copia a interface de `web/`, por isso só se edita lá. O instalador para Windows faz-se com o NSIS: põe `mcoc-companion.exe` em `desktop/instalador/`, junto com `WebView2Loader.dll`, e corre `makensis -DVERSAO=x.y.z instalador.nsi`. A DLL só existe quando se compila para `x86_64-pc-windows-gnu`. Com o compilador da Microsoft não é precisa: retira as linhas dela do `instalador.nsi`.

**Atualizações:** o botão "Procurar atualizações" vê a release com o número mais alto deste repositório, incluindo as pre-releases. Para lançar uma versão nova, sobe `version` em `desktop/src-tauri/Cargo.toml`, compila, faz o instalador com o mesmo número e cria uma release `vX.Y.Z` com o `MCOC-Companion-App-Setup.exe`. A aplicação só aceita ficheiros dessas releases e confere o SHA-256 que o GitHub indica.

**Adicionar por capturas:** lê-se o ecrã "My Champions" do jogo no próprio aparelho, sem enviar a imagem. O campeão é reconhecido pelo retrato, por comparação com os de `/fotos`, e um campeão sem retrato não é reconhecido. As estrelas, o despertar, a ascensão e o PI leem-se da carta. O rank não aparece na carta: é estimado pelo PI, com a tabela `PIR` de `app.js`, exceto quando a carta mostra que já está no máximo. Nos 7★ conta-se com o nível da ascensão (8% por nível), e um rank 5 com assinatura alta tem o PI de um rank 6, por isso pede-se confirmação.

**Línguas:** a frase em português é a chave. No código escreve-se ``T`Guardar ${n} campeões` ``, e as traduções ficam em `web/linguas.js`. Para juntar uma língua, acrescenta-a a `LINGUAS` e uma tradução a cada linha.

**Testes:** `node testes/linguas.js`, `node testes/dados.js` e `python3 testes/memoria.py`.

## Onde fica o plantel

- Web: no browser, em `localStorage`.
- Computador: em `%APPDATA%\pt.quemlevo.app\plantel.json`, com a cópia anterior em `plantel.bak`.

Com o servidor a correr e sessão iniciada, o plantel fica também na conta e aparece em todos os aparelhos.

## Fotos dos campeões

Os retratos não vão no repositório. Põe-nos na pasta [`retratos/`](retratos/LEIA-ME.md) do servidor, com o nome do campeão, e aparecem no minuto seguinte. Sem retrato, o campeão aparece com um emblema na cor da classe. A versão para computador usa os retratos do servidor.

As imagens pertencem à Kabam e à Marvel. Este projeto não tem fins lucrativos, e deve continuar assim enquanto as usar.

## Fontes dos dados

- Campeões, etiquetas e história: [Marvel Contest of Champions Wiki](https://marvel-contestofchampions.fandom.com), sob licença CC BY-SA.
- Tiers de ataque: [Seatin, dezembro de 2026](https://docs.google.com/spreadsheets/d/1RoclAXC-5Ap5lmCsJJTuRWlfjNfwrbTkiLTPEZGgaQQ/edit).
- Counters: [lista da comunidade no fórum oficial](https://forums.playcontestofchampions.com/en/discussion/400109/act-8-crucible-counters-list/p2), [MCOC Guide Blog](https://www.mcocguideblog.com/2022/04/mcoc-act-7-book-2-chapter-3-easy-path.html) e [MCOCHUB](https://mcochub.insaneskull.com).
- Relíquias: [Kabam](https://playcontestofchampions.com/news/dev-diary-statcast-relics/), [Krain & Mirtle](https://krain-mirtle.ru/en/relics) e [MCOC Scout](https://mcocscout.com/relics).
- Fontes Saira e Saira Condensed: SIL Open Font License, em `web/fonts/`.

Projeto de fãs, sem ligação à Kabam nem à Marvel. As imagens e os nomes dos campeões pertencem à Kabam e à Marvel.
