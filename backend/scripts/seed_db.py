import sys
import os
from typing import List, Dict

# Add the project root to the Python path to allow importing from 'backend'
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.app.database import SessionLocal
from app.models.user import User
from app.models.user import JourneyHistory
from app.services.routes_service import get_all_routes, generate_random_points
from app.core.settings import settings

from geopy.geocoders import Nominatim


def seed_users():
    """Seeds the database with initial users if they don't already exist."""
    db = SessionLocal()
    try:
        print("Seeding users...")
        users_to_seed = [
            {"name": "admin"},
            {"name": "john_doe"},
            {"name": "jane_doe"},
            {"name": "test_user"},
            {"name": "another_user"},
        ]

        for user_data in users_to_seed:
            user = db.query(User).filter_by(name=user_data["name"]).first()
            if not user:
                new_user = User(
                    name=user_data["name"],
                )
                db.add(new_user)
                print(f"User '{user_data['name']}' added.")
            else:
                print(f"User with name '{user_data['name']}' already exists. Skipping.")

        db.commit()
        print("User seeding complete.")

    except Exception as e:
        print(f"An error occurred during user seeding: {e}")
        db.rollback()
    finally:
        db.close()


def seed_journey_histories():
    """Clears and seeds the database with initial journey histories."""
    db = SessionLocal()
    try:
        if not settings.GOOGLE_MAPS_API_KEY:
            print(
                "Google Maps API key not configured. Skipping journey history seeding."
            )
            return

        print("Clearing existing JourneyHistory data...")
        db.query(JourneyHistory).delete()
        print("JourneyHistory table cleared.")

        print("Seeding journey histories...")
        admin_user = db.query(User).filter_by(name="admin").first()
        if not admin_user:
            print("Admin user not found. Please seed users first.")
            return

        geolocator = Nominatim(user_agent="journey_seeder")
        cities = {"Wrocław": 3, "Kraków": 2}
        journey_descriptions = [
            "A wonderful trip through the old town.",
            "Exploring the beautiful parks and rivers.",
            "A cultural journey visiting museums and galleries.",
            "Weekend getaway to see the sights.",
            "A foodie tour of the best local spots.",
        ]

        journey_index = 0
        for city, num_journeys in cities.items():
            location = geolocator.geocode(city)
            if not location:
                print(f"Could not find coordinates for {city}. Skipping.")
                continue

            print(f"Generating {num_journeys} journeys for {city}...")
            # Generate random points for destinations
            points = generate_random_points(
                location.latitude, location.longitude, num_journeys, radius_km=5.0
            )

            for i in range(num_journeys):
                destination_point = points[i]

                # Get routes from city center to the random point
                all_routes_data = get_all_routes(
                    api_key=settings.GOOGLE_MAPS_API_KEY,
                    origin_lat=location.latitude,
                    origin_lng=location.longitude,
                    dest_lat=destination_point.latitude,
                    dest_lng=destination_point.longitude,
                )

                # Flatten the routes from all modes into a single list
                paths_data: List[Dict] = []
                for mode, routes in all_routes_data.items():
                    for route in routes:
                        route["mode"] = mode
                        paths_data.append(route)

                if not paths_data:
                    print(
                        f"Could not generate paths for a journey in {city}. Skipping."
                    )
                    continue

                new_journey = JourneyHistory(
                    user_id=admin_user.id,
                    city=city,
                    paths=paths_data,
                    rating=(journey_index % 5) + 1,
                    description=journey_descriptions[journey_index],
                )
                db.add(new_journey)
                print(f"Added journey in {city} for user '{admin_user.name}'.")
                journey_index += 1

        db.commit()
        print("Journey history seeding complete.")

    except Exception as e:
        print(f"An error occurred during journey history seeding: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    print("Starting database seeding process...")
    seed_users()
    seed_journey_histories()
    print("Seeding process finished.")
