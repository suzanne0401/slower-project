import googlemaps
from datetime import datetime
from typing import List, Dict, Tuple
import math
import random

from app.schemas.travel import DiscoveredPoint


EMISSIONS_MULTIPLIERS = {
    "driving": 0.000192 / 10,  # 192g CO2/km (average car)
    "walking": 0.0,  # 0g CO2/km
    "bicycling": 0.0,  # 0g CO2/km
    "transit": 0.000089 / 10,  # 89g CO2/km (average public transport)
}


def generate_random_points(
    latitude: float, longitude: float, n: int, radius_km: float
) -> List[DiscoveredPoint]:
    # RETURNING RANDOM POINTS FOR DEMO PURPOSES
    points: List[DiscoveredPoint] = []
    for _ in range(n):
        r = radius_km * math.sqrt(random.random())
        theta = random.uniform(0, 2 * math.pi)

        d_lat = r / 111.32
        d_lon = r / (111.32 * math.cos(math.radians(latitude)))

        new_lat = latitude + d_lat * math.sin(theta)
        new_lon = longitude + d_lon * math.cos(theta)

        points.append(
            DiscoveredPoint(
                latitude=new_lat,
                longitude=new_lon,
                vegetation_index=random.uniform(0.5, 1),
                population_density=random.randint(0, 1000),
                sun_exposure_index=random.uniform(0.5, 1),
                moisture_index=random.uniform(0.5, 1),
            )
        )
    return points


def calculate_emissions(distance_meters: float, mode: str) -> float:
    multiplier = EMISSIONS_MULTIPLIERS.get(mode, 0.0)
    emissions_kg = distance_meters * multiplier
    return round(emissions_kg, 3)


def decode_polyline(polyline_str: str) -> List[Tuple[float, float]]:
    coords = []
    index = 0
    lat = 0
    lng = 0

    while index < len(polyline_str):
        # Decode latitude
        shift = 0
        result = 0
        while True:
            b = ord(polyline_str[index]) - 63
            index += 1
            result |= (b & 0x1F) << shift
            shift += 5
            if b < 0x20:
                break
        dlat = ~(result >> 1) if result & 1 else result >> 1
        lat += dlat

        # Decode longitude
        shift = 0
        result = 0
        while True:
            b = ord(polyline_str[index]) - 63
            index += 1
            result |= (b & 0x1F) << shift
            shift += 5
            if b < 0x20:
                break
        dlng = ~(result >> 1) if result & 1 else result >> 1
        lng += dlng

        coords.append((lat / 1e5, lng / 1e5))

    return coords


def get_routes_for_mode(
    api_key: str,
    origin_lat: float,
    origin_lng: float,
    dest_lat: float,
    dest_lng: float,
    mode: str,
    departure_datetime: datetime = None,
) -> List[Dict]:
    gmaps = googlemaps.Client(key=api_key)

    origin = f"{origin_lat},{origin_lng}"
    destination = f"{dest_lat},{dest_lng}"

    if departure_datetime is None:
        departure_datetime = datetime.now()

    try:
        directions_result = gmaps.directions(
            origin,
            destination,
            mode=mode,
            departure_time=departure_datetime,
            alternatives=True,
        )

        if not directions_result:
            return []

        routes = []
        for route in directions_result:
            polyline_str = route["overview_polyline"]["points"]
            path_coordinates = decode_polyline(polyline_str)

            leg = route["legs"][0]

            route_data = {
                "polyline": polyline_str,  # Add the encoded polyline
                "coordinates": path_coordinates,
                "distance_meters": leg["distance"]["value"],
                "duration_seconds": leg["duration"]["value"],
                "summary": route.get("summary", ""),
                "emissions_kg": calculate_emissions(leg["distance"]["value"], mode),
            }

            routes.append(route_data)

        return routes

    except Exception as e:
        print(f"Error fetching routes for {mode}: {str(e)}")
        return []


def get_all_routes(
    api_key: str,
    origin_lat: float,
    origin_lng: float,
    dest_lat: float,
    dest_lng: float,
    departure_datetime: datetime = None,
) -> Dict[str, List[Dict]]:
    transport_modes = ["driving", "walking", "bicycling", "transit"]

    all_routes = {}
    for mode in transport_modes:
        routes = get_routes_for_mode(
            api_key,
            origin_lat,
            origin_lng,
            dest_lat,
            dest_lng,
            mode,
            departure_datetime,
        )
        all_routes[mode] = routes

    return all_routes
