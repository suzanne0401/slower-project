from typing import List, Optional
from sqlalchemy import DateTime, String, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB
from app.app.database import Base

from uuid import uuid4
from datetime import datetime


class User(Base):
    __tablename__ = "user_account"
    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    name: Mapped[str] = mapped_column(String(30))
    leaves_balance: Mapped[Optional[int]] = mapped_column(default=0)
    energy_level: Mapped[Optional[int]] = mapped_column(default=100)
    reset_level: Mapped[Optional[int]] = mapped_column(default=100)
    inspiration_level: Mapped[Optional[int]] = mapped_column(default=100)

    journey_histories: Mapped[List["JourneyHistory"]] = relationship(
        "JourneyHistory", back_populates="user", cascade="all, delete-orphan"
    )
    chat_histories: Mapped[List["UserChatHistory"]] = relationship(
        "UserChatHistory", back_populates="user", cascade="all, delete-orphan"
    )


class JourneyHistory(Base):
    __tablename__ = "journey_history"
    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    user_id: Mapped[str] = mapped_column(ForeignKey("user_account.id"))
    city: Mapped[Optional[str]] = mapped_column(String(50), default=None)
    paths: Mapped[Optional[List[dict]]] = mapped_column(JSONB, nullable=True)
    rating: Mapped[Optional[int]] = mapped_column(default=None)
    description: Mapped[Optional[str]] = mapped_column(default=None)

    user: Mapped["User"] = relationship(back_populates="journey_histories")


class UserChatHistory(Base):
    __tablename__ = "user_chat_history"
    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    user_id: Mapped[str] = mapped_column(ForeignKey("user_account.id"))
    role: Mapped[str] = mapped_column(String(20))
    message: Mapped[str] = mapped_column(Text)
    timestamp: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )

    user: Mapped["User"] = relationship(back_populates="chat_histories")
