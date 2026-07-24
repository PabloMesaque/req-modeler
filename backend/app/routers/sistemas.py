from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/sistemas", tags=["sistemas"])


@router.get("", response_model=list[schemas.SistemaRead])
def listar(projeto_id: int | None = None, db: Session = Depends(get_db)):
    return crud.list_sistemas(db, projeto_id)


@router.post("", response_model=schemas.SistemaRead, status_code=201)
def criar(data: schemas.SistemaCreate, db: Session = Depends(get_db)):
    return crud.create_sistema(db, data)


@router.put("/{sistema_id}", response_model=schemas.SistemaRead)
def atualizar(sistema_id: int, data: schemas.SistemaCreate, db: Session = Depends(get_db)):
    obj = crud.get_sistema(db, sistema_id)
    if not obj:
        raise HTTPException(404, "Sistema não encontrado")
    return crud.update_sistema(db, obj, data)


@router.delete("/{sistema_id}", status_code=204)
def deletar(sistema_id: int, db: Session = Depends(get_db)):
    obj = crud.get_sistema(db, sistema_id)
    if not obj:
        raise HTTPException(404, "Sistema não encontrado")
    crud.delete_sistema(db, obj)
