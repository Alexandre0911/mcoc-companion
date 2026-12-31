# Servidor

Entrega a aplicação web e guarda o plantel de cada conta. É um só programa em Rust com uma base de dados SQLite.

Guarda apenas o número da conta no Google ou no Discord, as sessões e o plantel. Não pede nome, email nem palavra-passe.

## 1. Criar os logins

Troca `https://mcoc.exemplo.pt` pelo teu endereço. Podes ativar só um dos dois.

**Discord**, em <https://discord.com/developers/applications>:
1. New Application, e depois OAuth2.
2. Em Redirects, acrescenta `https://mcoc.exemplo.pt/auth/discord/volta`.
3. Copia o Client ID e o Client Secret.

**Google**, em <https://console.cloud.google.com/auth/clients>:
1. Cria um projeto e configura o ecrã de consentimento, com público externo.
2. Cria um cliente OAuth do tipo Web application.
3. Em Authorized redirect URIs, acrescenta `https://mcoc.exemplo.pt/auth/google/volta`.
4. Copia o Client ID e o Client Secret.
5. Passa a aplicação de teste para produção. Em teste, só entram as pessoas que lá indicares.

## 2. Pôr a correr

Precisas de Docker num sistema de 64 bits. No Windows, com o Docker Desktop aberto, abre o PowerShell na pasta onde queres guardar o projeto:

```
git clone https://github.com/Alexandre0911/mcoc-companion
cd mcoc-companion
copy servidor\.env.exemplo servidor\.env
notepad servidor\.env
docker compose up -d --build
docker compose logs
```

Em Linux, troca `copy` por `cp`, `notepad` por `nano` e `\` por `/`.

No bloco de notas, preenche o endereço, os IDs e os segredos, e guarda. A primeira compilação demora alguns minutos. Confirma em <http://localhost:8080>. O login só funciona pelo endereço público.

Se a porta 8080 já estiver ocupada, cria um ficheiro `.env` na raiz do projeto com `PORTA_LOCAL=8090` e repete o `docker compose up -d`.

Para o servidor voltar sozinho quando ligas o PC, ativa no Docker Desktop a opção de arrancar ao iniciar sessão. Com o PC desligado ou suspenso, a aplicação web e as contas ficam em baixo.

Os retratos dos campeões vão para a pasta [`retratos/`](../retratos/LEIA-ME.md), na raiz do projeto. Aparecem no minuto seguinte, sem reiniciar.

## 3. Ligar ao Cloudflare

No Cloudflare Tunnel, acrescenta um Public Hostname com o teu endereço, do tipo HTTP.

- `cloudflared` instalado no próprio computador: aponta para `localhost:8080`.
- `cloudflared` num contentor do Docker Desktop: aponta para `host.docker.internal:8080`.

## Manter

| Tarefa | Comando |
|---|---|
| Atualizar | `git pull && docker compose up -d --build` |
| Fazer cópia | `docker compose exec quem-levo quem-levo-servidor copia /dados/copia.sqlite` |
| Trazer a cópia para fora | `docker compose cp quem-levo:/dados/copia.sqlite .` |

A cópia falha se o ficheiro de destino já existir, para não apagar uma anterior.

## Mudar para um VPS

Segue o passo 2 no VPS e desliga o servidor antigo. Depois repõe a cópia antes de arrancar:

```
docker compose create
docker compose cp copia.sqlite quem-levo:/dados/quemlevo.sqlite
docker compose run --rm --user 0 --cap-add CHOWN --entrypoint chown quem-levo 10001:10001 /dados/quemlevo.sqlite
docker compose up -d
```

Por fim, aponta o Cloudflare para o VPS. O endereço mantém-se, por isso os logins continuam a funcionar.

**Limite:** corre uma só cópia do servidor de cada vez, porque a base de dados é um ficheiro. Para ter várias ao mesmo tempo é preciso trocar o SQLite por PostgreSQL. Essa parte está toda em `src/db.rs`.

## Sem Docker

`cargo run --release`, com as mesmas variáveis. Para testar no teu computador: `ENDERECO=http://localhost:8080`.
