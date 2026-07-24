from contextlib import asynccontextmanager

from alembic import command
from alembic.config import Config
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import BASE_DIR, FRONTEND_DIST
from app.routers import diagrama, indicadores, projetos, sistemas, tabelas


@asynccontextmanager
async def lifespan(app: FastAPI):
    cfg = Config(str(BASE_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BASE_DIR / "alembic"))
    command.upgrade(cfg, "head")
    yield


app = FastAPI(title="Req Modeler API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projetos.router, prefix="/api")
app.include_router(sistemas.router, prefix="/api")
app.include_router(tabelas.router, prefix="/api")
app.include_router(indicadores.router, prefix="/api")
app.include_router(diagrama.router, prefix="/api")


if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST / "assets")), name="assets")

    @app.get("/{full_path:path}")
    def servir_frontend(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(404)
        arquivo = FRONTEND_DIST / full_path
        if full_path and arquivo.is_file():
            return FileResponse(arquivo)
        return FileResponse(FRONTEND_DIST / "index.html")

else:

    @app.get("/")
    def raiz():
        return {
            "status": "ok",
            "service": "req-modeler-api",
            "aviso": "frontend não compilado — rode npm run build em frontend/",
        }
