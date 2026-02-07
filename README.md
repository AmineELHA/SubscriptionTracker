# Smart Subscription Tracker

A full-stack web application to track and manage all your subscriptions in one place.

## Tech Stack

### Backend
- **Spring Boot 3.5.0** - Java framework
- **Spring Security** - JWT authentication
- **Spring Data JPA** - Database ORM
- **PostgreSQL** - Database
- **Flyway** - Database migrations
- **Quartz** - Job scheduling (for reminders)

### Frontend
- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **React Hook Form + Zod** - Form validation
- **Axios** - HTTP client

## Project Structure

```
Sub_Tracker/
├── backend/          # Spring Boot application
│   ├── src/
│   ├── pom.xml
│   ├── DATABASE_SETUP.md
│   └── PROGRESS.md
├── frontend/         # Next.js application
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── package.json
├── plan.md          # Full build plan
└── PROGRESS_SUMMARY.md  # Current progress
```

## Quick Start

### Prerequisites
- Java 17+
- Maven 3.9+
- PostgreSQL 18+
- Node.js 25+
- npm 11+

### Backend Setup

1. **Start PostgreSQL**:
   ```bash
   sudo systemctl start postgresql
   ```

2. **Create Database**:
   ```bash
   sudo -u postgres psql -c "CREATE DATABASE subscription_tracker;"
   ```

3. **Configure Database** (optional):
   Edit `backend/src/main/resources/application.properties` if needed

4. **Run Backend**:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

   Backend runs on: http://localhost:8080

### Frontend Setup

1. **Install Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Run Frontend**:
   ```bash
   npm run dev
   ```

   Frontend runs on: http://localhost:3000

## Features

### Implemented ✅
- User registration and authentication (JWT)
- Secure password storage (BCrypt)
- Database schema with migrations
- REST API foundation

### In Progress 🔄
- Subscription CRUD operations
- Dashboard analytics
- Payment history tracking

### Planned 📋
- Email reminders for upcoming payments
- Spending analytics and charts
- Category management
- Export data (CSV/PDF)
- Notification system
- Dark mode
- Mobile responsive design

## API Endpoints

### Authentication
```
POST /api/auth/register  - Register new user
POST /api/auth/login     - Login and get JWT token
```

### Example: Register a User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Example: Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword"
  }'
```

Response includes JWT token for authenticated requests.

## Documentation

- **plan.md** - Complete build plan with all features and architecture
- **PROGRESS_SUMMARY.md** - Current implementation status
- **backend/DATABASE_SETUP.md** - PostgreSQL setup instructions
- **backend/PROGRESS.md** - Backend-specific progress

## Development Status

**Current Progress**: ~30% (Foundation Complete)

- ✅ Backend foundation
- ✅ Database schema
- ✅ Authentication system
- ✅ Frontend foundation
- ⏳ Subscription management
- ⏳ Dashboard UI
- ⏳ Analytics features

## Next Steps

1. Implement subscription CRUD operations (backend)
2. Build authentication pages (frontend)
3. Create dashboard UI
4. Add subscription management forms
5. Implement analytics and charts
6. Set up notification scheduler

## Contributing

This is a personal project, but suggestions and feedback are welcome!

## License

ISC

---

**Note**: This project is actively under development. Check `PROGRESS_SUMMARY.md` for the latest status.
