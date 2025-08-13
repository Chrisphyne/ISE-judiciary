# Backend API for ISE Judiciary Management System

This document provides comprehensive documentation for the backend API of the ISE Judiciary Management System. The backend is built with Node.js and Express.js, providing a robust, secure, and scalable foundation for managing user authentication, case management, court administration, and judicial workflows.

## 🏗 Architecture Overview

The backend follows a modular, layered architecture designed for maintainability, scalability, and separation of concerns:

### **Core Components**
- **`server.js`**: Main application entry point, configures Express server, middleware, and routes
- **`src/routes/`**: RESTful API endpoint definitions organized by resource
- **`src/middleware/`**: Reusable Express middleware for authentication, validation, and error handling
- **`src/database/`**: Database management, schema definitions, and data initialization
- **`src/utils/`**: Utility functions for logging, ID generation, notifications, and data processing
- **`src/services/`**: Business logic layer for complex operations

### **Database Layer**
- **SQLite3**: Lightweight, embedded relational database with ACID compliance
- **Schema Management**: Automated table creation and migration support
- **Data Seeding**: CSV-based initial data population for development and testing
- **Connection Management**: Singleton pattern for efficient database connections

## 🛠 Technology Stack

### **Core Framework & Runtime**
- **Node.js**: JavaScript runtime environment for server-side development
- **Express.js 4.18.2**: Fast, unopinionated web framework for Node.js
- **Better-SQLite3 11.10.0**: High-performance SQLite3 database driver

### **Authentication & Security**
- **JSON Web Tokens (JWT) 9.0.2**: Stateless authentication with configurable expiration
- **Bcrypt.js 3.0.2**: Password hashing with configurable salt rounds
- **Helmet 8.1.0**: Security middleware for setting HTTP headers
- **CORS 2.8.5**: Cross-Origin Resource Sharing configuration
- **Express Rate Limit 7.5.0**: Request rate limiting and DDoS protection

### **Validation & Data Processing**
- **Joi 17.13.3**: Object schema validation for request payloads
- **Cookie Parser 1.4.7**: HTTP cookie parsing middleware
- **UUID 11.1.0**: Unique identifier generation

### **Communication & Notifications**
- **Nodemailer 6.9.8**: Email sending with SMTP support
- **Twilio 4.19.3**: SMS messaging and verification services

### **Logging & Monitoring**
- **Winston 3.17.0**: Enterprise-grade logging with multiple transports
- **Dotenv 16.3.1**: Environment variable management

## 🗄 Database Schema

The application uses SQLite3 with a comprehensive schema supporting all judicial workflows:

### **Core Tables**
- **users**: User accounts, authentication, and profile information
- **cases**: Case records, status tracking, and judicial assignments
- **case_parties**: Relationships between users and cases (applicant, respondent, witness, lawyer)
- **case_documents**: Document management and file tracking per case

### **Judicial Workflow Tables**
- **hearings**: Hearing schedules, types, and venue management
- **hearing_attendance**: Attendance tracking and participation records
- **panels**: Judicial panel compositions and assignments
- **courts**: Court locations, divisions, and administrative information

### **Administrative Tables**
- **motions**: Legal motions filing and decision tracking
- **objections**: Hearing objections and judicial rulings
- **verdicts**: Case outcomes and judicial decisions
- **appeals**: Appeals process and higher court referrals
- **otps**: One-time password verification for security

### **System Tables**
- **audit_logs**: System activity tracking and compliance
- **notifications**: Message delivery tracking and status
- **system_settings**: Configurable system parameters

## 🔌 API Endpoints

All API endpoints are prefixed with `/api` and implement RESTful conventions with comprehensive error handling.

### **Authentication & Security (`/api/auth`)**

#### **User Registration & Verification**
- `POST /signup` - Register new user account with role assignment
- `POST /verify-otp` - Verify OTP for registration, login, or password reset
- `POST /resend-otp` - Resend OTP for verification processes

#### **Session Management**
- `POST /login` - Authenticate user and issue JWT token
- `POST /logout` - Clear authentication session and invalidate tokens
- `POST /refresh` - Refresh JWT token for extended sessions

#### **Password Management**
- `POST /password-reset-request` - Request password reset with OTP delivery
- `POST /password-reset` - Reset password using verified OTP
- `PUT /change-password` - Change password for authenticated users

### **User Management (`/api/users`)**

#### **Profile Management**
- `GET /me` - Get current authenticated user profile
- `PUT /me` - Update current user profile information
- `PUT /me/change-password` - Change current user password
- `DELETE /me` - Deactivate current user account

#### **User Administration (Admin Only)**
- `GET /` - List/search users with pagination and filtering
- `GET /:id` - Get specific user profile by ID
- `PUT /:id` - Update user details (admin or self)
- `DELETE /:id` - Deactivate user account
- `POST /:id/activate` - Reactivate suspended user account
- `POST /:id/suspend` - Suspend user account

### **Case Management (`/api/cases`)**

#### **Case Operations**
- `GET /` - Get cases with role-based filtering and pagination
- `GET /:caseNumber` - Get detailed case information by case number
- `POST /` - Submit new case (citizen role)
- `PUT /:caseNumber` - Update case details (role-based permissions)
- `DELETE /:caseNumber` - Archive case (admin only)

#### **Case Workflow Management**
- `GET /review/queue` - Get cases awaiting review (clerk only)
- `PUT /:caseNumber/assign` - Assign case to judge/panel (clerk/admin)
- `PUT /:caseNumber/revert` - Revert case for additional information
- `PUT /:caseNumber/status` - Update case status (role-based)
- `POST /:caseNumber/transfer` - Transfer case between courts

#### **Case Analytics & Reporting**
- `GET /stats/summary` - Get case statistics summary (role-filtered)
- `GET /stats/trends` - Get case trend analysis
- `GET /stats/performance` - Get judicial performance metrics
- `GET /reports/monthly` - Generate monthly case reports
- `GET /reports/annual` - Generate annual case reports

### **Court Management (`/api/courts`)**

#### **Court Information**
- `GET /` - Get list of courts with filtering and pagination
- `GET /:id` - Get detailed court information by ID
- `POST /` - Create new court (admin only)
- `PUT /:id` - Update court details (admin only)
- `DELETE /:id` - Deactivate court (admin only)

#### **Court Administration**
- `GET /:id/judges` - Get judges assigned to specific court
- `POST /:id/judges` - Assign judge to court (admin only)
- `DELETE /:id/judges/:judgeId` - Remove judge from court
- `GET /:id/stats` - Get court-specific statistics and performance

#### **Court Scheduling**
- `GET /:id/schedule` - Get court schedule and availability
- `POST /:id/schedule` - Create court session (clerk/admin)
- `PUT /:id/schedule/:sessionId` - Update court session
- `DELETE /:id/schedule/:sessionId` - Cancel court session

### **Hearing Management (`/api/hearings`)**

#### **Hearing Operations**
- `GET /` - Get hearings with filtering (role-based access)
- `GET /:id` - Get detailed hearing information
- `POST /` - Schedule new hearing (clerk/judge)
- `PUT /:id` - Update hearing details
- `DELETE /:id` - Cancel hearing

#### **Hearing Attendance**
- `GET /:id/attendance` - Get hearing attendance records
- `POST /:id/attendance` - Mark attendance for hearing
- `PUT /:id/attendance/:userId` - Update attendance status

#### **Hearing Management**
- `POST /:id/start` - Start hearing session
- `POST /:id/adjourn` - Adjourn hearing temporarily
- `POST /:id/conclude` - Conclude hearing session
- `POST /:id/postpone` - Postpone hearing to new date

### **Document Management (`/api/documents`)**

#### **Document Operations**
- `GET /case/:caseNumber` - Get documents for specific case
- `POST /case/:caseNumber` - Upload document to case
- `GET /:id` - Download specific document
- `PUT /:id` - Update document metadata
- `DELETE /:id` - Remove document (admin only)

#### **Document Security**
- `POST /:id/access` - Request access to restricted document
- `GET /:id/audit` - Get document access audit trail

## 🔒 Authentication & Authorization

### **JWT Token Management**
- **Token Generation**: Secure JWT tokens with configurable expiration
- **Token Validation**: Middleware-based token verification for protected routes
- **Token Refresh**: Automatic token refresh for seamless user experience
- **Token Revocation**: Logout functionality with token blacklisting

### **Role-Based Access Control (RBAC)**
The system implements granular permissions based on user roles:

#### **Role Hierarchy & Permissions**
1. **Chief Justice**: Full system access and executive oversight
2. **Admin**: System administration and user management
3. **Judge**: Case adjudication and hearing management
4. **Clerk**: Case processing, assignment, and administrative tasks
5. **Elder**: Traditional dispute resolution and community mediation
6. **Citizen**: Case submission and personal case tracking

#### **Permission Matrix**
- **Case Access**: Role-based filtering ensures users only see relevant cases
- **Administrative Functions**: Restricted to admin and chief justice roles
- **Judicial Operations**: Limited to judges, clerks, and senior judicial staff
- **Personal Data**: Users can only modify their own profiles (unless admin)

### **Security Middleware**
- **Authentication Required**: `requireAuth()` - Validates JWT token
- **Role Verification**: `requireRole(['role1', 'role2'])` - Checks user role
- **Self or Admin**: `requireSelfOrRole(['admin'])` - Allows self or admin access
- **Rate Limiting**: Configurable rate limits per endpoint and user role

## 🛡 Security Features

### **Data Protection**
- **Password Hashing**: Bcrypt with configurable salt rounds (default: 12)
- **Input Validation**: Comprehensive Joi schemas for all endpoints
- **SQL Injection Prevention**: Parameterized queries with prepared statements
- **XSS Protection**: Input sanitization and output encoding

### **Network Security**
- **CORS Configuration**: Strict cross-origin access control
- **HTTP Headers**: Security headers via Helmet middleware
- **Rate Limiting**: Configurable request limits per IP and user
- **SSL/TLS**: HTTPS enforcement in production environments

### **Authentication Security**
- **OTP Verification**: Time-limited one-time passwords for critical operations
- **Account Lockout**: Automatic account suspension after failed attempts
- **Session Management**: Secure session handling with HTTP-only cookies
- **Password Policies**: Configurable password complexity requirements

## 📊 Error Handling & Logging

### **Centralized Error Handling**
- **Error Middleware**: Unified error processing and response formatting
- **Error Categories**: Structured error types (validation, authentication, authorization, system)
- **Error Codes**: Consistent HTTP status codes and custom error identifiers
- **Error Recovery**: Graceful degradation and automatic retry mechanisms

### **Comprehensive Logging**
- **Winston Configuration**: Multi-level logging with configurable transports
- **Log Levels**: Error, warn, info, debug with environment-based filtering
- **Log Formats**: Structured JSON logging for production environments
- **Log Rotation**: Automatic log file rotation and archival
- **Audit Trails**: User action logging for compliance and security

### **Log Files**
- **`logs/error.log`**: Error-level events and exceptions
- **`logs/combined.log`**: All log levels for comprehensive monitoring
- **`logs/audit.log`**: User actions and system events for compliance
- **Console Output**: Development-friendly console logging

## 🔧 Configuration Management

### **Environment Variables**
The backend uses environment variables for configuration management:

```env
# Server Configuration
PORT=7100
NODE_ENV=production
FRONTEND_URL=https://judiciary.go.ke

# Database Configuration  
DB_PATH=./database/judicial_system.db
DB_BACKUP_PATH=./backups/
DB_BACKUP_INTERVAL=24h

# JWT Configuration
JWT_SECRET=your-256-bit-secret-key
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
JWT_ISSUER=ise-judiciary-system

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=noreply@judiciary.go.ke
SMTP_PASS=your-app-password

# SMS Configuration
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+254700000000

# Security Configuration
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
MAX_LOGIN_ATTEMPTS=5
ACCOUNT_LOCKOUT_TIME=1800000

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=.pdf,.doc,.docx,.jpg,.jpeg,.png
UPLOAD_PATH=./uploads
```

### **Feature Flags**
- **OTP_ENABLED**: Enable/disable OTP verification
- **EMAIL_NOTIFICATIONS**: Control email notification sending
- **SMS_NOTIFICATIONS**: Control SMS notification sending
- **AUDIT_LOGGING**: Enable/disable audit trail logging
- **RATE_LIMITING**: Enable/disable API rate limiting

## 📈 Performance & Scalability

### **Database Optimization**
- **Connection Pooling**: Efficient database connection management
- **Query Optimization**: Indexed queries and performance monitoring
- **Prepared Statements**: Pre-compiled SQL for better performance
- **Transaction Management**: ACID compliance with rollback support

### **Caching Strategy**
- **In-Memory Caching**: Frequently accessed data caching
- **Query Result Caching**: Database query result optimization
- **Static Asset Caching**: HTTP caching headers for static content

### **Monitoring & Health Checks**
- **Health Endpoint**: `/health` - System status and connectivity checks
- **Performance Metrics**: Response time monitoring and alerting
- **Resource Monitoring**: CPU, memory, and database usage tracking
- **Error Rate Monitoring**: Real-time error rate tracking and alerting

## 🔄 Data Migration & Backup

### **Database Migrations**
- **Schema Versioning**: Automated database schema version management
- **Migration Scripts**: SQL scripts for database structure updates
- **Rollback Support**: Automatic rollback capability for failed migrations

### **Backup Strategy**
- **Automated Backups**: Scheduled database backups
- **Incremental Backups**: Efficient backup storage management
- **Backup Verification**: Automated backup integrity checks
- **Disaster Recovery**: Documented recovery procedures

## 🧪 Testing & Quality Assurance

### **Testing Framework**
- **Unit Tests**: Individual function and module testing
- **Integration Tests**: API endpoint and database integration testing
- **Security Tests**: Vulnerability scanning and penetration testing
- **Performance Tests**: Load testing and stress testing

### **Code Quality**
- **ESLint Configuration**: JavaScript code quality enforcement
- **Code Coverage**: Comprehensive test coverage reporting
- **Documentation**: JSDoc documentation for all functions and modules

## 🚀 Deployment & Operations

### **Deployment Configuration**
- **Environment Setup**: Production, staging, and development environments
- **Process Management**: PM2 configuration for production deployment
- **Load Balancing**: Multi-instance deployment support
- **SSL Configuration**: HTTPS setup and certificate management

### **Monitoring & Alerting**
- **Application Monitoring**: Real-time application performance monitoring
- **Error Alerting**: Automatic notification for critical errors
- **Resource Alerting**: Memory, CPU, and storage usage alerts
- **Uptime Monitoring**: Service availability monitoring and reporting

---

**This backend API provides a comprehensive, secure, and scalable foundation for the ISE Judiciary Management System, designed to handle complex judicial workflows while maintaining high performance and security standards.**

