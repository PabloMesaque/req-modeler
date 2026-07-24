import re

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db
from app.export import gerar_export_html

router = APIRouter(prefix="/projetos", tags=["projetos"])


@router.get("", response_model=list[schemas.ProjetoRead])
def listar(db: Session = Depends(get_db)):
    return crud.list_projetos(db)


@router.post("", response_model=schemas.ProjetoRead, status_code=201)
def criar(data: schemas.ProjetoCreate, db: Session = Depends(get_db)):
    return crud.create_projeto(db, data)


@router.put("/{projeto_id}", response_model=schemas.ProjetoRead)
def atualizar(projeto_id: int, data: schemas.ProjetoCreate, db: Session = Depends(get_db)):
    obj = crud.get_projeto(db, projeto_id)
    if not obj:
        raise HTTPException(404, "Projeto não encontrado")
    return crud.update_projeto(db, obj, data)


@router.delete("/{projeto_id}", status_code=204)
def deletar(projeto_id: int, db: Session = Depends(get_db)):
    obj = crud.get_projeto(db, projeto_id)
    if not obj:
        raise HTTPException(404, "Projeto não encontrado")
    crud.delete_projeto(db, obj)


@router.get("/{projeto_id}/export")
def exportar(projeto_id: int, db: Session = Depends(get_db)):
    obj = crud.get_projeto(db, projeto_id)
    if not obj:
        raise HTTPException(404, "Projeto não encontrado")
    conteudo = gerar_export_html(db, obj)
    nome_arquivo = re.sub(r"[^\w\-]+", "_", obj.nome.strip()) or "projeto"
    return HTMLResponse(
        content=conteudo,
        headers={"Content-Disposition": f'attachment; filename="{nome_arquivo}.html"'},
    )
