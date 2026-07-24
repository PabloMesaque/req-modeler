from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import schemas
from app.database import get_db
from app.diagrama_service import montar_diagrama

router = APIRouter(prefix="/diagrama", tags=["diagrama"])


@router.get("", response_model=schemas.DiagramaData)
def obter_diagrama(
    projeto_id: int | None = None,
    sistema_id: int | None = None,
    tabela_id: int | None = None,
    indicador_id: int | None = None,
    db: Session = Depends(get_db),
):
    return montar_diagrama(
        db,
        projeto_id=projeto_id,
        sistema_id=sistema_id,
        tabela_id=tabela_id,
        indicador_id=indicador_id,
    )
