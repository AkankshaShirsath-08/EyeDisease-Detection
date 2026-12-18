
from sqlalchemy import Column, Integer, DECIMAL, ForeignKey
from app.database import Base


class PredictionScore(Base):
    __tablename__ = "prediction_scores"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    analysis_id = Column(
        Integer,
        ForeignKey("analyses.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    cataract_score = Column(DECIMAL(5, 2), nullable=False)
    diabetic_retinopathy_score = Column(DECIMAL(5, 2), nullable=False)
    glaucoma_score = Column(DECIMAL(5, 2), nullable=False)
    normal_score = Column(DECIMAL(5, 2), nullable=False)
