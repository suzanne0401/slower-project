from fastapi import FastAPI
from .routes import user, travel
from .logging_config import setup_logging
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()

# Lista dozwolonych adresów
origins = [
    "*",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(travel.router)
app.include_router(user.router)


@app.get("/")
def read_root():
    return {"message": "Welcome to the Green Travel API"}
