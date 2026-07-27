# Req Modeler

Ferramenta local para levantamento de requisitos e modelagem de indicadores: cadastro de projetos (com integrantes), sistemas/tabelas de origem, indicadores (tipo, status, prontidão, dependências) com timeline de comentários, visão em diagrama e exportação em HTML.

Roda como um único processo (backend FastAPI servindo a API e o frontend já compilado). Três formas de rodar:

- **Nativo, sem Docker** (SQLite) — veja [Como rodar](#como-rodar).
- **Local com Docker** (Postgres) — veja [Rodar localmente com Docker](#rodar-localmente-com-docker-postgres).
- **Hospedado no Render** (Postgres gerenciado no Neon), pra acessar só com um link, sem instalar nada — veja [Deploy no Render](#deploy-no-render).
- **Hospedado no Databricks Apps** (Postgres gerenciado no Lakebase), quando só essa plataforma está disponível — veja [Deploy no Databricks Apps](#deploy-no-databricks-apps).

## Pré-requisitos

- Python 3.12+
- Node.js 18+

## Como rodar

Dê dois cliques em [`iniciar.bat`](iniciar.bat) (ou rode-o pelo terminal). Na primeira execução ele:

1. Cria um ambiente virtual Python em `backend\.venv` e instala as dependências.
2. Compila o frontend (`npm install` + `npm run build`), se ainda não tiver sido compilado.
3. Sobe o servidor e abre `http://127.0.0.1:8000` no navegador.

Nas próximas vezes, o mesmo `iniciar.bat` só inicia o servidor (bem mais rápido). Para fechar, basta fechar a janela do terminal.

> Se você alterar o código do frontend (`frontend/src`), apague a pasta `frontend\dist` e rode `iniciar.bat` de novo para recompilar.

## Onde ficam os dados

Banco SQLite em `backend/data/req_modeler.db`. Para resetar tudo, feche o servidor e apague esse arquivo — ele é recriado (vazio) na próxima inicialização.

## Seed de dados de exemplo

Com o ambiente virtual ativado (`backend\.venv\Scripts\activate`):

```bash
cd backend
python -m app.seed
```

## Rodar localmente com Docker (Postgres)

Alternativa ao fluxo nativo, usando Postgres em vez de SQLite — útil pra testar exatamente o mesmo banco usado no deploy (Render/Neon) antes de subir.

```bash
cp .env.example .env
docker compose up -d --build
```

- App: http://localhost:8000
- Seed de exemplo: `docker compose exec app python -m app.seed`
- Para resetar tudo (apaga os dados do Postgres local): `docker compose down -v`

## Deploy no Render

Pensado para quando a máquina que vai usar o sistema não consegue rodar nada localmente (sem Python/Node, sem Docker/WSL) mas consegue abrir um site — o sistema fica hospedado e só precisa de um link.

O `Dockerfile` da raiz do repositório é exclusivo para esse cenário (o uso local continua sem Docker, via `iniciar.bat`). Ele builda o frontend e o backend juntos numa imagem só.

Passo a passo:

1. **Banco de dados** — crie uma conta em [neon.tech](https://neon.tech) (free tier) e um projeto novo. Copie a *connection string* que ele fornece (algo como `postgresql://usuario:senha@host/nome_do_banco?sslmode=require`).
2. **Serviço web** — crie uma conta no [Render](https://render.com), depois "New +" → "Web Service", conectando este repositório do GitHub.
   - Environment: **Docker**
   - Dockerfile Path: `Dockerfile` (raiz do repo)
3. **Variável de ambiente** — no painel do serviço no Render, em "Environment", adicione:
   - `DATABASE_URL` = a connection string do Neon (cole exatamente como o Neon forneceu — o backend ajusta o driver automaticamente).

   Não é preciso configurar mais nada: sem essa variável o backend cai no SQLite local; com ela, usa o Postgres do Neon.
4. **Deploy** — o Render builda a imagem e sobe o serviço. As migrações do banco rodam sozinhas na primeira inicialização. Ao final, o Render dá uma URL pública (tipo `https://req-modeler.onrender.com`) — é só compartilhar esse link.

> No plano gratuito do Render, o serviço "dorme" depois de um tempo sem acesso e demora alguns segundos pra acordar na próxima visita — normal, não é erro.

## Deploy no Databricks Apps

Alternativa ao Render para quando só o Databricks está acessível na rede do cliente. Usa o [Lakebase](https://developers.databricks.com/docs/lakebase/overview) (Postgres gerenciado dentro do Databricks) como banco — o mesmo código que já fala com Postgres (Docker/Render) funciona aqui, só trocando a `DATABASE_URL`.

**Duas coisas para confirmar no workspace do cliente antes de seguir** (não dá pra verificar de fora):
- Se o **Lakebase** está habilitado nesse workspace (feature recente, pode não estar disponível em todos os planos/regiões).
- Se a conexão aceita **usuário/senha fixos** (mais simples) ou só **token OAuth de 1h** — nesse segundo caso, o `backend/app/database.py` precisaria de um listener extra pra renovar o token a cada conexão (ainda não implementado, avise se for o caso).

Arquivos usados só nesse cenário: `app.yaml` e `requirements.txt` na raiz do repositório, e o script `preparar_deploy_databricks.bat`.

Passo a passo:

1. **Pré-requisito**: [Databricks CLI](https://docs.databricks.com/aws/en/dev-tools/cli/install) instalado e autenticado (`databricks auth login --host https://<seu-workspace>.databricks.com`).
2. **Banco de dados**: no workspace, crie uma instância Lakebase e pegue a connection string (formato `postgresql://usuario:senha@host/databricks_postgres?sslmode=require` ou similar).
3. **Preparar os arquivos**: rode `preparar_deploy_databricks.bat` na raiz do projeto. Ele compila o frontend e monta uma pasta `databricks_deploy\` já no formato que o Databricks espera (evita o problema de `frontend/dist` estar no `.gitignore`, que faria o `databricks sync` ignorá-lo por padrão).
4. **Enviar e criar o app**:
   ```bash
   databricks sync "databricks_deploy" /Workspace/Users/SEU_EMAIL/req-modeler
   databricks apps create req-modeler
   databricks apps deploy req-modeler --source-code-path /Workspace/Users/SEU_EMAIL/req-modeler
   ```
5. **Variável de ambiente**: na UI do Databricks Apps, aba do app criado → "Environment variables" (ou "Resources" → secret), adicione `DATABASE_URL` apontando pra connection string do Lakebase. Prefira criar um secret e referenciar (`valueFrom`) em vez de colar a senha direto — a própria UI guia isso.
6. **Acessar**: o Databricks Apps dá uma URL própria do app (visível na página do app no workspace) — é essa que o cliente abre.

Sempre que alterar o código, repita os passos 3 e 4 (o `preparar_deploy_databricks.bat` recompila o frontend do zero).
