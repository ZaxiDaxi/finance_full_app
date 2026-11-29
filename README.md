# MoneyWise Tracker

MoneyWise Tracker is a personal finance web app built for the INFO653 backend course. Users can record income and expenses, review spending by category, and set aside funds for savings goals.

## Collaborators

- Piseth Dararith
- Hun Teng
- Kou Sok Panha

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router, Tailwind CSS |
| Backend | Node.js, Express 5, JWT access tokens, bcrypt password hashing |
| Database | MySQL hosted on Layerbase, with local MySQL supported for development |

## Folder structure

```text
.
├── README.md
├── backend/
│   ├── README.md       # API and database setup
│   ├── ENDPOINTS.md    # Endpoint reference
│   ├── openapi.yaml    # Swagger-compatible API specification
│   ├── server.js       # Express entry point
│   ├── scripts/        # Database and development commands
│   └── src/
│       ├── controller/ # Request handlers
│       ├── database/   # MySQL schema and seed data
│       ├── middleware/ # Authentication and file uploads
│       └── router/     # API routes
└── frontend/
    ├── README.md       # Web app setup
    ├── .env.example    # API connection settings for Vite
    ├── public/         # Static files
    └── src/
        ├── components/ # Reusable UI components
        ├── context/    # Shared application state
        ├── lib/        # API client
        └── pages/      # Application screens
```

## Local setup

1. From the `backend/` folder, configure MySQL, load the sample data, and start the API. Follow the [backend setup guide](backend/README.md#setup).
2. Leave the API running and open a second terminal in the `frontend/` folder. Follow the [frontend setup guide](frontend/README.md#getting-started) to install dependencies and launch the web app.
