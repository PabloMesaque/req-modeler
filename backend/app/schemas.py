from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models import Prontidao, StatusDesenvolvimento, StatusIndicador, TipoIndicador


class MembroProjetoBase(BaseModel):
    nome: str
    funcao: str


class MembroProjetoRead(MembroProjetoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


class ProjetoBase(BaseModel):
    nome: str
    descricao: str | None = None


class ProjetoCreate(ProjetoBase):
    membros: list[MembroProjetoBase] = []


class ProjetoRead(ProjetoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    membros: list[MembroProjetoRead] = []


class SistemaBase(BaseModel):
    nome: str
    descricao: str | None = None


class SistemaCreate(SistemaBase):
    projeto_ids: list[int] = []


class SistemaRead(SistemaBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    projetos: list[ProjetoRead] = []


class TabelaOrigemBase(BaseModel):
    sistema_id: int
    nome: str
    descricao: str | None = None


class TabelaOrigemCreate(TabelaOrigemBase):
    projeto_ids: list[int] = []


class TabelaOrigemRead(TabelaOrigemBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    projetos: list[ProjetoRead] = []


class TabelaOrigemComSistema(TabelaOrigemRead):
    sistema: SistemaRead


class ComentarioCreate(BaseModel):
    texto: str


class ComentarioRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    texto: str
    created_at: datetime


class IndicadorBase(BaseModel):
    projeto_id: int
    nome: str
    descritivo: str | None = None
    memoria_calculo: str | None = None
    tipo: TipoIndicador = TipoIndicador.QUANTIDADE
    status: StatusIndicador = StatusIndicador.RASCUNHO
    prontidao: Prontidao = Prontidao.PENDENTE
    status_desenvolvimento: StatusDesenvolvimento = StatusDesenvolvimento.BACKLOG


class IndicadorCreate(IndicadorBase):
    origem_ids: list[int] = []
    dependencia_ids: list[int] = []


class IndicadorUpdate(IndicadorCreate):
    pass


class IndicadorListItem(IndicadorBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    updated_at: datetime


class IndicadorRead(IndicadorListItem):
    projeto: ProjetoRead
    origens: list[TabelaOrigemComSistema] = []
    dependencias: list[IndicadorListItem] = []
    dependentes: list[IndicadorListItem] = []
    comentarios: list[ComentarioRead] = []


class DiagramaNode(BaseModel):
    id: str
    tipo: str  # sistema | tabela | indicador
    label: str
    status: str | None = None
    prontidao: str | None = None
    status_desenvolvimento: str | None = None


class DiagramaEdge(BaseModel):
    id: str
    source: str
    target: str
    tipo: str  # contem | origem | dependencia


class DiagramaData(BaseModel):
    nodes: list[DiagramaNode]
    edges: list[DiagramaEdge]
