
from sqlalchemy import (
    Column,
    Integer,
    String,
    DECIMAL,
    Enum,
    TIMESTAMP,
    ForeignKey,
    text
)
from app.database import Base


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    # Patient whose eye image was analyzed
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    # Doctor who performed the analysis
    doctor_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True
    )

    image_path = Column(String(500), nullable=False)

    predicted_class = Column(String(100), nullable=False)

    confidence = Column(DECIMAL(5, 2), nullable=False)

    analysis_status = Column(
        Enum("completed", "failed", name="analysis_status"),
        default="completed"
    )

    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    gradcam_heatmap_path = Column(String(500), nullable=True)

    gradcam_overlay_path = Column(String(500), nullable=True)
