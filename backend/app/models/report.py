
from sqlalchemy import Column, Integer, String, TIMESTAMP, ForeignKey, text
from app.database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    analysis_id = Column(
        Integer,
        ForeignKey("analyses.id", ondelete="CASCADE"),
        nullable=False
    )

    report_name = Column(String(255), nullable=False)
    pdf_path = Column(String(500), nullable=False)

    generated_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
