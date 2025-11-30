from sqlalchemy.orm import Session
from uuid import UUID
from app.models import user as user_models
from app.schemas import user as user_schemas
from app.schemas import chat as chat_schemas


# User CRUD operations
def get_user(db: Session, user_id: UUID):
    return (
        db.query(user_models.User).filter(user_models.User.id == str(user_id)).first()
    )


def get_user_by_name(db: Session, name: str):
    return db.query(user_models.User).filter(user_models.User.name == name).first()


def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(user_models.User).offset(skip).limit(limit).all()


def create_user(db: Session, user: user_schemas.UserCreate):
    db_user = user_models.User(**user.model_dump())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


# JourneyHistory CRUD operations
def get_journey_histories(db: Session, skip: int = 0, limit: int = 100):
    return db.query(user_models.JourneyHistory).offset(skip).limit(limit).all()


def get_journey_history(db: Session, journey_id: UUID):
    return (
        db.query(user_models.JourneyHistory)
        .filter(user_models.JourneyHistory.id == str(journey_id))
        .first()
    )


def create_user_journey_history(
    db: Session, journey_history: user_schemas.JourneyHistoryCreate, user_id: UUID
):
    db_journey = user_models.JourneyHistory(
        **journey_history.model_dump(), user_id=str(user_id)
    )
    db.add(db_journey)
    db.commit()
    db.refresh(db_journey)
    return db_journey


def get_journey_histories_by_user(db: Session, user_id: UUID):
    return (
        db.query(user_models.JourneyHistory)
        .filter(user_models.JourneyHistory.user_id == str(user_id))
        .all()
    )


# ChatHistory CRUD operations
def create_chat_message(
    db: Session, message: chat_schemas.ChatMessageCreate, user_id: UUID
):
    db_message = user_models.UserChatHistory(
        **message.model_dump(), user_id=str(user_id)
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message


def get_chat_history_by_user(db: Session, user_id: UUID):
    return (
        db.query(user_models.UserChatHistory)
        .filter(user_models.UserChatHistory.user_id == str(user_id))
        .order_by(user_models.UserChatHistory.timestamp)
        .all()
    )


# Update user levels
def update_user_levels(db: Session, user_id: UUID, levels: user_schemas.UserLevels):
    db_user = get_user(db, user_id=user_id)
    if db_user:
        update_data = levels.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_user, key, value)
        db.commit()
        db.refresh(db_user)
    return db_user
