# API Reference

REST API endpoints for the Placement Cell Automation System.

## Authentication

Most endpoints require authentication. Include JWT token in headers:

```bash
Authorization: Bearer <your_jwt_token>
```

## Students

### Get All Students

```http
GET /api/students
```

Query parameters:

- `batch` - Filter by passing year (e.g., 2024)
- `branch` - Filter by branch (CSE, ECE, AI/DS)
- `placed` - Filter by placement status (true/false)
- `minCgpa` - Minimum CGPA
- `maxBacklogs` - Maximum backlogs

Example:

```bash
curl http://localhost:3000/api/students?batch=2024&branch=CSE&minCgpa=7.0
```

### Get Student by ID

```http
GET /api/students/:id
```

### Create Student

```http
POST /api/students
Content-Type: application/json

{
  "rollNumber": "S20210001",
  "name": "John Doe",
  "email": "s20210001@iiits.in",
  "mobile": "9876543210",
  "branch": "CSE",
  "cgpa": 8.5,
  "passingOutYear": 2025
}
```

### Update Student

```http
PATCH /api/students/:id
Content-Type: application/json

{
  "cgpa": 8.7,
  "placed": true
}
```

### Delete Student

```http
DELETE /api/students/:id
```

### Get Student Statistics

```http
GET /api/students/stats
```

Response:

```json
{
    "success": true,
    "data": {
        "total": 720,
        "placed": 450,
        "percentage": 62.5
    }
}
```

## Companies

### Get All Companies

```http
GET /api/companies
```

### Get Company by ID

```http
GET /api/companies/:id
```

### Create Company

```http
POST /api/companies
Content-Type: application/json

{
  "name": "Google",
  "website": "https://google.com",
  "industry": "Technology",
  "description": "Search engine company"
}
```

### Update Company

```http
PATCH /api/companies/:id
```

### Get Company Statistics

```http
GET /api/companies/stats
```

### Sync from Google Sheets

```http
POST /api/companies/sync
```

## Drives

### Get All Drives

```http
GET /api/drive
```

Query parameters:

- `status` - Filter by status (active, completed, etc.)

### Get Drive by ID

```http
GET /api/drive/:id
```

### Create Drive

```http
POST /api/drive
Content-Type: application/json

{
  "company": "company_id",
  "jobTitle": "Software Engineer",
  "employmentType": "Full-time",
  "ctc": "12 LPA",
  "batches": [2024, 2025],
  "minCgpa": 7.0,
  "maxBacklogs": 0
}
```

### Update Drive

```http
PATCH /api/drive/:id
Content-Type: application/json

{
  "status": "completed"
}
```

### Delete Drive

```http
DELETE /api/drive/:id
```

## EOI (Expression of Interest)

### Get All EOIs

```http
GET /api/eoi
```

### Get EOI by ID

```http
GET /api/eoi/:id
```

### Create EOI

```http
POST /api/eoi
Content-Type: application/json

{
  "driveId": "drive_id",
  "deadline": "2024-12-31T23:59:59Z",
  "formId": "form_id",
  "headlineMessage": "Apply now!"
}
```

### Send EOI to Students

```http
POST /api/eoi/send
Content-Type: application/json

{
  "eoiId": "eoi_id",
  "studentIds": ["student_id_1", "student_id_2"]
}
```

### Get EOI Applicants

```http
GET /api/eoi/:id/applicants
```

## Forms

### Get All Forms

```http
GET /api/forms/list
```

### Get Form by ID

```http
GET /api/forms/:id
```

### Create Form

```http
POST /api/forms/create
Content-Type: application/json

{
  "title": "Software Engineer Application",
  "description": "Apply for SDE role",
  "fields": [
    {
      "id": 1,
      "label": "Full Name",
      "type": "text",
      "required": true
    },
    {
      "id": 2,
      "label": "Resume Link",
      "type": "url",
      "required": true
    }
  ]
}
```

### Submit Form Response

```http
POST /api/forms/:id/respond
Content-Type: application/json

{
  "responses": [
    {
      "fieldId": 1,
      "response": "John Doe"
    },
    {
      "fieldId": 2,
      "response": "https://resume.com/johndoe"
    }
  ]
}
```

### Get Form Responses

```http
GET /api/forms/responses/:formId
```

## Authentication

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@iiits.in",
  "password": "password123"
}
```

Response:

```json
{
    "success": true,
    "token": "jwt_token_here",
    "user": {
        "id": "user_id",
        "email": "user@iiits.in",
        "role": "student"
    }
}
```

### Get Session

```http
GET /api/auth/session
```

## Admins

### Get All Admins

```http
GET /api/admins
```

### Create Admin

```http
POST /api/admins
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@iiits.in",
  "password": "securepassword"
}
```

## Reports

### Get Student Report

```http
GET /api/reports/students/:studentId
```

Response includes:

- Student details
- Applications submitted
- Interview rounds
- Placement status

### Get Company Report

```http
GET /api/reports/companies/:companyId
```

## Error Responses

All endpoints return errors in this format:

```json
{
    "success": false,
    "message": "Error description",
    "error": "Detailed error (in development only)"
}
```

Common HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- 100 requests per 15 minutes per IP
- 1000 requests per hour per authenticated user

## Pagination

List endpoints support pagination:

```http
GET /api/students?page=1&limit=50
```

Response includes:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 720,
    "pages": 15
  }
}
```

## Testing with cURL

```bash
# Login
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@iiits.in","password":"admin123"}' \
  | jq -r '.token')

# Use token
curl http://localhost:3000/api/students \
  -H "Authorization: Bearer $TOKEN"
```

## Testing with Postman

1. Import collection (if available)
2. Set environment variables:
    - `base_url`: `http://localhost:3000`
    - `token`: Your JWT token
3. Use `{{base_url}}` and `{{token}}` in requests
