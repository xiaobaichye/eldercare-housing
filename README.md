# ElderCare Housing System

ElderCare Housing is a full-stack web application that helps users discover and compare eldercare facilities in Singapore. It also supports facility reviews and bookmarks, facility-ownership claims by staff, and administrative moderation.

This project was developed for NTU SC2006 Software Engineering.

![System architecture](Diagrams/System%20Architecture%20Diagram.png)

## Features

- Search and browse eldercare facilities
- View facility details, availability, pricing, location, and contact information
- Register and sign in with JWT-based authentication
- Bookmark facilities and manage a user profile
- Submit facility reviews and report inappropriate reviews
- Submit facility-ownership claims as a staff member
- Review claims and reported content through administrator workflows
- Request password-reset links by email

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Data fetching | Axios, TanStack Query |
| Maps | Leaflet, React Leaflet |
| Backend | Django, Django REST Framework |
| Authentication | Simple JWT |
| Database | SQLite |

## Project structure

```text
.
├── app/
│   ├── backend/       # Django REST API
│   └── frontend/      # React and TypeScript client
├── Diagrams/          # UML and architecture diagrams
├── Software Requirement Specification.pdf
└── Testing.pdf
```

## Getting started

### Prerequisites

- Python 3.10 or newer
- Node.js 18 or newer
- npm

### 1. Set up the backend

From the repository root:

```bash
cd app/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create `app/backend/.env`:

```env
DEBUG=True
DJANGO_SECRET_KEY=replace-with-a-local-development-secret
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
FRONTEND_URL=http://localhost:5173
```

Email-based password resets additionally require Gmail SMTP credentials:

```env
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-google-app-password
```

Do not commit the `.env` file or real credentials.

Create the database, optionally add the supplied sample data, and start Django:

```bash
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

The API will be available at `http://localhost:8000`.

### 2. Set up the frontend

Open a second terminal from the repository root:

```bash
cd app/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. During local development, Vite proxies requests from `/api` to the Django server at `http://localhost:8000`.

## Sample accounts

Running `python manage.py seed_data` creates these development accounts:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@eldercare.sg` | `Admin123*` |
| Client | `alice@example.com` | `Password123*` |
| Facility staff | `staff1@brighthillhome.org.sg` | `Staff123*` |

These credentials are for local demonstration only and must not be used in production.

## Useful commands

Build the frontend for production:

```bash
cd app/frontend
npm run build
```

Create a Django administrator manually:

```bash
cd app/backend
source .venv/bin/activate
python manage.py createsuperuser
```

## Documentation and demo

- [Demo video](https://www.youtube.com/watch?v=f-l3QYDXnio)
- [Software Requirements Specification](Software%20Requirement%20Specification.pdf)
- [Testing report](Testing.pdf)
- [System diagrams](Diagrams/)

## Disclaimer

The facility records and availability information included with the seed data are for demonstration purposes. Verify information directly with the relevant care provider before making real-world decisions.
