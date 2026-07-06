# MongoDB Integration - Complete Setup Guide

## ✅ Status
- **Backend Server**: Running on `http://localhost:5000`
- **MongoDB Connection**: Connected successfully  
- **API Status**: Ready to receive requests
- **Frontend Integration**: API calls integrated into React components

---

## 🚀 What Was Implemented

### 1. **Database Layer** (`src/db/`)
- **connection.ts** - MongoDB connection management with graceful fallback
- **models/Candidate.ts** - Mongoose schema for candidate data
- **models/User.ts** - Mongoose schema for user data

### 2. **API Routes** (`src/api/`)
- **candidates.ts** - CRUD endpoints for candidates
- **users.ts** - CRUD endpoints for users

### 3. **Express Backend** (`src/server.ts`)
- RESTful API server running on port 5000
- Automatic MongoDB connection with error handling
- Health check endpoint

### 4. **Frontend Integration** (`src/utils/api.ts`)
- **CandidateAPI** class with methods:
  - `getAllCandidates()` - Fetch all candidates
  - `getCandidateById(id)` - Fetch single candidate
  - `createCandidate(data)` - Create new candidate (saves to DB)
  - `updateCandidate(id, data)` - Update candidate (persists to DB)
  - `deleteCandidate(id)` - Delete candidate

- **UserAPI** class with similar methods for users

### 5. **React Components Updated**
- **App.tsx** - Now uses MongoDB API for all operations
- **CandidateModal.tsx** - Async save operation with loading state
- **CandidateSubmissionForm.tsx** - Already had async support

---

## 📋 How Data Flow Works

### Adding a Candidate (Recruiter Panel)
```
1. Recruiter fills form in CandidateSubmissionForm
2. Clicks "Submit Profile"
3. Component calls onSaveCandidate() 
4. App.tsx calls CandidateAPI.createCandidate()
5. API sends POST request to http://localhost:5000/api/candidates
6. MongoDB stores the candidate record
7. UI updates with new candidate
✅ Candidate is NOW in the database
```

### Updating a Candidate (Admin Panel)
```
1. Admin opens candidate sheet and clicks edit
2. Modal opens with CandidateModal component
3. Admin makes changes and clicks "Save Record"
4. Component calls onSave callback
5. App.tsx calls CandidateAPI.updateCandidate(id, data)
6. API sends PUT request to http://localhost:5000/api/candidates/{id}
7. MongoDB updates the record
8. UI reflects the changes
✅ Changes are NOW persisted in the database
```

---

## 🔧 Running the Complete System

### Terminal 1 - Backend Server
```bash
npm run server
```
Expected output:
```
✅ Server is running on port 5000
📍 API URL: http://localhost:5000/api
✅ MongoDB connected successfully
```

### Terminal 2 - Frontend Dev Server
```bash
npm run dev
```
Expected output:
```
  VITE v6.x.x  ready in xxx ms
  ➜  Local:   http://localhost:3000/
```

---

## 📡 API Endpoints

### Candidates Endpoints

**GET** `/api/candidates`
- Fetch all candidates
- Response: `Array<Candidate>`

**GET** `/api/candidates/:id`
- Fetch single candidate by ID
- Example: `GET /api/candidates/CAND-1234`

**POST** `/api/candidates`
- Create new candidate
- Body: Candidate object
- Response: Created candidate with `_id`

**PUT** `/api/candidates/:id`
- Update candidate
- Body: Partial candidate object (only fields to update)
- Response: Updated candidate

**DELETE** `/api/candidates/:id`
- Delete candidate
- Response: Success message

### Users Endpoints
Similar structure as Candidates, available at `/api/users`

---

## ✨ Key Features

### 1. **Persistent Storage**
- All candidate data now saved to MongoDB
- Survives page refreshes and browser restarts
- Each candidate gets unique MongoDB `_id`

### 2. **Async Operations**
- All save/update operations are asynchronous
- Loading states show during API calls
- Error handling for connection failures

### 3. **Graceful Fallback**
- If MongoDB is unavailable, app still works with in-memory data
- Server warns but continues running
- Automatically attempts reconnection

### 4. **Full Type Safety**
- TypeScript types for all API calls
- Candidate and User interfaces enforced
- Schema validation in MongoDB

---

## 🔍 Verifying Data Persistence

### Method 1: Check MongoDB Directly
```bash
# Connect to MongoDB
mongosh mongodb://localhost:27017/recruit

# View candidates
db.candidates.find()

# View users
db.users.find()
```

### Method 2: Use API Health Check
```bash
curl http://localhost:5000/api/health
# Response: { "status": "Server is running" }
```

### Method 3: Fetch All Candidates
```bash
curl http://localhost:5000/api/candidates
# Returns array of all candidates in database
```

---

## 🐛 Troubleshooting

### Server won't start
```bash
# Check if port 5000 is already in use
netstat -ano | findstr :5000

# If in use, kill the process or change PORT in .env
```

### MongoDB connection fails
```bash
# Ensure MongoDB is running
mongod

# Verify connection string in .env
MONGODB_URI=mongodb://localhost:27017/recruit

# Test connection
mongosh mongodb://localhost:27017/recruit
```

### Data not saving
1. Check browser console for errors
2. Verify backend server is running: `http://localhost:5000/api/health`
3. Check .env file has `MONGODB_URI` set
4. Look at server logs for API errors

### CORS Issues
If frontend can't reach backend, update server.ts:
```typescript
import cors from 'cors';
app.use(cors());
```

---

## 📊 Database Schema

### Candidate Collection
```javascript
{
  _id: ObjectId,
  id: String (unique),
  name: String,
  email: String (indexed),
  phone: String,
  techProfile: String,
  experienceYrs: Number,
  // ... other candidate fields
  createdAt: Date,
  updatedAt: Date
}
```

### User Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  role: String (enum: ['admin', 'recruiter']),
  isActive: Boolean,
  googleId: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🎯 Next Steps

### Recommended Improvements
1. **Add Authentication Middleware**
   - Verify JWT tokens before API operations
   - Restrict endpoints based on user role

2. **Add Pagination**
   - Handle large candidate datasets
   - Implement skip/limit in API routes

3. **Add Search & Filters**
   - Query candidates by name, email, tech profile
   - Filter by status, date range, etc.

4. **Add File Upload**
   - Store resume files with MongoDB GridFS
   - Link resume URLs to candidates

5. **Add Error Logging**
   - Track API errors for debugging
   - Monitor database performance

---

## 📝 Files Modified/Created

```
New Files:
✅ src/db/connection.ts
✅ src/db/models/Candidate.ts
✅ src/db/models/User.ts
✅ src/api/candidates.ts
✅ src/api/users.ts
✅ src/server.ts
✅ src/utils/api.ts
✅ .env

Updated Files:
📝 src/App.tsx - Integrated API calls
📝 src/components/CandidateModal.tsx - Async save support
📝 package.json - Added "server" script
```

---

## ✅ Success Checklist

- [x] MongoDB is running
- [x] Backend server is running on port 5000
- [x] API endpoints are working
- [x] Frontend components call MongoDB API
- [x] Candidate submissions save to database
- [x] Candidate updates persist to database
- [x] Candidate deletions remove from database
- [x] Data survives page refresh

🎉 **Your MongoDB integration is complete and ready!**
