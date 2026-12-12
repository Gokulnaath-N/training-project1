# Nexrole Student Portal

Nexrole is a full-stack student portal with authentication, a responsive academic dashboard, student data views, and an in-app RAG-style AI assistant.

## Features

- User signup and login with JWT authentication
- Persistent H2 database
- Responsive Asteria-inspired student dashboard
- My Courses page and course details
- Assignment filtering and submission state
- Daily schedule and location actions
- GPA and grade reports
- Academic resources
- Profile settings
- Global search
- Notifications
- Astra RAG-style chatbot with retrieved portal knowledge and source labels
- Desktop and mobile layouts

## Technology Stack

### Backend

- Java 17
- Spring Boot 4.2
- Spring Data JPA
- H2 Database
- Maven
- JWT utilities

### Frontend

- React 19
- Vite 8
- CSS

## Project Structure

```text
backend/
  src/main/java/com/example/project1/
  src/main/resources/
  src/test/
frontend/
  src/components/
  src/api/
  src/styles.css
  src/portal.css
```

## Run the Application

### 1. Start the backend

Open PowerShell in the project root:

```powershell
cd "backend"
.\mvnw.cmd spring-boot:run
```

The backend starts at:

```text
http://localhost:8080
```

### 2. Start the frontend

Open a second terminal:

```powershell
cd "frontend"
npm install
npm run dev -- --host
```

The frontend starts at:

```text
http://localhost:5173
```

## Test the Backend

```powershell
cd "backend"
.\mvnw.cmd test
```

## Build the Frontend

```powershell
cd "frontend"
npm run build
```

## Chatbot API

Send a JSON request to:

```text
POST http://localhost:8080/api/chat
```

Example body:

```json
{
  "message": "What assignments are due?"
}
```

The current implementation uses an in-memory knowledge base and keyword retrieval. It can be replaced by a vector database and language model provider for a production RAG pipeline.

## API Routes

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/student/dashboard` | Get student portal data |
| POST | `/api/chat` | Ask the Nexrole assistant |

## Database

The H2 database is stored in `backend/data/project1db` during local development.

H2 console:

```text
http://localhost:8080/h2-console
```

## Gemini AI Agent

Set the API key through an environment variable before starting the backend:

```powershell
$env:GEMINI_API_KEY="your-gemini-api-key"
$env:GEMINI_MODEL="gemini-2.5-flash"
cd backend
.\mvnw.cmd spring-boot:run
```

The Astra chatbot uses Gemini function calling for student portal tools, including courses, schedule, assignments, GPA, registration, and knowledge search. A local RAG fallback remains available when Gemini is unavailable or not configured.

Never commit API keys to Git. Rotate any key that has been shared publicly or in chat.
