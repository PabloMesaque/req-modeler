import enum
from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Table,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


class StatusIndicador(str, enum.Enum):
    RASCUNHO = "Rascunho"
    EM_ANALISE = "Em Análise"
    VALIDADO = "Validado"
    REJEITADO = "Rejeitado"


class Prontidao(str, enum.Enum):
    PENDENTE = "Pendente"
    APTO = "Apto para Desenvolvimento"


class StatusDesenvolvimento(str, enum.Enum):
    BACKLOG = "Backlog"
    EM_DESENVOLVIMENTO = "Em Desenvolvimento"
    EM_TESTE = "Em Teste"
    CONCLUIDO = "Concluído"
    BLOQUEADO = "Bloqueado"


class TipoIndicador(str, enum.Enum):
    QUANTIDADE = "Quantidade"
    PERCENTUAL = "Percentual"
    MOEDA = "Moeda"
    TEXTO = "Texto"
    FLAG = "Sim/Não"
    DATA = "Data"


class Projeto(Base):
    __tablename__ = "projeto"

    id = Column(Integer, primary_key=True)
    nome = Column(String(200), nullable=False, unique=True)
    descricao = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    indicadores = relationship("Indicador", back_populates="projeto", cascade="all, delete-orphan")
    membros = relationship("MembroProjeto", back_populates="projeto", cascade="all, delete-orphan")


class MembroProjeto(Base):
    __tablename__ = "membro_projeto"

    id = Column(Integer, primary_key=True)
    projeto_id = Column(Integer, ForeignKey("projeto.id", ondelete="CASCADE"), nullable=False)
    nome = Column(String(200), nullable=False)
    funcao = Column(String(200), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    projeto = relationship("Projeto", back_populates="membros")


class Sistema(Base):
    __tablename__ = "sistema"

    id = Column(Integer, primary_key=True)
    nome = Column(String(200), nullable=False, unique=True)
    descricao = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    tabelas = relationship("TabelaOrigem", back_populates="sistema", cascade="all, delete-orphan")
    projetos = relationship("Projeto", secondary="projeto_sistema", backref="sistemas")


class TabelaOrigem(Base):
    __tablename__ = "tabela_origem"
    __table_args__ = (UniqueConstraint("sistema_id", "nome", name="uq_tabela_por_sistema"),)

    id = Column(Integer, primary_key=True)
    sistema_id = Column(Integer, ForeignKey("sistema.id", ondelete="CASCADE"), nullable=False)
    nome = Column(String(200), nullable=False)
    descricao = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    sistema = relationship("Sistema", back_populates="tabelas")
    indicadores = relationship(
        "Indicador", secondary="indicador_origem", back_populates="origens"
    )
    projetos = relationship("Projeto", secondary="projeto_tabela", backref="tabelas")


projeto_sistema = Table(
    "projeto_sistema",
    Base.metadata,
    Column("projeto_id", Integer, ForeignKey("projeto.id", ondelete="CASCADE"), primary_key=True),
    Column("sistema_id", Integer, ForeignKey("sistema.id", ondelete="CASCADE"), primary_key=True),
)

projeto_tabela = Table(
    "projeto_tabela",
    Base.metadata,
    Column("projeto_id", Integer, ForeignKey("projeto.id", ondelete="CASCADE"), primary_key=True),
    Column("tabela_origem_id", Integer, ForeignKey("tabela_origem.id", ondelete="CASCADE"), primary_key=True),
)


indicador_origem = Table(
    "indicador_origem",
    Base.metadata,
    Column("indicador_id", Integer, ForeignKey("indicador.id", ondelete="CASCADE"), primary_key=True),
    Column("tabela_origem_id", Integer, ForeignKey("tabela_origem.id", ondelete="CASCADE"), primary_key=True),
)

indicador_dependencia = Table(
    "indicador_dependencia",
    Base.metadata,
    Column("indicador_id", Integer, ForeignKey("indicador.id", ondelete="CASCADE"), primary_key=True),
    Column("depende_de_id", Integer, ForeignKey("indicador.id", ondelete="CASCADE"), primary_key=True),
)


class Indicador(Base):
    __tablename__ = "indicador"
    __table_args__ = (UniqueConstraint("projeto_id", "nome", name="uq_indicador_por_projeto"),)

    id = Column(Integer, primary_key=True)
    projeto_id = Column(Integer, ForeignKey("projeto.id", ondelete="CASCADE"), nullable=False)
    nome = Column(String(200), nullable=False)
    descritivo = Column(Text, nullable=True)
    memoria_calculo = Column(Text, nullable=True)
    tipo = Column(
        Enum(TipoIndicador, values_callable=lambda enum: [e.value for e in enum], name="tipoindicador"),
        nullable=False,
        default=TipoIndicador.QUANTIDADE,
    )
    status = Column(
        Enum(StatusIndicador, values_callable=lambda enum: [e.value for e in enum], name="statusindicador"),
        nullable=False,
        default=StatusIndicador.RASCUNHO,
    )
    prontidao = Column(
        Enum(Prontidao, values_callable=lambda enum: [e.value for e in enum], name="prontidao"),
        nullable=False,
        default=Prontidao.PENDENTE,
    )
    status_desenvolvimento = Column(
        Enum(
            StatusDesenvolvimento,
            values_callable=lambda enum: [e.value for e in enum],
            name="statusdesenvolvimento",
        ),
        nullable=False,
        default=StatusDesenvolvimento.BACKLOG,
    )
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    projeto = relationship("Projeto", back_populates="indicadores")

    origens = relationship(
        "TabelaOrigem", secondary=indicador_origem, back_populates="indicadores"
    )

    dependencias = relationship(
        "Indicador",
        secondary=indicador_dependencia,
        primaryjoin=id == indicador_dependencia.c.indicador_id,
        secondaryjoin=id == indicador_dependencia.c.depende_de_id,
        backref="dependentes",
    )

    comentarios = relationship(
        "ComentarioIndicador",
        back_populates="indicador",
        order_by="ComentarioIndicador.created_at.desc()",
        cascade="all, delete-orphan",
    )


class ComentarioIndicador(Base):
    __tablename__ = "comentario_indicador"

    id = Column(Integer, primary_key=True)
    indicador_id = Column(Integer, ForeignKey("indicador.id", ondelete="CASCADE"), nullable=False)
    texto = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    indicador = relationship("Indicador", back_populates="comentarios")
