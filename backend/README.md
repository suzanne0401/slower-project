# Run backend (FastAPI)

Prerequisite
- Python 3.12 installed (check with `python --version` or `py -3.12 --version`).
- Docker installed (for running PostgreSQL database).

## Run PostgreSQL Database

Start the PostgreSQL database using Docker Compose:

```bash
> cd backend
> docker compose up -d
```

Stop the database:

```bash
> docker compose down
```

To stop and remove all data:

```bash
> docker compose down -v
```

## Database Migrations (Alembic)

Apply the current database structure:

```bash
> cd backend
> alembic upgrade head
```

To create a new migration after modifying models:

```bash
> alembic revision --autogenerate -m "description of changes"
> alembic upgrade head
```

To downgrade to a previous migration:

```bash
> alembic downgrade -1
```

## Run FastAPI Application

Quick steps (repo root):

Windows
```bash
> python -m venv .venv
> .venv\Scripts\activate
> pip install -r requirements.txt
> fastapi dev backend\main.py
```

macOS / Linux
```bash
> cd backend
> python3.12 -m venv .venv
> source .venv/bin/activate
> pip install -r requirements.txt
> fastapi dev backend\main.py
```