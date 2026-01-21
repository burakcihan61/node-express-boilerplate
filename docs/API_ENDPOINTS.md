# API Endpoints Documentation

## Authentication Endpoints

### Register User
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "status": "success",
  "message": "Registration successful. Please check your email to verify your account.",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER",
      "emailVerified": false
    },
    "token": "jwt_token"
  }
}
```

---

### Login
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER",
      "emailVerified": true
    },
    "token": "jwt_token"
  }
}
```

---

### Verify Email
**GET** `/api/auth/verify-email?token={verification_token}`

**Response (200):**
```json
{
  "status": "success",
  "message": "Email verified successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "emailVerified": true
    }
  }
}
```

---

### Resend Verification Email
**POST** `/api/auth/resend-verification`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Verification email sent successfully."
}
```

---

### Forgot Password
**POST** `/api/auth/forgot-password`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Password reset email sent successfully."
}
```

---

### Reset Password
**POST** `/api/auth/reset-password`

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "password": "newpassword123"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Password reset successfully."
}
```

---

## Posts Endpoints

### Get All Posts
**GET** `/api/posts`

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "title": "Post Title",
      "content": "Post content...",
      "published": true,
      "authorId": "uuid",
      "author": {
        "id": "uuid",
        "name": "John Doe",
        "email": "user@example.com"
      },
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Create Post
**POST** `/api/posts`

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Request Body:**
```json
{
  "title": "My Post Title",
  "content": "Post content goes here...",
  "published": true
}
```

### Get Post by ID
**GET** `/api/posts/:id`

### Update Post
**PUT** `/api/posts/:id`

**Headers:**
```
Authorization: Bearer {jwt_token}
```

### Delete Post
**DELETE** `/api/posts/:id`

**Headers:**
```
Authorization: Bearer {jwt_token}
```

---

## System Endpoints

### Health Check
**GET** `/health`

**Response (200):**
```json
{
  "status": "ok",
  "message": "Welcome"
}
```

### API Documentation
**GET** `/api-docs`

Interactive Swagger UI documentation
