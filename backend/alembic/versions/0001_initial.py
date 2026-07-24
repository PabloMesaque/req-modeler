"""schema inicial (SQLite)

Revision ID: 0001
Revises:
Create Date: 2026-07-24

"""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

status_indicador_enum = sa.Enum(
    "Rascunho", "Em Análise", "Validado", "Rejeitado", name="statusindicador"
)
prontidao_enum = sa.Enum("Pendente", "Apto para Desenvolvimento", name="prontidao")
status_desenvolvimento_enum = sa.Enum(
    "Backlog", "Em Desenvolvimento", "Em Teste", "Concluído", "Bloqueado",
    name="statusdesenvolvimento",
)
tipo_indicador_enum = sa.Enum(
    "Quantidade", "Percentual", "Moeda", "Texto", "Sim/Não", "Data",
    name="tipoindicador",
)


def upgrade() -> None:
    op.create_table(
        "projeto",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("nome", sa.String(200), nullable=False, unique=True),
        sa.Column("descricao", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime, nullable=True),
    )

    op.create_table(
        "membro_projeto",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("projeto_id", sa.Integer, sa.ForeignKey("projeto.id", ondelete="CASCADE"), nullable=False),
        sa.Column("nome", sa.String(200), nullable=False),
        sa.Column("funcao", sa.String(200), nullable=False),
        sa.Column("created_at", sa.DateTime, nullable=True),
    )

    op.create_table(
        "sistema",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("nome", sa.String(200), nullable=False, unique=True),
        sa.Column("descricao", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime, nullable=True),
    )

    op.create_table(
        "tabela_origem",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("sistema_id", sa.Integer, sa.ForeignKey("sistema.id", ondelete="CASCADE"), nullable=False),
        sa.Column("nome", sa.String(200), nullable=False),
        sa.Column("descricao", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime, nullable=True),
        sa.UniqueConstraint("sistema_id", "nome", name="uq_tabela_por_sistema"),
    )

    op.create_table(
        "projeto_sistema",
        sa.Column("projeto_id", sa.Integer, sa.ForeignKey("projeto.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("sistema_id", sa.Integer, sa.ForeignKey("sistema.id", ondelete="CASCADE"), primary_key=True),
    )

    op.create_table(
        "projeto_tabela",
        sa.Column("projeto_id", sa.Integer, sa.ForeignKey("projeto.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("tabela_origem_id", sa.Integer, sa.ForeignKey("tabela_origem.id", ondelete="CASCADE"), primary_key=True),
    )

    op.create_table(
        "indicador",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("projeto_id", sa.Integer, sa.ForeignKey("projeto.id", ondelete="CASCADE"), nullable=False),
        sa.Column("nome", sa.String(200), nullable=False),
        sa.Column("descritivo", sa.Text, nullable=True),
        sa.Column("memoria_calculo", sa.Text, nullable=True),
        sa.Column("tipo", tipo_indicador_enum, nullable=False),
        sa.Column("status", status_indicador_enum, nullable=False),
        sa.Column("prontidao", prontidao_enum, nullable=False),
        sa.Column("status_desenvolvimento", status_desenvolvimento_enum, nullable=False),
        sa.Column("created_at", sa.DateTime, nullable=True),
        sa.Column("updated_at", sa.DateTime, nullable=True),
        sa.UniqueConstraint("projeto_id", "nome", name="uq_indicador_por_projeto"),
    )

    op.create_table(
        "indicador_origem",
        sa.Column("indicador_id", sa.Integer, sa.ForeignKey("indicador.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("tabela_origem_id", sa.Integer, sa.ForeignKey("tabela_origem.id", ondelete="CASCADE"), primary_key=True),
    )

    op.create_table(
        "indicador_dependencia",
        sa.Column("indicador_id", sa.Integer, sa.ForeignKey("indicador.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("depende_de_id", sa.Integer, sa.ForeignKey("indicador.id", ondelete="CASCADE"), primary_key=True),
    )

    op.create_table(
        "comentario_indicador",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("indicador_id", sa.Integer, sa.ForeignKey("indicador.id", ondelete="CASCADE"), nullable=False),
        sa.Column("texto", sa.Text, nullable=False),
        sa.Column("created_at", sa.DateTime, nullable=True),
    )


def downgrade() -> None:
    op.drop_table("comentario_indicador")
    op.drop_table("indicador_dependencia")
    op.drop_table("indicador_origem")
    op.drop_table("indicador")
    op.drop_table("projeto_tabela")
    op.drop_table("projeto_sistema")
    op.drop_table("tabela_origem")
    op.drop_table("sistema")
    op.drop_table("membro_projeto")
    op.drop_table("projeto")
