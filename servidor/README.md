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

Precisas de Docker e de um sistema de 64 bits.

```
git clone https://github.com/Alexandre0911/mcoc-companion
cd mcoc-companion
cp servidor/.env.exemplo servidor/.env
nano servidor/.env
docker run --rm -u "$(id -u):$(id -g)" -v "$PWD":/app -w /app node:22-alpine node ferramentas/fotos.js
docker compose up -d --build
docker compose logs
```

A linha do `node` traz os retratos dos campeões. Repete-a, e depois a seguinte, quando saírem campeões novos.

No Raspberry, a primeira compilação demora. As seguintes só repetem o que mudou.

## 3. Ligar ao Cloudflare

No Cloudflare Tunnel, acrescenta um Public Hostname com o teu endereço e aponta-o para `http://localhost:8080`.

Se o `cloudflared` também correr em Docker, `localhost` é o próprio contentor dele. Põe os dois na mesma rede e aponta para `http://quem-levo:8080`.

Se o `cloudflared` correr noutro computador da tua rede, escreve `ESCUTA=0.0.0.0` num ficheiro `.env` na raiz do projeto, corre `docker compose up -d` e aponta para `http://IP-DO-SERVIDOR:8080`. Não abras essa porta no router.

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
