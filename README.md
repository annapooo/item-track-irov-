# EyeROV Equipment Tracker

A full-stack equipment management application developed as part of the EyeROV take-home assignment. It enables administrators to manage equipment records, monitor equipment status, and receive real-time updates across multiple connected browser sessions.

Built using the MERN stack, Socket.IO, JWT authentication, and Docker.

## Features

- **Equipment Management:** Create, view, update, and delete equipment records.
- **Real-time Updates:** Synchronize equipment changes across connected browser sessions using Socket.IO.
- **Admin Authentication:** Secure login using JWT and bcrypt password hashing.
- **Input Validation:** Validate required fields, equipment types, statuses, and MongoDB IDs.
- **Docker Support:** Run the frontend and backend using Docker Compose.
- **Responsive UI:** Simple and responsive equipment management dashboard.

## Tech Stack

| Layer                   | Technologies                  |
| ----------------------- | ----------------------------- |
| Frontend                | React, Vite, JavaScript, CSS  |
| Backend                 | Node.js, Express.js           |
| Database                | MongoDB Atlas, Mongoose       |
| Authentication          | JWT, bcryptjs                 |
| Real-time Communication | Socket.IO                     |
| Containerization        | Docker, Docker Compose, Nginx |

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- MongoDB Atlas account (or an accessible MongoDB instance)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/annapooo/item-track-irov-
cd item-track-irov-
```

### 2. Configure Environment Variables

Example environment files are provided for both the backend and frontend.

Copy the example files to create your local environment files.

**Backend:**

```bash
cp backend/.env.example backend/.env
```

**Frontend:**

```bash
cp frontend/.env.example frontend/.env
```

#### Backend Configuration — `backend/.env`

Update the following variables:

| Variable         | Description                                         |
| ---------------- | --------------------------------------------------- |
| `MONGODB_URL`    | MongoDB Atlas connection string                     |
| `JWT_SECRET`     | Secret key used for JWT signing and verification    |
| `ADMIN_EMAIL`    | Email address for the initial administrator account |
| `ADMIN_PASSWORD` | Password for the initial administrator account      |

Example:

```env
MONGODB_URL=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>
JWT_SECRET=replace_with_your_own_random_secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_password
```

Replace all placeholders with your own values.

Ensure your MongoDB Atlas Network Access settings allow connections from the machine running Docker.

#### Frontend Configuration — `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

This URL is used for local frontend development. When running through Docker, the frontend image uses `/api` as its API URL, and Nginx proxies requests to the backend container.

### 3. Build and Start the Application

Ensure Docker Desktop is running.

From the project root directory, execute:

```bash
docker compose up --build
```

Docker Compose builds and starts the frontend and backend containers. The backend connects to MongoDB Atlas using the environment variables configured in `backend/.env`.

### 4. Access the Application

Once the containers are running, open:

[**http://localhost:8080**](http://localhost:8080)

### 5. Create the Administrator Account

After the backend container has started, open another terminal from the project root and execute:

```bash
docker compose exec backend node scripts/createAdmin.js
```

The script reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the backend environment configuration.

It checks whether the administrator already exists. If not, it hashes the password using bcrypt and creates the administrator account in MongoDB.

Use the configured email and password to log in.

### 6. Stop the Application

To stop and remove the running containers:

```bash
docker compose down
```

To run the application in the background:

```bash
docker compose up --build -d
```

## API Documentation

Base URL: `/api`

All equipment management endpoints require JWT authentication.

| Method | Endpoint      | Description                                     | Authentication |
| ------ | ------------- | ----------------------------------------------- | -------------- |
| POST   | `/auth/login` | Authenticate an administrator and receive a JWT | No             |
| GET    | `/items`      | Retrieve all equipment records                  | Yes            |
| POST   | `/items`      | Create a new equipment record                   | Yes            |
| PATCH  | `/items/:id`  | Update an equipment record                      | Yes            |
| DELETE | `/items/:id`  | Delete an equipment record                      | Yes            |

Protected endpoints require the following request header:

```http
Authorization: Bearer <your_jwt_token>
```

## Data Model

### Equipment

| Field       | Type     | Description                        |
| ----------- | -------- | ---------------------------------- |
| `_id`       | ObjectId | Unique equipment identifier        |
| `name`      | String   | Equipment name (required, trimmed) |
| `type`      | String   | Equipment category                 |
| `status`    | String   | Current equipment status           |
| `createdAt` | Date     | Record creation timestamp          |
| `updatedAt` | Date     | Last update timestamp              |

**Allowed Equipment Types:**

- `thruster`
- `camera`
- `sensor`
- `battery`
- `cable`
- `laptop`
- `other`

**Allowed Equipment Statuses:**

- `available`
- `ordered`
- `broken`
- `in_use`

### Administrator

- `email` — unique, lowercase, and trimmed email address.
- `password` — bcrypt-hashed password.
- `role` — administrator role.

## Real-time Communication

Socket.IO enables live synchronization between connected browser sessions.

| Event          | Trigger                           | Client Behaviour               |
| -------------- | --------------------------------- | ------------------------------ |
| `item:added`   | A new equipment record is created | Adds the new item to the list  |
| `item:updated` | Equipment status is changed       | Updates the corresponding item |
| `item:deleted` | An equipment record is deleted    | Removes the deleted item       |

The frontend listens for these events and updates its React state without requiring a page refresh.

Socket connections are authenticated using the JWT token.

## Project Structure

```text
item-track-irov/
│
├── frontend/
│   ├── src/
│   │   ├── api/              # API requests and authentication helpers
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
│
├── backend/
│   ├── controllers/           # Request handling and business logic
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API route definitions
│   ├── middleware/             # Authentication and error handling
│   ├── scripts/               # Admin account creation
│   ├── .env.example
│   ├── index.js
│   ├── Dockerfile
│   └── .dockerignore
│
├── docker-compose.yml
└── README.md
```

## Design Decisions

1. **MongoDB with Mongoose:** Used a document-based database with schema validation.
2. **PATCH for Updates:** Allows updating specific equipment fields without replacing the entire record.
3. **JWT Authentication:** Protects equipment APIs and authenticates Socket.IO connections.
4. **Socket.IO:** Provides real-time communication between connected clients.
5. **Separation of Concerns:** Divided backend functionality into models, routes, controllers, and middleware.
6. **Docker Compose:** Simplifies application setup by running the frontend and backend together.

## Demo

**Demo Video:** [https://drive.google.com/file/d/1_R7SKu6nw_WgkMK_CuxGMJ9ocq_RtNVv/view?usp=sharing](https://drive.google.com/file/d/1_R7SKu6nw_WgkMK_CuxGMJ9ocq_RtNVv/view?usp=sharing)

