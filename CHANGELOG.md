# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Redis integration for caching and messaging.
- Database seeding script (`src/scripts/create-posts.ts`).
- Swagger API documentation at `/api-docs`.
- Health check endpoint (`/health`).
- Compression middleware for Gzip responses.
- Secure HTTP headers with Helmet.
- CORS configuration.
- i18n support for English and Turkish.

### Fixed
- Fixed issues with `ts-node` type augmentation for Express Request.
- Resolved Docker networking issues for Redis and Postgres.
- Fixed 404 errors on API endpoints.
- Cleaned up unused variables and imports.

## [1.0.0] - 2024-01-20
### Initial Release
- Basic Express server setup with TypeScript.
- PostgreSQL integration with Prisma ORM.
- JWT Authentication (Register/Login).
- CRUD operations for Posts.
- Docker Compose setup.
