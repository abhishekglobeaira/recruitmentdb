# MongoDB Setup Guide

## Overview
This project now includes MongoDB integration using Mongoose ODM. The database configuration supports both local MongoDB instances and MongoDB Atlas cloud service.

## Project Structure
```
src/
├── db/
│   ├── connection.ts          # MongoDB connection logic
│   └── models/
│       ├── Candidate.ts       # Candidate schema and model
│       └── User.ts            # User schema and model
├── api/
│   ├── candidates.ts          # Candidate API routes
│   └── users.ts               # User API routes
└── server.ts                  # Express server setup
```

## Installation & Setup

### 1. MongoDB Connection
MongoDB is already installed as a dependency (`mongoose`). Now you need to configure your MongoDB instance.

#### Option A: Local MongoDB
- Install MongoDB Community Edition: https://docs.mongodb.com/manual/installation/
- Start MongoDB service:
  ```bash
  # Windows
  mongod
  
  # or if MongoDB is installed as a service:
  net start MongoDB
  ```
- Create a `.env` file in the project root:
  ```env
  MONGODB_URI="mongodb://localhost:27017/recruit"
  PORT=5000
  ```

#### Option B: MongoDB Atlas (Cloud)
- Go to https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/recruit`)
- Create a `.env` file:
  ```env
  MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/recruit"
  PORT=5000
  ```

### 2. Start the Server
```bash
npm run server
```

The server will start on `http://localhost:5000` and automatically connect to MongoDB.

## API Endpoints

### Candidates API

**GET** `/api/candidates` - Get all candidates
```bash
curl http://localhost:5000/api/candidates
```

**GET** `/api/candidates/:id` - Get candidate by ID
```bash
curl http://localhost:5000/api/candidates/candidate-1
```

**POST** `/api/candidates` - Create new candidate
```bash
curl -X POST http://localhost:5000/api/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "id": "candidate-1",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "techProfile": "Frontend Developer",
    "experienceYrs": 5,
    "currentLocation": "Bangalore",
    "currentCompany": "Tech Corp",
    "noticePeriodDays": 30,
    "currentCtcLpa": 15,
    "expectedCtcLpa": 20,
    "resumeSource": "LinkedIn",
    "resumeReceivedDate": "2026-07-06",
    "resumeScreeningStatus": "Pending"
  }'
```

**PUT** `/api/candidates/:id` - Update candidate
```bash
curl -X PUT http://localhost:5000/api/candidates/candidate-1 \
  -H "Content-Type: application/json" \
  -d '{
    "resumeScreeningStatus": "Shortlisted",
    "recruiterRemarks": "Good candidate"
  }'
```

**DELETE** `/api/candidates/:id` - Delete candidate
```bash
curl -X DELETE http://localhost:5000/api/candidates/candidate-1
```

### Users API

**GET** `/api/users` - Get all users
```bash
curl http://localhost:5000/api/users
```

**GET** `/api/users/:email` - Get user by email
```bash
curl http://localhost:5000/api/users/user@example.com
```

**POST** `/api/users` - Create new user
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "recruiter",
    "isActive": true
  }'
```

**PUT** `/api/users/:email` - Update user
```bash
curl -X PUT http://localhost:5000/api/users/jane@example.com \
  -H "Content-Type: application/json" \
  -d '{
    "role": "admin"
  }'
```

**DELETE** `/api/users/:email` - Delete user
```bash
curl -X DELETE http://localhost:5000/api/users/jane@example.com
```

### Health Check
**GET** `/api/health` - Check server status
```bash
curl http://localhost:5000/api/health
```

## Database Models

### Candidate Model
The Candidate model stores all recruitment pipeline stages:
- **Stage 1**: Resume Screening (basic info, resume file, recruiter remarks)
- **Stage 2**: Screening Round (interview feedback, ratings, fitment)
- **Stage 3**: Screening Result (final decision, rejection/forwarding reasons)
- **Stage 4**: Company Submission (company feedback, final status)

### User Model
The User model stores recruiter and admin information:
- `name`: User name
- `email`: User email (unique)
- `role`: 'admin' or 'recruiter'
- `isActive`: Whether user is active
- `googleId`: Optional Google ID for authentication
- `createdAt`: Auto-generated timestamp
- `updatedAt`: Auto-generated timestamp

## Development

### Running Both Frontend & Backend

**Terminal 1** - Frontend:
```bash
npm run dev
```

**Terminal 2** - Backend:
```bash
npm run server
```

### TypeScript Support
Both server and client code are fully typed with TypeScript. Models are automatically generated from your TypeScript types in `src/types.ts`.

### Next Steps
1. Integrate the API endpoints into your React components
2. Replace mock data in `src/data/mockCandidates.ts` with real API calls
3. Add authentication middleware for user protection
4. Add error handling and validation middleware
5. Set up MongoDB indexing for better performance

## Troubleshooting

**Connection Error**: Ensure MongoDB is running and `MONGODB_URI` is correct
```bash
# Test MongoDB connection locally
mongosh mongodb://localhost:27017
```

**Port Already in Use**: Change the PORT in `.env` file
```env
PORT=5001
```

**Environment Variables Not Loading**: Restart the server after updating `.env`
