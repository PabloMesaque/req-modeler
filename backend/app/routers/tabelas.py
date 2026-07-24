from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/tabelas", tags=["tabelas"])


@router.get("", response_model=list[schemas.TabelaOrigemComSistema])
def listar(
    sistema_id: int | None = None,
    projeto_id: int | None = None,
    db: Session = Depends(get_db),
):
    return crud.list_tabelas(db, sistema_id, projeto_id)


@router.post("", response_model=schemas.TabelaOrigemRead, status_code=201)
def criar(data: schemas.TabelaOrigemCreate, db: Session = Depends(get_db)):
    if not crud.get_sistema(db, data.sistema_id):
        raise HTTPException(404, "Sistema não encontrado")
    return crud.create_tabela(db, data)


@router.put("/{tabela_id}", response_model=schemas.TabelaOrigemRead)
def atualizar(tabela_id: int, data: schemas.TabelaOrigemCreate, db: Session = Depends(get_db)):
    obj = crud.get_tabela(db, tabela_id)
    if not obj:
        raise HTTPException(404, "Tabela não encontrada")
    return crud.update_tabela(db, obj, data)


@router.delete("/{tabela_id}", status_code=204)
def deletar(tabela_id: int, db: Session = Depends(get_db)):
    obj = crud.get_tabela(db, tabela_id)
    if not obj:
        raise HTTPException(404, "Tabela não encontrada")
    crud.delete_tabela(db, obj)
