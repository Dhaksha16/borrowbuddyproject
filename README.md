# BorrowBuddy – Campus Borrow & Lend Platform

## About the Project
BorrowBuddy is a MERN stack web application that helps students borrow and lend useful campus items such as books, calculators, and lab equipment.

## Features
- Add items for borrowing.
- Browse available items.
- Search and filter items.
- Submit borrow requests.
- View borrow requests.
- Accept or reject pending requests.
- Track request status.

## Technology Stack
- Frontend: React.js, Vite, CSS
- Backend: Node.js, Express.js
- Database: MongoDB
- API communication: Axios

## Project Structure
- `client/` – React frontend
- `server/` – Express backend
- `server/models/` – MongoDB models
- `server/routes/` – API routes

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/Dhaksha16/borrowbuddyproject.git
cd borrowbuddyproject
```

### 2. Install dependencies
```bash
npm install
cd client
npm install
cd ../server
npm install
```

### 3. Configure environment variables

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### 4. Run the backend
```bash
cd server
npm run dev
```

### 5. Run the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

## Limitations
- This assessment version does not include user authentication.
- Request approval is a demonstration workflow and is not restricted to authenticated item owners.
- A production version would require authentication and authorization.

## Developer
Dhakshayani

GitHub: https://github.com/Dhaksha16
