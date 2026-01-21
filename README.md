# Professional Node.js Express API with TypeScript

![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)
![Express](https://img.shields.io/badge/Express-4.x-black.svg)
![Docker](https://img.shields.io/badge/Docker-Enabled-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)

A production-ready RESTful API boilerplate built with Node.js, Express, and TypeScript. It includes authentication, role-based access control, database integration with Prisma & PostgreSQL, caching with Redis, Docker support, and automatic API documentation with Swagger.

## 🚀 Features

-   **TypeScript**: Static typing for better developer experience and code quality.
-   **Express.js**: Fast, unopinionated, minimalist web framework.
-   **Prisma ORM**: Modern database access for PostgreSQL.
-   **PostgreSQL**: Robust relational database.
-   **Redis**: In-memory data store for caching and rate limiting.
-   **Authentication**: JWT-based authentication with bcrypt hashing.
-   **Email Verification**: User email verification with tokens.
-   **Password Reset**: Secure password reset flow via email.
-   **Validation**: Request validation using Zod.
-   **Logging**: Structured logging with Winston.
-   **Security**: Helmet, CORS, and Rate Limiting configured.
-   **Email Service**: Nodemailer integration with customizable templates.
-   **API Docs**: Auto-generated Swagger/OpenAPI documentation.
-   **i18n**: Internationalization support (English/Turkish).
-   **Docker**: Containerized environment for development and production.
-   **Linting & Formatting**: ESLint and Prettier setup.

## 🛠️ Prerequisites

-   Node.js >= 18
-   Docker & Docker Compose
-   npm or yarn

## 📦 Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/node-express-restful-api.git
    cd node-express-restful-api
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Copy the example environment file:
    ```bash
    cp .env.example .env
    ```
    Update `.env` with your configuration (database credentials, secrets, etc.).

## 🏃‍♂️ Running the App

### Using Docker (Recommended)

Start the entire stack (Database, Redis, API, PgAdmin):
```bash
docker-compose -f docker-compose.dev.yml up -d
```
The API will be available at `http://localhost:3000`.

### Running Locally

1.  Start infrastructure (Postgres, Redis) via Docker:
    ```bash
    docker-compose -f docker-compose.dev.yml up -d db redis
    ```

2.  Run migrations:
    ```bash
    npx prisma migrate dev
    ```

3.  Start the development server:
    ```bash
    npm run dev
    ```

## 📚 API Documentation

Once the server is running, visit:
**[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

### Quick API Reference

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/verify-email?token={token}` - Verify email
- `POST /api/auth/resend-verification` - Resend verification email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

**Posts:**
- `GET /api/posts` - Get all posts (requires auth)
- `POST /api/posts` - Create post (requires auth)
- `GET /api/posts/:id` - Get post by ID
- `PUT /api/posts/:id` - Update post (requires auth)
- `DELETE /api/posts/:id` - Delete post (requires auth)

For detailed documentation, see:
- [API Endpoints Documentation](docs/API_ENDPOINTS.md)
- [Email Verification Setup](docs/EMAIL_VERIFICATION_SETUP.md)

## 📂 Project Structure

```
src/
├── app.ts              # Express app setup
├── server.ts           # Entry point
├── config/             # Configuration files
├── controllers/        # Route controllers
├── middleware/         # Custom middlewares
├── modules/            # Feature modules (Service/Controller/Routes)
├── routes/             # API routes definition
├── scripts/            # Scripts (e.g., seeding)
├── services/           # Business logic
├── utils/              # Utility functions (Logger, AppError)
└── types/              # TypeScript type definitions
```

## 🧪 Testing

Run unit and integration tests:
```bash
npm test
```

## 🤝 Contributing

Contributions are welcome! Please check out the [contribution guidelines](CONTRIBUTING.md).

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
