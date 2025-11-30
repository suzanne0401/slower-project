from pydantic import BaseModel, Field
from enum import Enum
from typing import List


class DestinationRequest(BaseModel):
    destination: str


class DestinationResponse(BaseModel):
    latitude: float
    longitude: float
    vegetation_index: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Normalized Difference Vegetation Index (NDVI).",
    )
    population_density: int = Field(
        ..., ge=0, description="Population density (people per square kilometer)."
    )
    sun_exposure_index: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Sun Exposure Index (SEI) indicating average sun exposure.",
    )
    moisture_index: float = Field(
        ..., ge=0.0, le=1.0, description="Moisture Index (MI) indicating soil moisture."
    )


class Point(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class DiscoveredPoint(Point):
    vegetation_index: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Normalized Difference Vegetation Index (NDVI).",
    )
    population_density: int = Field(
        ..., ge=0, description="Population density (people per square kilometer)."
    )
    sun_exposure_index: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Sun Exposure Index (SEI) indicating average sun exposure.",
    )
    moisture_index: float = Field(
        ..., ge=0.0, le=1.0, description="Moisture Index (MI) indicating soil moisture."
    )
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class TravelPlanResponse(BaseModel):
    center: Point
    radius_km: float = Field(
        ..., gt=0, description="Promień losowania punktów w kilometrach."
    )
    n: int = Field(..., ge=1, description="Liczba punktów w odpowiedzi.")
    points: List[DiscoveredPoint]


class RouteRequest(BaseModel):
    origin: Point
    destination: Point


class RouteType(str, Enum):
    driving = "driving"
    walking = "walking"
    transit = "transit"
    bicycling = "bicycling"


class TravelRoute(BaseModel):
    type: RouteType
    emissions_kg: float = Field(
        ..., ge=0, description="Estimated CO2 emissions in kilograms."
    )
    origin: Point
    destination: Point
    route: List[Point]


class RouteResponse(BaseModel):
    routes: List[TravelRoute]
