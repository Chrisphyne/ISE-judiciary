# ISE Judiciary Management System

A comprehensive full-stack web application designed to streamline judicial processes, offering case management, user authentication, role-based access control, and advanced case workflow automation for various stakeholders within a judiciary system.

## 🌟 Features

### **User Authentication & Authorization**
- Secure JWT-based authentication with HTTP-only cookies
- OTP verification for registration and password reset via email/SMS  
- Role-based access control supporting 6 user types:
  - **Citizens**: Case submission and tracking
  - **Judges**: Case oversight and hearing management
  - **Clerks**: Case review, assignment, and administrative tasks
  - **Elders**: Traditional dispute resolution oversight
  - **Admins**: System administration and user management
  - **Chief Justice**: Executive oversight and system monitoring

### **Case Management System**
- **Comprehensive Case Lifecycle**: From submission to verdict
- **Case Review & Assignment**: Clerk-driven case processing with judicial assignment
- **Advanced Case Filtering**: Search by case number, type, status, parties, and date ranges
- **Case Status Tracking**: Real-time updates through multiple case states
- **Document Management**: File uploads and document organization per case
- **Case Reversion**: Ability to request additional information from applicants

### **Hearing Management**
- **Multiple Hearing Types**: Physical, Virtual, and Hybrid session support
- **Scheduling System**: Court room/station assignment with judicial calendar integration
- **Hearing Tracking**: Status updates from scheduled to completed
- **Panel Management**: Multi-judge panel assignments for complex cases

### **Enhanced User Interfaces**
- **Role-Based Dashboards**: Customized interfaces for each user type
- **Responsive Design**: Mobile-first approach using Tailwind CSS
- **Interactive Components**: Modals, dropdowns, and real-time notifications
- **Full-Screen Case Review**: Pop-out functionality for detailed case examination
- **Pagination**: Efficient data browsing for large datasets
- **Collapsible Sidebar**: Space-efficient navigation with sticky positioning

### **Advanced Features**
- **Case Statistics & Analytics**: Comprehensive reporting and data visualization
- **Judicial Division Management**: Court organization by divisions (Family, Civil, Criminal, etc.)
- **Residence Information Tracking**: Applicant location and jurisdiction management
- **Payment Information System**: Fee tracking and financial management
- **Success/Revert Modals**: User feedback for case processing actions
- **Real-time Updates**: Live status changes and notifications

### **Security & Performance**
- **Rate Limiting**: Protection against abuse and DoS attacks
- **Input Validation**: Comprehensive data validation using Joi schemas
- **Error Handling**: Centralized error management with logging
- **CORS Protection**: Secure cross-origin resource sharing
- **Helmet Security**: HTTP header security enhancements

## 🛠 Technologies Used

### **Frontend Stack**
- **React 18.3.1**: Modern component-based UI library
- **Vite 5.4.1**: Lightning-fast build tool and development server
- **Tailwind CSS 3.4.10**: Utility-first CSS framework for rapid styling
- **React Router DOM 6.26.1**: Client-side routing and navigation
- **Lucide React 0.445.0**: Beautiful SVG icon library
- **Recharts 2.12.7**: Composable charting library for data visualization
- **CLSX**: Utility for conditional CSS class names
- **Date-fns 3.6.0**: Modern date utility library

### **Backend Stack**
- **Node.js**: JavaScript runtime for server-side development
- **Express.js 4.18.2**: Fast, minimalist web framework
- **SQLite3 (better-sqlite3 11.10.0)**: Lightweight, embedded relational database
- **JSON Web Tokens (jsonwebtoken 9.0.2)**: Secure authentication tokens
- **Bcrypt.js 3.0.2**: Password hashing and security
- **Winston 3.17.0**: Enterprise-grade logging library
- **Joi 17.13.3**: Object schema validation
- **Nodemailer 6.9.8**: Email sending functionality
- **Twilio 4.19.3**: SMS messaging service

### **Security & Middleware**
- **Helmet 8.1.0**: Security headers middleware
- **CORS 2.8.5**: Cross-Origin Resource Sharing
- **Express Rate Limit 7.5.0**: Request rate limiting
- **Cookie Parser 1.4.7**: HTTP cookie parsing
- **UUID 11.1.0**: Unique identifier generation

## 🚀 Setup and Installation

### **Prerequisites**
- Node.js (version 16.0 or higher)
- npm or yarn package manager
- Git (for cloning the repository)

### **Installation Steps**

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd judiciary
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the project root with the following variables:
   
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
   JWT_EXPIRES_IN=24h
   JWT_REFRESH_EXPIRES_IN=7d

   # Database Configuration
   DB_PATH=./database/judicial_system.db

   # Email Configuration (NodeMailer - Gmail example)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-specific-password

   # SMS Configuration (Twilio)
   TWILIO_ACCOUNT_SID=your-twilio-account-sid
   TWILIO_AUTH_TOKEN=your-twilio-auth-token
   TWILIO_PHONE_NUMBER=+1234567890

   # File Upload Configuration
   MAX_FILE_SIZE=10485760
   ALLOWED_FILE_TYPES=.pdf,.doc,.docx,.jpg,.jpeg,.png,.txt
   UPLOAD_PATH=./uploads

   # Rate Limiting
   RATE_LIMIT_WINDOW=900000
   RATE_LIMIT_MAX=100

   # OTP Configuration
   OTP_EXPIRY=300000
   MAX_OTP_ATTEMPTS=3

   # System Configuration
   SYSTEM_NAME=ISE Judiciary Management System
   SYSTEM_VERSION=1.0.0
   ADMIN_EMAIL=admin@judiciary.go.ke
   ```

4. **Start the Backend Server**
   ```bash
   npm run start:backend
   ```
   The backend API will be available at `http://localhost:3000`

5. **Start the Frontend Development Server**
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`

### **Default Test Accounts**

| Role | Email | Password | Description |
|------|-------|----------|-------------|
| Admin | admin@judiciary.go.ke | Admin@123 | System administration |
| Chief Justice | chief.justice@judiciary.go.ke | ChiefJustice@123 | Executive oversight |
| Judge | judge.omollo@judiciary.go.ke | Judge@123 | Case adjudication |
| Clerk | clerk@judiciary.go.ke | Clerk@123 | Case processing (Claire Sidi) |
| Citizen | citizen@example.com | Citizen@123 | Case submission |
| Elder | elder@example.com | Elder@123 | Traditional dispute resolution |

## 📁 Project Structure

```
judiciary/
├── public/                 # Static assets
│   └── logo.svg
├── src/                    # Source code
│   ├── components/         # Reusable React components
│   │   ├── auth/          # Authentication-related components
│   │   └── charts/        # Data visualization components
│   ├── contexts/          # React Context providers
│   │   └── AuthContext.jsx
│   ├── data/              # Initial CSV data for database seeding
│   ├── database/          # Database configuration and utilities
│   │   ├── connection.js  # SQLite database setup
│   │   ├── schema.js      # Database table definitions
│   │   └── csvParser.js   # CSV data import utilities
│   ├── middleware/        # Express middleware
│   │   ├── auth.js        # JWT authentication middleware
│   │   ├── errorHandler.js # Global error handling
│   │   └── validation.js  # Request validation schemas
│   ├── pages/             # React page components
│   │   ├── auth/          # Authentication pages
│   │   ├── citizen/       # Citizen portal pages
│   │   ├── clerk/         # Clerk portal pages
│   │   ├── judge/         # Judge portal pages
│   │   └── elder/         # Elder portal pages
│   ├── routes/            # Express API routes
│   │   ├── auth.js        # Authentication endpoints
│   │   ├── cases.js       # Case management endpoints
│   │   ├── courts.js      # Court management endpoints
│   │   └── users.js       # User management endpoints
│   ├── services/          # Frontend API service classes
│   │   └── caseService.js
│   ├── utils/             # Utility functions
│   │   ├── csvParser.js   # CSV processing utilities
│   │   ├── generateId.js  # ID and OTP generation
│   │   ├── logger.js      # Winston logging configuration
│   │   └── notifications.js # Email/SMS notification services
│   ├── App.jsx            # Main React application component
│   ├── main.jsx           # React application entry point
│   └── index.css          # Global styles and Tailwind imports
├── database/              # SQLite database file
│   └── judicial_system.db
├── logs/                  # Application log files
│   ├── combined.log
│   └── error.log
├── uploads/               # File upload directory
├── server.js              # Express server entry point
├── package.json           # Project dependencies and scripts
├── tailwind.config.js     # Tailwind CSS configuration
├── vite.config.js         # Vite build configuration
├── README.md              # This file
└── .env                   # Environment variables (create from .env.example)
```

## 🔧 API Endpoints

All API endpoints are prefixed with `/api` and require authentication except for auth endpoints.

### **Authentication (`/api/auth`)**
- `POST /signup` - Register a new user
- `POST /verify-otp` - Verify OTP for registration/password reset
- `POST /login` - User authentication
- `POST /logout` - Clear authentication session
- `POST /password-reset-request` - Request password reset OTP
- `POST /password-reset` - Reset password using OTP

### **User Management (`/api/users`)**
- `GET /me` - Get current user profile
- `PUT /me` - Update current user profile
- `PUT /me/change-password` - Change user password
- `GET /:id` - Get user by ID (admin/self only)
- `PUT /:id` - Update user by ID (admin only)
- `GET /` - List/search users (admin only)

### **Case Management (`/api/cases`)**
- `GET /` - Get cases (role-filtered with pagination)
- `GET /:caseNumber` - Get case details by case number
- `GET /review/queue` - Get cases awaiting review (clerk only)
- `PUT /:caseNumber/assign` - Assign case to judge/panel (clerk/admin)
- `PUT /:caseNumber/revert` - Revert case for more information
- `GET /stats/summary` - Get case statistics summary

### **Court Management (`/api/courts`)**
- `GET /` - Get list of courts with filtering
- `GET /:id` - Get court details by ID
- `POST /` - Create new court (admin only)
- `PUT /:id` - Update court details (admin only)
- `GET /:id/stats` - Get court statistics (admin only)

## 🎯 Key Features Implementation

### **Enhanced Case Review System**
- **Judicial Division Dropdown**: 6 predefined divisions for proper case categorization
- **Hybrid Session Support**: Physical, virtual, and hybrid hearing options
- **Residence Information**: Comprehensive applicant location tracking
- **Payment Information**: Integrated fee and financial tracking
- **Full-Screen Modal**: Enhanced case review experience with pop-out functionality

### **Advanced UI/UX**
- **Sticky Sidebar**: Persistent navigation that adapts to screen size
- **Icon Visibility**: All navigation icons remain visible when sidebar is collapsed
- **Pagination**: Efficient browsing for judge case history and other large datasets
- **Success/Revert Modals**: Clear user feedback for case processing actions
- **Responsive Design**: Mobile-first approach ensuring usability across all devices

### **Security Implementation**
- **JWT Authentication**: Secure token-based authentication with HTTP-only cookies
- **Role-Based Access Control**: Granular permissions based on user roles
- **Input Validation**: Comprehensive validation using Joi schemas
- **Rate Limiting**: Protection against abuse and brute force attacks
- **CORS Configuration**: Secure cross-origin resource sharing

## 📊 Database Schema

The application uses SQLite with the following main tables:
- **users**: User accounts and profile information
- **cases**: Case records and status tracking
- **case_documents**: Document management and file tracking
- **hearings**: Hearing schedules and management
- **hearing_attendance**: Attendance tracking for hearings
- **panels**: Judicial panel compositions
- **courts**: Court information and locations
- **otps**: One-time password verification records

## 🔒 Security Features

- **Password Hashing**: Bcrypt with salt rounds for secure password storage
- **JWT Tokens**: Secure authentication with configurable expiration
- **Rate Limiting**: Configurable request limits to prevent abuse
- **Input Validation**: Comprehensive data validation and sanitization
- **CORS Protection**: Controlled cross-origin access
- **Helmet Security**: HTTP security headers for enhanced protection
- **Environment Variables**: Secure configuration management

## 📝 Logging and Monitoring

- **Winston Logging**: Structured logging with multiple levels
- **Error Tracking**: Comprehensive error logging and handling
- **API Monitoring**: Request logging and performance tracking
- **Debug Information**: Detailed logging for development and debugging

## 🚦 Development Scripts

```bash
# Start development server (frontend)
npm run dev

# Start backend server
npm run start:backend

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, email admin@judiciary.go.ke or create an issue in the repository.

---

**Built with ❤️ for the ISE Judiciary Management System**