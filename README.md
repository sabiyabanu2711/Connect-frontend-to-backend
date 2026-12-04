# DevNotes — Full-Stack React & Express Blog

A clean, modular full-stack blog application connecting a React (Vite + React Router) frontend to a Node.js + Express REST API with full CRUD support (list, view, create, edit, and delete posts).

## Project Structure

```text
├── dev.js                    # Runs backend & frontend together
├── package.json              # Root convenience scripts
├── postman_collection.json   # Ready-to-import Postman API test collection
├── backend/
│   ├── .env.example          # Environment variable template
│   ├── server.js             # Express entry point, CORS, error handling
│   ├── config/db.js          # JSON file persistence layer
│   ├── controllers/
│   │   └── postController.js # Request validation & HTTP responses
│   ├── routes/
│   │   └── postRoutes.js     # REST routes for /api/posts
│   ├── data/posts.json       # Seeded blog posts storage
│   └── test-api.js           # Automated API endpoint tests
└── frontend/
    ├── .env.example          # Frontend API base URL template
    └── src/
        ├── api/postsApi.js   # Fetch API client
        ├── utils/formatters.js
        └── components/
            ├── Header.jsx
            ├── PostList.jsx
            ├── PostCard.jsx
            ├── PostDetail.jsx
            ├── PostForm.jsx
            ├── ConfirmModal.jsx
            └── StatusMessage.jsx
```

## Quick Start

1. **Install dependencies**

   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. **Configure environment variables** (optional — defaults already work locally; copy `.env.example` to `.env` if customizing)
   - `backend/.env` (`PORT=5000`, `CLIENT_ORIGIN=http://localhost:5173,http://localhost:5174`, `DATA_FILE=./data/posts.json`)
   - `frontend/.env` (`VITE_API_URL=http://localhost:5000/api`)

3. **Run both servers**

   ```bash
   npm run dev
   ```

   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`

   Or run them individually:

   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/posts` | List all posts (supports `?search=` and `?category=`) |
| `GET` | `/api/posts/:id` | Get a single post by ID |
| `POST` | `/api/posts` | Create a new post (`title`, `author`, `category`, `content`) |
| `PUT` | `/api/posts/:id` | Update an existing post |
| `DELETE` | `/api/posts/:id` | Delete a post |

Import `postman_collection.json` into Postman to test every endpoint directly, or run the automated API test suite:

```bash
npm run test:api
```

## Submission Note (What I Built & What I Learned)

- **One-sentence deliverable:** A full-stack React blog application integrated with an Express REST API that supports listing, viewing, creating, editing, and deleting posts with clean loading, error, and success states.
- **What I built:** A layered Node.js/Express backend (separating routes, controllers, environment config, and data storage) connected via `fetch` to small, focused React components using React Router for navigation.
- **What I learned:** How to structure Express APIs cleanly with environment variables and proper HTTP status codes, verify CRUD endpoints before frontend integration, handle loading/error/success states explicitly in React, and keep component state close to where it is used.

