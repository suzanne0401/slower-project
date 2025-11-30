from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import json

from .. import crud, schemas
from ..schemas import chat as chat_schemas
from ..database import SessionLocal
from ..services import ai_service

router = APIRouter()


# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# User routes
@router.post("/users/", response_model=schemas.user.User)
def create_user(user: schemas.user.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.user.get_user_by_name(db, name=user.name)
    if db_user:
        raise HTTPException(status_code=400, detail="Name already registered")
    return crud.user.create_user(db=db, user=user)


@router.get("/users/", response_model=List[schemas.user.User])
def read_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    users = crud.user.get_users(db, skip=skip, limit=limit)
    return users


@router.get("/users/{user_id}", response_model=schemas.user.User)
def read_user(user_id: UUID, db: Session = Depends(get_db)):
    db_user = crud.user.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user


# User levels routes
@router.patch("/users/{user_id}/levels", response_model=schemas.user.User)
def update_user_levels(
    user_id: UUID,
    levels: schemas.user.UserLevels,
    db: Session = Depends(get_db),
):
    db_user = crud.user.update_user_levels(db, user_id=user_id, levels=levels)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user


@router.get("/users/{user_id}/levels", response_model=schemas.user.UserLevels)
def get_user_levels(user_id: UUID, db: Session = Depends(get_db)):
    db_user = crud.user.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user


# JourneyHistory routes
@router.post("/users/{user_id}/journeys/", response_model=schemas.user.JourneyHistory)
def create_journey_for_user(
    user_id: UUID,
    journey: schemas.user.JourneyHistoryCreate,
    db: Session = Depends(get_db),
):
    return crud.user.create_user_journey_history(
        db=db, journey_history=journey, user_id=user_id
    )


@router.get(
    "/users/{user_id}/journeys/",
    response_model=List[schemas.user.JourneyHistorySummary],  # Use summary schema
)
def read_user_journeys(user_id: UUID, db: Session = Depends(get_db)):
    journeys = crud.user.get_journey_histories_by_user(db, user_id=user_id)
    return journeys


@router.get(
    "/journeys/", response_model=List[schemas.user.JourneyHistorySummary]
)  # Use summary schema
def read_journeys(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    journeys = crud.user.get_journey_histories(db, skip=skip, limit=limit)
    return journeys


@router.get("/journeys/{journey_id}", response_model=schemas.user.JourneyHistory)
def read_journey(journey_id: UUID, db: Session = Depends(get_db)):
    journey = crud.user.get_journey_history(db, journey_id=journey_id)
    if journey is None:
        raise HTTPException(status_code=404, detail="Journey not found")
    return journey


# Chat history routes
@router.post("/users/{user_id}/chat/", response_model=chat_schemas.ChatMessage)
def create_chat_message_for_user(
    user_id: UUID,
    message: chat_schemas.ChatMessageCreate,
    db: Session = Depends(get_db),
):
    # Check if user exists
    user = crud.user.get_user(db, user_id=user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    # 1. Save the user's message
    crud.user.create_chat_message(db=db, message=message, user_id=user_id)

    # 2. Get the updated chat history
    chat_history = crud.user.get_chat_history_by_user(db, user_id=user_id)

    # 3. Generate a response from the AI service
    ai_response_text = ai_service.chat(message.message, chat_history)

    assistant_message_text = ""

    # 4. Check if the response is JSON for updating user levels
    try:
        # Attempt to parse the response as JSON
        level_data = json.loads(ai_response_text)
        if all(
            k in level_data
            for k in ["energy_level", "inspiration_level", "reset_level"]
        ):
            levels = schemas.user.UserLevels(
                energy_level=int(level_data["energy_level"] * 100),
                inspiration_level=int(level_data["inspiration_level"] * 100),
                reset_level=int(level_data["reset_level"] * 100),
            )
            crud.user.update_user_levels(db, user_id=user_id, levels=levels)
            assistant_message_text = (
                "Thanks! I’ve updated your profile based on our conversation. 🐾"
            )
    except (json.JSONDecodeError, TypeError):
        # If it's not JSON, use the response as a regular message
        assistant_message_text = ai_response_text

    # 5. Save the assistant's message
    assistant_message = chat_schemas.ChatMessageCreate(
        role=chat_schemas.ChatRole.ASSISTANT,
        message=assistant_message_text,
    )
    db_assistant_message = crud.user.create_chat_message(
        db=db, message=assistant_message, user_id=user_id
    )

    return db_assistant_message


@router.get("/users/{user_id}/chat/", response_model=List[chat_schemas.ChatMessage])
def read_user_chat_history(user_id: UUID, db: Session = Depends(get_db)):
    # Check if user exists
    user = crud.user.get_user(db, user_id=user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return crud.user.get_chat_history_by_user(db, user_id=user_id)
