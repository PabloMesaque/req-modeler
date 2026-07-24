"""projetos, vinculo N:N com sistema/tabela, comentarios de indicador

Revision ID: 0002
Revises: 0001
Create Date: 2026-07-24

"""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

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
        "comentario_indicador",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("indicador_id", sa.Integer, sa.ForeignKey("indicador.id", ondelete="CASCADE"), nullable=False),
        sa.Column("texto", sa.Text, nullable=False),
        sa.Column("created_at", sa.DateTime, nullable=True),
    )

    op.add_column("indicador", sa.Column("projeto_id", sa.Integer, nullable=True))
    op.create_foreign_key(
        "fk_indicador_projeto", "indicador", "projeto", ["projeto_id"], ["id"], ondelete="CASCADE"
    )

    tipo_indicador_enum.create(op.get_bind(), checkfirst=True)
    op.add_column(
        "indicador",
        sa.Column("tipo", tipo_indicador_enum, nullable=True),
    )
    op.execute("UPDATE indicador SET tipo = 'Quantidade' WHERE tipo IS NULL")
    op.alter_column("indicador", "tipo", nullable=False)

    bind = op.get_bind()
    default_projeto_id = bind.execute(
        sa.text("SELECT id FROM projeto WHERE nome = 'Projeto Padrão'")
    ).scalar()
    if default_projeto_id is None:
        default_projeto_id = bind.execute(
            sa.text(
                "INSERT INTO projeto (nome, descricao, created_at) "
                "VALUES ('Projeto Padrão', 'Projeto criado automaticamente para indicadores existentes', now()) "
                "RETURNING id"
            )
        ).scalar()
    bind.execute(
        sa.text("UPDATE indicador SET projeto_id = :pid WHERE projeto_id IS NULL"),
        {"pid": default_projeto_id},
    )

    op.alter_column("indicador", "projeto_id", nullable=False)
    op.drop_constraint("indicador_nome_key", "indicador", type_="unique")
    op.create_unique_constraint("uq_indicador_por_projeto", "indicador", ["projeto_id", "nome"])


def downgrade() -> None:
    op.drop_constraint("uq_indicador_por_projeto", "indicador", type_="unique")
    op.create_unique_constraint("indicador_nome_key", "indicador", ["nome"])
    op.drop_column("indicador", "tipo")
    tipo_indicador_enum.drop(op.get_bind(), checkfirst=True)
    op.drop_constraint("fk_indicador_projeto", "indicador", type_="foreignkey")
    op.drop_column("indicador", "projeto_id")
    op.drop_table("comentario_indicador")
    op.drop_table("projeto_tabela")
    op.drop_table("projeto_sistema")
    op.drop_table("membro_projeto")
    op.drop_table("projeto")
