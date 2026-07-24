from sqlalchemy.orm import Session

from app import models, schemas


# --- Projeto ---

def list_projetos(db: Session) -> list[models.Projeto]:
    return db.query(models.Projeto).order_by(models.Projeto.nome).all()


def get_projeto(db: Session, projeto_id: int) -> models.Projeto | None:
    return db.get(models.Projeto, projeto_id)


def _apply_membros(obj: models.Projeto, membros: list[schemas.MembroProjetoBase]) -> None:
    obj.membros = [models.MembroProjeto(nome=m.nome, funcao=m.funcao) for m in membros]


def create_projeto(db: Session, data: schemas.ProjetoCreate) -> models.Projeto:
    base_fields = data.model_dump(exclude={"membros"})
    obj = models.Projeto(**base_fields)
    db.add(obj)
    db.flush()
    _apply_membros(obj, data.membros)
    db.commit()
    db.refresh(obj)
    return obj


def update_projeto(db: Session, obj: models.Projeto, data: schemas.ProjetoCreate) -> models.Projeto:
    base_fields = data.model_dump(exclude={"membros"})
    for key, value in base_fields.items():
        setattr(obj, key, value)
    _apply_membros(obj, data.membros)
    db.commit()
    db.refresh(obj)
    return obj


def delete_projeto(db: Session, obj: models.Projeto) -> None:
    db.delete(obj)
    db.commit()


# --- Sistema ---

def list_sistemas(db: Session, projeto_id: int | None = None) -> list[models.Sistema]:
    query = db.query(models.Sistema)
    if projeto_id is not None:
        query = query.filter(models.Sistema.projetos.any(models.Projeto.id == projeto_id))
    return query.order_by(models.Sistema.nome).all()


def get_sistema(db: Session, sistema_id: int) -> models.Sistema | None:
    return db.get(models.Sistema, sistema_id)


def _apply_projetos(db: Session, obj, projeto_ids: list[int]) -> None:
    if projeto_ids:
        obj.projetos = db.query(models.Projeto).filter(models.Projeto.id.in_(projeto_ids)).all()
    else:
        obj.projetos = []


def create_sistema(db: Session, data: schemas.SistemaCreate) -> models.Sistema:
    base_fields = data.model_dump(exclude={"projeto_ids"})
    obj = models.Sistema(**base_fields)
    db.add(obj)
    db.flush()
    _apply_projetos(db, obj, data.projeto_ids)
    db.commit()
    db.refresh(obj)
    return obj


def update_sistema(db: Session, obj: models.Sistema, data: schemas.SistemaCreate) -> models.Sistema:
    base_fields = data.model_dump(exclude={"projeto_ids"})
    for key, value in base_fields.items():
        setattr(obj, key, value)
    _apply_projetos(db, obj, data.projeto_ids)
    db.commit()
    db.refresh(obj)
    return obj


def delete_sistema(db: Session, obj: models.Sistema) -> None:
    db.delete(obj)
    db.commit()


# --- TabelaOrigem ---

def list_tabelas(
    db: Session, sistema_id: int | None = None, projeto_id: int | None = None
) -> list[models.TabelaOrigem]:
    query = db.query(models.TabelaOrigem)
    if sistema_id is not None:
        query = query.filter(models.TabelaOrigem.sistema_id == sistema_id)
    if projeto_id is not None:
        query = query.filter(models.TabelaOrigem.projetos.any(models.Projeto.id == projeto_id))
    return query.order_by(models.TabelaOrigem.nome).all()


def get_tabela(db: Session, tabela_id: int) -> models.TabelaOrigem | None:
    return db.get(models.TabelaOrigem, tabela_id)


def create_tabela(db: Session, data: schemas.TabelaOrigemCreate) -> models.TabelaOrigem:
    base_fields = data.model_dump(exclude={"projeto_ids"})
    obj = models.TabelaOrigem(**base_fields)
    db.add(obj)
    db.flush()
    _apply_projetos(db, obj, data.projeto_ids)
    db.commit()
    db.refresh(obj)
    return obj


def update_tabela(db: Session, obj: models.TabelaOrigem, data: schemas.TabelaOrigemCreate) -> models.TabelaOrigem:
    base_fields = data.model_dump(exclude={"projeto_ids"})
    for key, value in base_fields.items():
        setattr(obj, key, value)
    _apply_projetos(db, obj, data.projeto_ids)
    db.commit()
    db.refresh(obj)
    return obj


def delete_tabela(db: Session, obj: models.TabelaOrigem) -> None:
    db.delete(obj)
    db.commit()


# --- Indicador ---

def list_indicadores(db: Session, projeto_id: int | None = None) -> list[models.Indicador]:
    query = db.query(models.Indicador)
    if projeto_id is not None:
        query = query.filter(models.Indicador.projeto_id == projeto_id)
    return query.order_by(models.Indicador.nome).all()


def get_indicador(db: Session, indicador_id: int) -> models.Indicador | None:
    return db.get(models.Indicador, indicador_id)


def _apply_relacionamentos(db: Session, obj: models.Indicador, data: schemas.IndicadorCreate) -> None:
    if data.origem_ids:
        obj.origens = db.query(models.TabelaOrigem).filter(
            models.TabelaOrigem.id.in_(data.origem_ids)
        ).all()
    else:
        obj.origens = []

    if data.dependencia_ids:
        obj.dependencias = db.query(models.Indicador).filter(
            models.Indicador.id.in_(data.dependencia_ids),
            models.Indicador.id != obj.id,
        ).all()
    else:
        obj.dependencias = []


def create_indicador(db: Session, data: schemas.IndicadorCreate) -> models.Indicador:
    base_fields = data.model_dump(exclude={"origem_ids", "dependencia_ids"})
    obj = models.Indicador(**base_fields)
    db.add(obj)
    db.flush()
    _apply_relacionamentos(db, obj, data)
    db.commit()
    db.refresh(obj)
    return obj


def update_indicador(db: Session, obj: models.Indicador, data: schemas.IndicadorUpdate) -> models.Indicador:
    base_fields = data.model_dump(exclude={"origem_ids", "dependencia_ids"})
    for key, value in base_fields.items():
        setattr(obj, key, value)
    _apply_relacionamentos(db, obj, data)
    db.commit()
    db.refresh(obj)
    return obj


def delete_indicador(db: Session, obj: models.Indicador) -> None:
    db.delete(obj)
    db.commit()


# --- Comentário ---

def list_comentarios(db: Session, indicador_id: int) -> list[models.ComentarioIndicador]:
    return (
        db.query(models.ComentarioIndicador)
        .filter(models.ComentarioIndicador.indicador_id == indicador_id)
        .order_by(models.ComentarioIndicador.created_at.desc())
        .all()
    )


def get_comentario(db: Session, comentario_id: int) -> models.ComentarioIndicador | None:
    return db.get(models.ComentarioIndicador, comentario_id)


def create_comentario(db: Session, indicador_id: int, texto: str) -> models.ComentarioIndicador:
    obj = models.ComentarioIndicador(indicador_id=indicador_id, texto=texto)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def delete_comentario(db: Session, obj: models.ComentarioIndicador) -> None:
    db.delete(obj)
    db.commit()
