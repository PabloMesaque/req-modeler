# Req Modeler

Ferramenta local para levantamento de requisitos e modelagem de indicadores: cadastro de projetos (com integrantes), sistemas/tabelas de origem, indicadores (tipo, status, prontidão, dependências) com timeline de comentários, visão em diagrama e exportação em HTML.

Roda como um único processo (backend FastAPI servindo a API e o frontend já compilado), sem Docker e sem precisar de um servidor de banco separado — os dados ficam num arquivo SQLite local.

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
