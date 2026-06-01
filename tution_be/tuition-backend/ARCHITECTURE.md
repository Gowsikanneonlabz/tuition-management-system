/**
 * TUITION MANAGEMENT SYSTEM - BACKEND ARCHITECTURE GUIDE
 * 
 * This document outlines the production-ready backend architecture.
 */

## Architecture Overview

```
src/
├── common/                          # Shared utilities and configurations
│   ├── constants/                   # Application-wide constants
│   ├── decorators/                  # Custom NestJS decorators
│   ├── dto/                         # Shared Data Transfer Objects
│   ├── filters/                     # Global exception filters
│   ├── guards/                      # Authentication guards
│   ├── interceptors/                # Global interceptors
│   ├── middleware/                  # Express middleware
│   ├── pipes/                       # Global validation pipes
│   └── utils/                       # Utility functions and helpers
│
├── config/                          # Application configuration
│   ├── app.config.ts               # App meta configuration
│   ├── database.config.ts          # MongoDB/Mongoose config
│   ├── jwt.config.ts               # JWT token configuration
│   ├── qr.config.ts                # QR code generation config
│   ├── resend.config.ts            # Email service config
│   ├── env.validation.ts           # Environment variables validation
│   └── index.ts                    # Exports all configs
│
├── database/                        # Database layer
│   └── mongodb/
│       └── mongoose.config.ts      # Mongoose connection factory
│
├── modules/                         # Feature modules (business logic)
│   ├── auth/                       # Authentication module
│   │   ├── dto/                    # Auth DTOs
│   │   ├── guards/                 # JWT & Roles guards
│   │   ├── strategies/             # Passport strategies
│   │   ├── schemas/                # User schema (to be created)
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   │
│   ├── students/                   # Student management
│   │   ├── dto/                    # Student DTOs
│   │   ├── schemas/                # Student schema (to be created)
│   │   ├── students.controller.ts
│   │   ├── students.service.ts
│   │   └── students.module.ts
│   │
│   ├── teachers/                   # Teacher management
│   │   ├── dto/                    # Teacher DTOs
│   │   ├── schemas/                # Teacher schema (to be created)
│   │   ├── teachers.controller.ts
│   │   ├── teachers.service.ts
│   │   └── teachers.module.ts
│   │
│   ├── classes/                    # Class management
│   │   ├── dto/                    # Class DTOs
│   │   ├── schemas/                # Class schema (to be created)
│   │   ├── classes.controller.ts
│   │   ├── classes.service.ts
│   │   └── classes.module.ts
│   │
│   ├── attendance/                 # Attendance tracking
│   │   ├── dto/                    # Attendance DTOs
│   │   ├── schemas/                # Attendance schema (to be created)
│   │   ├── attendance.controller.ts
│   │   ├── attendance.service.ts
│   │   └── attendance.module.ts
│   │
│   ├── payments/                   # Payment processing
│   │   ├── dto/                    # Payment DTOs
│   │   ├── schemas/                # Payment schema (to be created)
│   │   ├── payments.controller.ts
│   │   ├── payments.service.ts
│   │   └── payments.module.ts
│   │
│   ├── email/                      # Email service integration
│   │   ├── templates/              # Email templates (to be created)
│   │   ├── email.service.ts
│   │   └── email.module.ts
│   │
│   ├── qr/                         # QR code generation
│   │   ├── qr.service.ts
│   │   └── qr.module.ts
│   │
│   ├── admin/                      # Admin management
│   │   ├── dto/                    # Admin DTOs
│   │   ├── admin.controller.ts
│   │   ├── admin.service.ts
│   │   └── admin.module.ts
│   │
│   └── index.ts                    # Module exports
│
├── app.controller.ts               # Root controller
├── app.service.ts                  # Root service
├── app.module.ts                   # Root module (imports all modules)
└── main.ts                         # Application bootstrap
```

## Architecture Principles

### 1. **Modular Design**
- Each feature is encapsulated in its own module
- Modules are independent and can be tested/deployed separately
- Clear separation of concerns

### 2. **Clean Architecture Layers**

```
┌─────────────────────────────────────────────────┐
│         Controllers (HTTP Layer)                 │
│  - Handle HTTP requests/responses                │
│  - Route mapping                                 │
│  - Request validation (DTOs)                     │
└────────────┬────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────┐
│         Services (Business Logic)                │
│  - Core business logic                           │
│  - Data processing                               │
│  - Integration logic                             │
└────────────┬────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────┐
│         Repositories (Data Access)               │
│  - Database operations                           │
│  - Mongoose queries                              │
│  - Data persistence                              │
└─────────────────────────────────────────────────┘
```

### 3. **Security**
- JWT-based authentication
- Role-based access control (RBAC)
- Guards for route protection
- Input validation with class-validator
- Helmet for HTTP headers security
- CORS configuration

### 4. **Error Handling**
- Global exception filters
- Custom HTTP exceptions
- Standardized error responses
- Request/response logging

### 5. **Configuration Management**
- Environment-based configuration
- .env file for secrets
- ConfigService for centralized access
- Type-safe configuration validation

## API Endpoints Structure

All endpoints follow the pattern: `/api/v1/{resource}`

### Base Routes:
- **POST** `/api/v1/auth/login` - User login
- **POST** `/api/v1/auth/register` - User registration
- **POST** `/api/v1/auth/refresh` - Refresh token
- **GET** `/api/v1/students` - List students (paginated)
- **POST** `/api/v1/students` - Create student
- **GET** `/api/v1/students/:id` - Get student details
- **PUT** `/api/v1/students/:id` - Update student
- **DELETE** `/api/v1/students/:id` - Delete student
- Similar patterns for `/teachers`, `/classes`, `/attendance`, `/payments`

## Key Features

### ✅ Authentication & Authorization
- JWT token-based authentication
- Refresh token mechanism
- Role-based access control
- Custom guards for route protection

### ✅ Data Validation
- DTOs with class-validator decorators
- Custom validation pipe
- Type safety with TypeScript

### ✅ Global Error Handling
- Consistent error responses
- HTTP exception filter
- Global exception handler
- Error logging

### ✅ API Documentation
- Swagger/OpenAPI integration
- Auto-generated documentation
- Interactive API explorer

### ✅ Email Service
- Resend email integration
- Template support
- Email notification system

### ✅ QR Code Generation
- Dynamic QR code generation
- Attendance tracking via QR
- Configurable QR parameters

### ✅ Pagination
- Standard pagination DTO
- Limit and offset support
- Total count and page calculations

## Next Steps (Not Generated Yet)

1. **Database Schemas** - Mongoose schemas for each module
2. **Business Logic** - Full service implementations
3. **Repository Pattern** - Repository implementations for data access
4. **Email Templates** - HTML email templates
5. **API Endpoints** - Full endpoint implementations
6. **Database Migrations** - Seed data and migrations
7. **Testing** - Unit and E2E tests
8. **Documentation** - API documentation
9. **Performance** - Caching, indexing, optimization
10. **Monitoring** - Logging, metrics, tracing

## Development Workflow

### 1. Run Development Server
\`\`\`bash
npm run start:dev
\`\`\`

### 2. Build Production
\`\`\`bash
npm run build
npm run start:prod
\`\`\`

### 3. Format Code
\`\`\`bash
npm run format
\`\`\`

### 4. Lint Code
\`\`\`bash
npm run lint
\`\`\`

### 5. Run Tests
\`\`\`bash
npm test
npm run test:e2e
\`\`\`

## Environment Variables

See `.env.example` for complete list of environment variables needed.

### Critical Variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `RESEND_API_KEY` - Email service API key

## Best Practices Applied

✅ Repository Pattern Structure
✅ Dependency Injection
✅ Environment-based Configuration
✅ Global Error Handling
✅ Request/Response Interceptors
✅ Authentication Guards
✅ RBAC Implementation
✅ DTO Validation
✅ Clean Code Structure
✅ Modular Architecture
✅ Security Headers (Helmet)
✅ CORS Configuration
✅ API Documentation (Swagger)
✅ Custom Decorators
✅ Utility Functions
✅ Logging System
✅ Type Safety (TypeScript)

## Production Ready Checklist

- ✅ Security middleware (Helmet)
- ✅ CORS configuration
- ✅ Global error handling
- ✅ Request validation
- ✅ Authentication & Authorization
- ✅ Environment variables
- ✅ Logging system
- ✅ API documentation
- ✅ Modular architecture
- ⏳ Database schemas (Next phase)
- ⏳ Business logic (Next phase)
- ⏳ Unit tests (Next phase)
- ⏳ E2E tests (Next phase)
