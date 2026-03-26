# UniSutra – API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication Endpoints

### POST `/auth/register`
Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "mypassword",
  "role": "student",
  "department": "Computer Science"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "<JWT>",
  "user": { "_id": "...", "name": "John Doe", "email": "...", "role": "student", "department": "Computer Science" }
}
```

---

### POST `/auth/login`
Authenticate and get a JWT token.

**Request Body:**
```json
{ "email": "john@example.com", "password": "mypassword" }
```

**Response (200):**
```json
{ "success": true, "token": "<JWT>", "user": { ... } }
```

---

### GET `/auth/me`
Get the currently logged-in user's profile.

**Headers:** `Authorization: Bearer <JWT>`

**Response (200):**
```json
{ "success": true, "user": { "_id": "...", "name": "...", "role": "..." } }
```

**401** if no token / invalid token.

---

### GET `/health`
Health check.

**Response (200):**
```json
{ "success": true, "message": "UniSutra API is running" }
```

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Description of what went wrong",
  "errors": [ { "field": "email", "message": "Valid email required" } ]
}
```

| Code | Meaning |
|---|---|
| 400 | Validation error / Bad request |
| 401 | Unauthorized – no or invalid JWT |
| 403 | Forbidden – wrong role |
| 404 | Route not found |
| 500 | Internal server error |
