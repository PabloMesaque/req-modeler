# Req Modeler

Ferramenta local para levantamento de requisitos e modelagem de indicadores: cadastro de indicadores (métricas), suas origens (sistemas/tabelas), dependências entre indicadores e status de maturidade/desenvolvimento — com visão em diagrama.

## Como rodar

```bash
cp .env.example .env
docker compose up -d --build
```

- Frontend: http://localhost:5173
- Backend (API docs): http://localhost:8020/docs

> Sem hot-reload: o código é copiado para dentro da imagem no build (sem bind mount), pois `Y:` é um drive de rede mapeado e o Docker Desktop não monta volumes de bind corretamente a partir dele. Depois de editar código, rode `docker compose up -d --build` novamente para refletir as mudanças.

## Seed de dados de exemplo

```bash
docker compose exec backend python -m app.seed
```
