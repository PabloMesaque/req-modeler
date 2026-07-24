from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import diagrama, indicadores, projetos, sistemas, tabelas

app = FastAPI(title="Req Modeler API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projetos.router)
app.include_router(sistemas.router)
app.include_router(tabelas.router)
app.include_router(indicadores.router)
app.include_router(diagrama.router)


@app.get("/")
def raiz():
    return {"status": "ok", "service": "req-modeler-api"}
