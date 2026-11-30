# Rencala Frontend

The React web application for **Rencala**, a personal task, schedule, and friends planner.

Built with React, Vite, Tailwind CSS v4, React Router, Axios, Lucide icons, and Anime.js 4. It connects to [Rencala API](https://github.com/Chilliope/rencala-api).

## Features

- Google-only registration and sign-in.
- Google profile photo and verified email used as the primary account identity.
- Optional GitHub account connection and disconnect from Profile.
- Profile settings with a separate, verified notification email.
- Friend discovery, incoming requests, accept/reject, and remove friend.
- Private one-to-one chat available only between accepted friends.
- Dashboard overview with task progress, focus list, and upcoming schedules.
- Task management: create, edit, complete, reopen, delete, search, and filter.
- Monthly calendar with schedule creation, editing, and deletion.
- Responsive floating sidebar and mobile navigation.
- Axios bearer-token integration with session restoration and logout handling.
- Warm beige, khaki, and muted olive visual system with floating panels.
- Anime.js entrance and modal motion with reduced-motion support.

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

Start the API first. Configure the Google OAuth client and optional GitHub OAuth App using the [Rencala API instructions](https://github.com/Chilliope/rencala-api). Run database migrations before starting either application.

Start the frontend:

```bash
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## Google sign-in

The FE sends users to the API's `/auth/google` endpoint. Google returns to the API callback, which verifies OAuth state and the user's verified email, then creates a short-lived one-time login ticket. The frontend exchanges the ticket for a Rencala API bearer token. Password login and password registration are not available.

The Google OAuth authorized redirect URI must match the API's `GOOGLE_CALLBACK_URL` exactly. For local development:

```text
http://localhost:3000/api/v1/auth/google/callback
```

## GitHub connection

GitHub is optional and is connected from the Profile page after signing in with Google. Linking GitHub requests only read access to the public profile. Disconnecting GitHub does not affect Google sign-in.

The GitHub OAuth callback URL must match the API's `GITHUB_CALLBACK_URL`:

```text
http://localhost:3000/api/v1/auth/github/connect/callback
```

## Notification email

The Google verified email is the account identity. A separate notification email can be added in Profile. It must be verified before notification delivery can be enabled. The API uses SMTP for verification links and opt-in friend/message notifications.

## Friends and chat

Search other Rencala users by display name or GitHub username and send a friend request. The recipient must accept before a conversation can be opened. The API checks the accepted relationship for every message read and send. The frontend polls the conversation endpoint for new messages.

## Backend configuration

The API must allow the exact frontend origin through its `CORS_ORIGIN` environment variable. The API also enables credentialed CORS for the HttpOnly OAuth state cookie used while linking GitHub.

```env
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

If Vite starts on another port, add that origin to the API `.env` and restart the API.

## Project structure

```text
src/
├── components/
├── context/
├── lib/
├── pages/
│   ├── Calendar.jsx
│   ├── Chat.jsx
│   ├── Dashboard.jsx
│   ├── Friends.jsx
│   ├── GoogleCallback.jsx
│   ├── Login.jsx
│   ├── Profile.jsx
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

## Security note

For development, the API bearer token is stored in `sessionStorage`. Browser storage is accessible to JavaScript and is exposed if the frontend has an XSS vulnerability. Review the token-storage strategy and add a security policy before production use.

## Author

**Erlang Andriyanputra**

- GitHub: [@Chilliope](https://github.com/Chilliope)
- Instagram: [@almostnovember.wav](https://www.instagram.com/almostnovember.wav/)
- Email: [chilliope48@gmail.com](mailto:chilliope48@gmail.com)
