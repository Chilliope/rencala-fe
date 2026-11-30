# Rencala Frontend

The React web application for **Rencala**, a personal task and schedule planner.

Built with React, Vite, Tailwind CSS v4, React Router, Axios, Lucide icons, and Anime.js 4. It connects to [Rencala API](https://github.com/Chilliope/rencala-api).

## Features

- Sign in and account registration.
- Dashboard overview with task progress, focus list, and upcoming schedules.
- Task management: create, edit, complete, reopen, delete, search, and filter.
- Monthly calendar with schedule creation, editing, and deletion.
- Responsive sidebar and mobile navigation.
- Axios bearer-token integration with session restoration and logout handling.
- Toast feedback, loading states, form validation, and API error messages.
- Warm beige, khaki, and muted olive visual system with floating panels and responsive navigation.
- Anime.js page entrance, staggered content reveal, and modal motion with reduced-motion support.

## Requirements

- Node.js 20.19+ (Node 22+ recommended)
- npm
- A running Rencala API and MySQL database

## Getting started

```bash
git clone https://github.com/Chilliope/rencala-fe.git
cd rencala-fe
npm install
```

Create a `.env` file in the frontend project root:

```env
VITE_API_URL=http://localhost:3000/api/v1
```

Start the API first. Follow the setup in [Rencala API](https://github.com/Chilliope/rencala-api), apply migrations, and run its demo seeder.

Start the frontend:

```bash
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## Backend configuration

The API must allow the exact frontend origin through its `CORS_ORIGIN` environment variable. For the default Vite URL, the API example configuration already includes:

```env
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

If Vite starts on another port, add that exact origin to the API `.env` and restart the API.

## Demo login

The API demo seeder reads credentials from the API project's `.env`:

```env
SEED_USER_EMAIL=demo@rencala.local
SEED_USER_PASSWORD=ChangeThisPassword123!
```

Change the example password before using the account outside a local test environment.

## Project structure

```text
src/
├── components/
│   ├── Brand.jsx
│   ├── EmptyState.jsx
│   ├── Field.jsx
│   ├── LoadingScreen.jsx
│   ├── MainLayout.jsx
│   ├── Modal.jsx
│   ├── ProtectedRoute.jsx
│   ├── ScheduleModal.jsx
│   ├── TaskItem.jsx
│   └── TaskModal.jsx
├── context/
│   ├── AuthContext.jsx
│   └── ToastContext.jsx
├── lib/
│   ├── api.js
│   └── date.js
├── pages/
│   ├── Calendar.jsx
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   └── Tasks.jsx
├── App.jsx
├── index.css
└── main.jsx
```

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build static production assets |
| `npm run preview` | Preview the production build locally |

Anime.js is used for subtle interface motion. See the [Anime.js v4 documentation](https://animejs.com/documentation/) for its animation API.

## Authentication note

For development, the API access token is stored in `sessionStorage` and sent through the Axios `Authorization: Bearer` header. This is convenient for testing but JavaScript-accessible storage is exposed to XSS. Review the authentication/storage strategy and add a security policy before production use.

## Author

**Erlang Andriyanputra**

- GitHub: [@Chilliope](https://github.com/Chilliope)
- Instagram: [@almostnovember.wav](https://www.instagram.com/almostnovember.wav/)
- Email: [chilliope48@gmail.com](mailto:chilliope48@gmail.com)
