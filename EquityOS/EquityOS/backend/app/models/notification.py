from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Enum as SQLEnum
from sqlalchemy.sql import func
from backend.app.database import Base
import enum

class NotificationType(str, enum.Enum):
    HIGH_SCORE_TARGET = "high_score_target"
    PORTFOLIO_ALERT = "portfolio_alert"
    EXIT_OPPORTUNITY = "exit_opportunity"
    SYSTEM = "system"

class NotificationSeverity(str, enum.Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    type = Column(SQLEnum(NotificationType), nullable=False)
    severity = Column(SQLEnum(NotificationSeverity), default=NotificationSeverity.INFO)
    message = Column(String, nullable=False)
    read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
