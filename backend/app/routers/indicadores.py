from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/indicadores", tags=["indicadores"])


@router.get("", response_model=list[schemas.IndicadorListItem])
def listar(projeto_id: int | None = None, db: Session = Depends(get_db)):
    return crud.list_indicadores(db, projeto_id)


@router.get("/{indicador_id}", response_model=schemas.IndicadorRead)
def obter(indicador_id: int, db: Session = Depends(get_db)):
    obj = crud.get_indicador(db, indicador_id)
    if not obj:
        raise HTTPException(404, "Indicador não encontrado")
    return obj


@router.post("", response_model=schemas.IndicadorRead, status_code=201)
def criar(data: schemas.IndicadorCreate, db: Session = Depends(get_db)):
    if not crud.get_projeto(db, data.projeto_id):
        raise HTTPException(404, "Projeto não encontrado")
    return crud.create_indicador(db, data)


@router.put("/{indicador_id}", response_model=schemas.IndicadorRead)
def atualizar(indicador_id: int, data: schemas.IndicadorUpdate, db: Session = Depends(get_db)):
    obj = crud.get_indicador(db, indicador_id)
    if not obj:
        raise HTTPException(404, "Indicador não encontrado")
    if not crud.get_projeto(db, data.projeto_id):
        raise HTTPException(404, "Projeto não encontrado")
    return crud.update_indicador(db, obj, data)


@router.delete("/{indicador_id}", status_code=204)
def deletar(indicador_id: int, db: Session = Depends(get_db)):
    obj = crud.get_indicador(db, indicador_id)
    if not obj:
        raise HTTPException(404, "Indicador não encontrado")
    crud.delete_indicador(db, obj)


@router.get("/{indicador_id}/comentarios", response_model=list[schemas.ComentarioRead])
def listar_comentarios(indicador_id: int, db: Session = Depends(get_db)):
    if not crud.get_indicador(db, indicador_id):
        raise HTTPException(404, "Indicador não encontrado")
    return crud.list_comentarios(db, indicador_id)


@router.post("/{indicador_id}/comentarios", response_model=schemas.ComentarioRead, status_code=201)
def criar_comentario(indicador_id: int, data: schemas.ComentarioCreate, db: Session = Depends(get_db)):
    if not crud.get_indicador(db, indicador_id):
        raise HTTPException(404, "Indicador não encontrado")
    return crud.create_comentario(db, indicador_id, data.texto)


@router.delete("/{indicador_id}/comentarios/{comentario_id}", status_code=204)
def deletar_comentario(indicador_id: int, comentario_id: int, db: Session = Depends(get_db)):
    obj = crud.get_comentario(db, comentario_id)
    if not obj or obj.indicador_id != indicador_id:
        raise HTTPException(404, "Comentário não encontrado")
    crud.delete_comentario(db, obj)
