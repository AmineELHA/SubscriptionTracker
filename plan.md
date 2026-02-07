# Smart Subscription Tracker – Full Build Plan

## Tech Stack

### Frontend
- **React** (or Next.js for SSR capabilities)
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Pre-built accessible components
- **Axios** - HTTP client
- **React Hook Form + Zod** - Form validation

### Backend
- **Spring Boot** - Core framework
- **Spring Security** - Authentication & Authorization (JWT)
- **Spring Data JPA** - Database ORM
- **Quartz / Spring Scheduler** - Background jobs & reminders
- **Flyway** - Database migrations

### Database
- **PostgreSQL** - Primary database

---

## Project Architecture

### High-Level Structure
```
subscription-tracker/
├── frontend/                 # React/Next.js application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API service layer
│   │   ├── utils/           # Helper functions
│   │   ├── schemas/         # Zod validation schemas
│   │   └── types/           # TypeScript types
│   └── public/
│
└── backend/                  # Spring Boot application
    ├── src/main/java/
    │   └── com/subtracker/
    │       ├── config/       # Configuration classes
    │       ├── controller/   # REST controllers
    │       ├── service/      # Business logic
    │       ├── repository/   # Data access layer
    │       ├── model/        # Entity models
    │       ├── dto/          # Data Transfer Objects
    │       ├── security/     # Security configuration
    │       ├── scheduler/    # Scheduled tasks
    │       └── exception/    # Exception handling
    └── src/main/resources/
        └── db/migration/     # Flyway migrations
```

---

## Database Schema

### Core Tables

#### users
```sql
id              UUID PRIMARY KEY
email           VARCHAR(255) UNIQUE NOT NULL
password_hash   VARCHAR(255) NOT NULL
first_name      VARCHAR(100)
last_name       VARCHAR(100)
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### subscriptions
```sql
id                  UUID PRIMARY KEY
user_id             UUID REFERENCES users(id)
name                VARCHAR(255) NOT NULL
description         TEXT
amount              DECIMAL(10,2) NOT NULL
currency            VARCHAR(3) DEFAULT 'USD'
billing_cycle       VARCHAR(20) NOT NULL  -- MONTHLY, YEARLY, WEEKLY, QUARTERLY
start_date          DATE NOT NULL
next_billing_date   DATE NOT NULL
category            VARCHAR(50)
status              VARCHAR(20) DEFAULT 'ACTIVE'  -- ACTIVE, PAUSED, CANCELLED
website_url         TEXT
logo_url            TEXT
reminder_days       INTEGER DEFAULT 3
created_at          TIMESTAMP DEFAULT NOW()
updated_at          TIMESTAMP DEFAULT NOW()
```

#### payment_history
```sql
id                UUID PRIMARY KEY
subscription_id   UUID REFERENCES subscriptions(id)
amount            DECIMAL(10,2) NOT NULL
currency          VARCHAR(3)
payment_date      DATE NOT NULL
status            VARCHAR(20)  -- PAID, PENDING, FAILED
notes             TEXT
created_at        TIMESTAMP DEFAULT NOW()
```

#### notifications
```sql
id                UUID PRIMARY KEY
user_id           UUID REFERENCES users(id)
subscription_id   UUID REFERENCES subscriptions(id)
type              VARCHAR(50)  -- REMINDER, PAYMENT_DUE, PAYMENT_FAILED
title             VARCHAR(255)
message           TEXT
is_read           BOOLEAN DEFAULT FALSE
scheduled_for     TIMESTAMP
sent_at           TIMESTAMP
created_at        TIMESTAMP DEFAULT NOW()
```

#### categories
```sql
id          UUID PRIMARY KEY
user_id     UUID REFERENCES users(id)
name        VARCHAR(100) NOT NULL
color       VARCHAR(7)  -- Hex color code
icon        VARCHAR(50)
created_at  TIMESTAMP DEFAULT NOW()
```

---

## API Endpoints

### Authentication
```
POST   /api/auth/register          # Register new user
POST   /api/auth/login             # Login user (returns JWT)
POST   /api/auth/refresh           # Refresh JWT token
POST   /api/auth/logout            # Logout user
POST   /api/auth/forgot-password   # Request password reset
POST   /api/auth/reset-password    # Reset password
```

### Users
```
GET    /api/users/me               # Get current user profile
PUT    /api/users/me               # Update user profile
DELETE /api/users/me               # Delete user account
```

### Subscriptions
```
GET    /api/subscriptions          # List all user subscriptions
GET    /api/subscriptions/:id      # Get subscription details
POST   /api/subscriptions          # Create new subscription
PUT    /api/subscriptions/:id      # Update subscription
DELETE /api/subscriptions/:id      # Delete subscription
PATCH  /api/subscriptions/:id/pause    # Pause subscription
PATCH  /api/subscriptions/:id/resume   # Resume subscription
```

### Payment History
```
GET    /api/subscriptions/:id/payments      # Get payment history
POST   /api/subscriptions/:id/payments      # Add payment record
DELETE /api/payments/:id                     # Delete payment record
```

### Analytics/Dashboard
```
GET    /api/dashboard/summary      # Monthly/yearly spending summary
GET    /api/dashboard/upcoming     # Upcoming payments
GET    /api/dashboard/stats        # Statistics (total, by category, trends)
```

### Categories
```
GET    /api/categories             # List all categories
POST   /api/categories             # Create category
PUT    /api/categories/:id         # Update category
DELETE /api/categories/:id         # Delete category
```

### Notifications
```
GET    /api/notifications          # List user notifications
PATCH  /api/notifications/:id/read # Mark notification as read
DELETE /api/notifications/:id      # Delete notification
```

---

## Feature Requirements

### Phase 1: Core MVP
- [ ] User registration & authentication (JWT)
- [ ] Create, read, update, delete subscriptions
- [ ] Basic dashboard showing active subscriptions
- [ ] Calculate next billing dates automatically
- [ ] Simple monthly/yearly spending totals
- [ ] Basic responsive UI with Tailwind + shadcn/ui

### Phase 2: Enhanced Features
- [ ] Payment history tracking
- [ ] Categories and tagging
- [ ] Email reminders (3 days before billing)
- [ ] Spending analytics (charts/graphs)
- [ ] Currency support
- [ ] Export data (CSV/PDF)
- [ ] Search and filter subscriptions

### Phase 3: Advanced Features
- [ ] Custom reminder schedules
- [ ] Budget alerts and limits
- [ ] Recurring payment predictions
- [ ] Integration with calendar apps
- [ ] Dark mode support
- [ ] Multi-language support
- [ ] Mobile-responsive PWA
- [ ] Shared subscriptions (family plans)

---

## Implementation Steps

### Backend Setup (Days 1-3)

#### 1. Project Initialization
```bash
# Initialize Spring Boot project with dependencies:
- Spring Web
- Spring Security
- Spring Data JPA
- PostgreSQL Driver
- Flyway Migration
- Spring Validation
- Lombok
- JWT Library (io.jsonwebtoken)
```

#### 2. Database Setup
- Install PostgreSQL
- Create database: `subscription_tracker`
- Configure application.properties with DB credentials
- Set up Flyway migrations for schema

#### 3. Entity Models
- Create User entity
- Create Subscription entity
- Create PaymentHistory entity
- Create Notification entity
- Create Category entity
- Define relationships and constraints

#### 4. Security Configuration
- Configure Spring Security
- Implement JWT token generation/validation
- Create authentication filters
- Set up password encoding (BCrypt)

#### 5. Core Services & Controllers
- AuthController (register, login)
- SubscriptionController (CRUD operations)
- UserController (profile management)
- Implement DTOs for request/response
- Add validation annotations

### Frontend Setup (Days 4-6)

#### 1. Project Initialization
```bash
# Create React/Next.js project
npx create-next-app@latest frontend
# or
npx create-react-app frontend

# Install dependencies
npm install tailwindcss postcss autoprefixer
npm install axios react-hook-form zod @hookform/resolvers
npm install @radix-ui/react-* # shadcn dependencies
```

#### 2. Project Structure
- Set up folder structure
- Configure Tailwind CSS
- Initialize shadcn/ui components
- Create axios instance with interceptors

#### 3. Authentication Flow
- Login/Register pages
- JWT token storage (localStorage/cookies)
- Protected route wrapper
- Auth context/state management

#### 4. Core Pages
- Dashboard (overview)
- Subscriptions list page
- Add/Edit subscription form
- Subscription detail page
- User profile page

#### 5. Components
- SubscriptionCard component
- SubscriptionForm with validation
- DatePicker for billing dates
- Currency selector
- Category selector
- Stats/Summary cards

### Integration & Testing (Days 7-8)

#### 1. API Integration
- Connect all frontend forms to backend APIs
- Handle loading and error states
- Implement toast notifications
- Test all CRUD operations

#### 2. Scheduler Implementation
- Set up Quartz scheduler
- Create job for checking upcoming bills
- Create job for sending reminder emails
- Test notification system

#### 3. Analytics Dashboard
- Implement spending calculations
- Add charts/graphs (Chart.js or Recharts)
- Create filter/date range selectors
- Display statistics

### Polish & Deployment (Days 9-10)

#### 1. UI/UX Refinement
- Add loading skeletons
- Improve error handling
- Add empty states
- Responsive design testing
- Accessibility improvements

#### 2. Testing
- Unit tests (backend services)
- Integration tests (API endpoints)
- Frontend component tests
- E2E testing (optional)

#### 3. Deployment
- Set up environment variables
- Configure production database
- Deploy backend (Heroku, AWS, Railway)
- Deploy frontend (Vercel, Netlify)
- Set up CORS properly

---

## Environment Variables

### Backend (.env)
```
DB_URL=jdbc:postgresql://localhost:5432/subscription_tracker
DB_USERNAME=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=your-secret-key
JWT_EXPIRATION=86400000
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=your-email
EMAIL_PASSWORD=your-email-password
```

### Frontend (.env)
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_JWT_SECRET=your-secret-key
```

---

## Key Dependencies

### Backend (pom.xml)
```xml
<dependencies>
    <!-- Spring Boot Starters -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    
    <!-- PostgreSQL -->
    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
    </dependency>
    
    <!-- Flyway -->
    <dependency>
        <groupId>org.flywaydb</groupId>
        <artifactId>flyway-core</artifactId>
    </dependency>
    
    <!-- JWT -->
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-api</artifactId>
        <version>0.11.5</version>
    </dependency>
    
    <!-- Lombok -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
    
    <!-- Quartz Scheduler -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-quartz</artifactId>
    </dependency>
    
    <!-- Validation -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
</dependencies>
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "next": "^14.0.0",
    "axios": "^1.6.0",
    "react-hook-form": "^7.48.0",
    "zod": "^3.22.0",
    "@hookform/resolvers": "^3.3.0",
    "tailwindcss": "^3.3.0",
    "@radix-ui/react-dialog": "^1.0.0",
    "@radix-ui/react-dropdown-menu": "^2.0.0",
    "@radix-ui/react-select": "^2.0.0",
    "lucide-react": "^0.292.0",
    "date-fns": "^2.30.0",
    "recharts": "^2.10.0"
  }
}
```

---

## Security Considerations

1. **Authentication**
   - Use BCrypt for password hashing
   - Implement JWT with short expiration (15-30 min)
   - Use refresh tokens for extended sessions
   - Implement rate limiting on login attempts

2. **Authorization**
   - Ensure users can only access their own data
   - Validate subscription ownership before operations
   - Use @PreAuthorize annotations

3. **Data Protection**
   - Sanitize all user inputs
   - Use prepared statements (JPA handles this)
   - Implement CORS properly
   - Use HTTPS in production
   - Never expose sensitive data in error messages

4. **API Security**
   - Implement request validation
   - Add rate limiting
   - Log security events
   - Use security headers (CSP, X-Frame-Options)

---

## Testing Strategy

### Backend Tests
- Unit tests for services (70% coverage minimum)
- Integration tests for repositories
- Controller tests with MockMvc
- Security tests for authentication

### Frontend Tests
- Component tests with React Testing Library
- Form validation tests
- API integration tests
- E2E tests with Cypress/Playwright (optional)

---

## Performance Optimization

1. **Database**
   - Add indexes on foreign keys and frequently queried columns
   - Use database connection pooling
   - Implement pagination for list endpoints

2. **Backend**
   - Use caching for frequently accessed data (Spring Cache)
   - Optimize queries (avoid N+1 problems)
   - Implement lazy loading where appropriate

3. **Frontend**
   - Code splitting and lazy loading
   - Image optimization
   - Memoization for expensive calculations
   - Virtual scrolling for long lists

---

## Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Browser extension for quick adding
- [ ] Bank account integration (Plaid API)
- [ ] Bill negotiation suggestions
- [ ] Subscription sharing/splitting
- [ ] Annual subscription analysis reports
- [ ] AI-powered subscription recommendations
- [ ] OCR for scanning bills

---

## Timeline Estimate

- **Week 1**: Backend core (auth, CRUD, database)
- **Week 2**: Frontend core (UI, forms, authentication)
- **Week 3**: Integration, scheduler, notifications
- **Week 4**: Analytics, testing, polish
- **Week 5**: Deployment and documentation

**Total: ~4-5 weeks for MVP**

---

## Resources & Documentation

- [Spring Boot Docs](https://spring.io/projects/spring-boot)
- [React Docs](https://react.dev)
- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Flyway Docs](https://flywaydb.org/documentation)

---

## Notes

- Start with a simple MVP and iterate
- Focus on core subscription tracking first
- Add advanced features incrementally
- Regular backups of the database
- Monitor application logs in production
- Set up error tracking (Sentry, etc.)
