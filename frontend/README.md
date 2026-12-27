# Queueless – Smart Queue Management System

A web-based queue management system designed to simplify customer waiting and service management through digital tokens.

## Overview

Queueless helps organizations manage queues efficiently. Users can generate tokens, track their queue status, and manage their service requests. Administrators can monitor queues, serve customers, and manage system settings.

## Features

### User Features
- User registration and login
- Generate digital queue tokens
- View personal tokens
- Track token status
- Cancel tokens

### Admin Features
- Admin dashboard
- View and manage queues
- Serve the next customer
- Complete queue tokens
- Manage users
- Configure queue settings
- View dashboard statistics

## Technologies Used

**Frontend**
- React.js
- Vite
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

## Project Structure

```text
Queueless/
├── frontend/
│   ├── public/
│   └── src/
│       ├── backend/
│       │   ├── config/
│       │   ├── controllers/
│       │   ├── middleware/
│       │   ├── models/
│       │   ├── routes/
│       │   └── server.js
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── App.jsx
├── package.json
└── README.md
```

## Installation

1. Clone the repository:

```bash
git clone https://github.com/Arslan-portfolio/Queueless.git
```

2. Open the project folder:

```bash
cd Queueless
```

3. Install frontend dependencies:

```bash
npm install
```

4. Configure backend environment variables in the backend `.env` file.

5. Install backend dependencies from the backend directory:

```bash
cd frontend/src/backend
npm install
```

6. Start the backend and frontend using their respective start scripts.

## Security

- Environment variables are used for sensitive configuration.
- Secret keys and database credentials should never be committed to GitHub.

## Developer

**Arslan Toor**

GitHub: [Arslan-portfolio](https://github.com/Arslan-portfolio)

---

*Queueless – Making queue management smarter and simpler.*