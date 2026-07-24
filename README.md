# Req Modeler

Ferramenta local para levantamento de requisitos e modelagem de indicadores: cadastro de projetos (com integrantes), sistemas/tabelas de origem, indicadores (tipo, status, prontidão, dependências) com timeline de comentários, visão em diagrama e exportação em HTML.

Roda como um único processo (backend FastAPI servindo a API e o frontend já compilado). Localmente usa SQLite (um arquivo, sem servidor de banco) e não precisa de Docker — veja [Como rodar](#como-rodar). Também pode ser hospedado na nuvem (Render + Postgres gerenciado) para acesso via navegador sem instalar nada — veja [Deploy no Render](#deploy-no-render).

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
