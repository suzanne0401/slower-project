from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Tuple
from uuid import UUID
from .travel import TravelRoute


# New schema to define the structure of a single path in a journey
class JourneyPath(BaseModel):
    coordinates: List[Tuple[float, float]]
    distance_meters: int
    duration_seconds: int
    summary: str
    emissions_kg: float
    mode: str


# JourneyHistory Schemas
class JourneyHistoryBase(BaseModel):
    city: Optional[str] = None
    rating: Optional[int] = None
    description: Optional[str] = None


class JourneyHistoryCreate(JourneyHistoryBase):
    paths: List[dict]


class JourneyHistory(JourneyHistoryBase):
    id: UUID
    user_id: UUID
    paths: Optional[List[JourneyPath]] = None  # Use the new JourneyPath schema

    model_config = ConfigDict(from_attributes=True)


# New schema for list views, omitting the heavy 'paths' field
class JourneyHistorySummary(JourneyHistoryBase):
    id: UUID
    user_id: UUID

    model_config = ConfigDict(from_attributes=True)


# User Schemas
class UserBase(BaseModel):
    name: str
    leaves_balance: Optional[int] = 0
    energy_level: Optional[int] = 0
    reset_level: Optional[int] = 0
    inspiration_level: Optional[int] = 0


class UserCreate(UserBase):
    pass


class UserLevels(BaseModel):
    energy_level: Optional[int] = None
    reset_level: Optional[int] = None
    inspiration_level: Optional[int] = None


class User(UserBase, UserLevels):
    id: UUID
    journey_histories: List[JourneyHistorySummary] = []

    model_config = ConfigDict(from_attributes=True)
