from fastapi import APIRouter, HTTPException
import numpy as np

from typing import List
from geopy.geocoders import Nominatim

from app.schemas.travel import (
    DestinationRequest,
    DestinationResponse,
    TravelPlanResponse,
    Point,
    RouteRequest,
    RouteType,
    TravelRoute,
    RouteResponse,
)
from app.services.routes_service import get_all_routes, generate_random_points
from app.core.settings import settings

router = APIRouter(prefix="/travel")


@router.post("/destination")
async def add_destination(destination: DestinationRequest) -> DestinationResponse:
    geolocator = Nominatim(user_agent="my_app")
    location = geolocator.geocode(destination.destination)
    return DestinationResponse(
        latitude=location.latitude,
        longitude=location.longitude,
        population_density=np.random.randint(0, 2000),
        sun_exposure_index=np.random.uniform(0.0, 0.7),
        moisture_index=np.random.uniform(0.0, 0.7),
        vegetation_index=np.random.uniform(0.0, 0.7),
    )


@router.get("/travel_plan/")
async def get_travel_plan(
    latitude: float, longitude: float, n: int = 5, radius_km: float = 10.0
):
    points = generate_random_points(latitude, longitude, n, radius_km)

    return TravelPlanResponse(
        center=Point(latitude=latitude, longitude=longitude),
        radius_km=radius_km,
        n=n,
        points=points,
    )


@router.post("/routes", response_model=RouteResponse)
async def get_routes(request: RouteRequest):
    if not settings.GOOGLE_MAPS_API_KEY:
        raise HTTPException(
            status_code=500, detail="Google Maps API key not configured"
        )
    try:
        # Get all routes from the service
        all_routes_data = get_all_routes(
            api_key=settings.GOOGLE_MAPS_API_KEY,
            origin_lat=request.origin.latitude,
            origin_lng=request.origin.longitude,
            dest_lat=request.destination.latitude,
            dest_lng=request.destination.longitude,
        )

        # Transform to response model
        travel_routes: List[TravelRoute] = []

        for mode, routes in all_routes_data.items():
            for route_data in routes:
                # Convert coordinates to Point objects
                route_points = [
                    Point(latitude=coord[0], longitude=coord[1])
                    for coord in route_data["coordinates"]
                ]

                travel_route = TravelRoute(
                    type=RouteType(mode),
                    origin=request.origin,
                    emissions_kg=route_data.get("emissions_kg"),
                    destination=request.destination,
                    route=route_points,
                )

                travel_routes.append(travel_route)

        return RouteResponse(routes=travel_routes)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching routes: {str(e)}")
