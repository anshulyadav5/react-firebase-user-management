# Firebase Functions Backend

A comprehensive backend system built with Firebase Functions, providing authentication, user management, database operations, email services, analytics, notifications, and more.

## 🚀 Features

### Core Services
- **Authentication & Authorization**: Secure user authentication with role-based access control
- **User Management**: Complete user lifecycle management with profiles and permissions
- **Database Operations**: CRUD operations with validation, pagination, and batch processing
- **Email Service**: Template-based email system with delivery tracking
- **Analytics Service**: User activity tracking and system metrics
- **Notification Service**: Push notifications, in-app messages, and email notifications
- **Backup Service**: Automated database backup and restore functionality

### API & Integration
- **REST API**: Comprehensive REST endpoints for all backend operations
- **Webhook Handlers**: Support for Stripe, SendGrid, GitHub, Slack, Twilio, and custom webhooks
- **Middleware**: Authentication, rate limiting, input validation, and logging
- **Environment Management**: Multi-environment configuration (dev, staging, production)

### Utilities & Infrastructure
- **Structured Logging**: Comprehensive logging with performance monitoring
- **Data Validation**: Input sanitization and validation utilities
- **Database Utilities**: Connection management, health checks, and optimization
- **Security**: Rate limiting, CORS, input validation, and secure token handling

## 📁 Project Structure

```
functions/
├── src/
│   ├── auth/                 # Authentication functions
│   │   └── authFunctions.js
│   ├── users/                # User management functions
│   │   └── userFunctions.js
│   ├── database/             # Database operations
│   │   └── databaseFunctions.js
│   ├── services/             # Business logic services
│   │   ├── emailService.js
│   │   ├── analyticsService.js
│   │   └── notificationService.js
│   ├── middleware/           # Middleware functions
│   │   └── authMiddleware.js
│   ├── utils/                # Utility functions
│   │   ├── validators.js
│   │   ├── logger.js
│   │   └── backupService.js
│   ├── api/                  # API routes and webhooks
│   │   ├── apiRoutes.js
│   │   └── webhooks.js
│   └── config/               # Configuration files
│       ├── database.js
│       └── environment.js
├── index.js                  # Main entry point
├── package.json
└── README.md
```

## 🛠 Setup & Installation

### Prerequisites
- Node.js 18+ 
- Firebase CLI
- Firebase project with Firestore enabled

### Installation

1. **Install dependencies**
   ```bash
   cd functions
   npm install
   ```

2. **Install Firebase CLI (if not already installed)**
   ```bash
   npm install -g firebase-tools
   ```

3. **Login to Firebase**
   ```bash
   firebase login
   ```

4. **Initialize Firebase project**
   ```bash
   firebase init
   ```

5. **Set environment variables**
   ```bash
   firebase functions:config:set \
     sendgrid.api_key="your-sendgrid-key" \
     stripe.secret_key="your-stripe-key" \
     stripe.webhook_secret="your-webhook-secret"
   ```

### Deployment

```bash
# Deploy all functions
firebase deploy --only functions

# Deploy specific function
firebase deploy --only functions:functionName
```

## 🔧 Configuration

### Environment Variables

The system supports multiple environments with different configurations:

- **Development**: Local development with emulators
- **Staging**: Testing environment with limited features
- **Production**: Full production environment with all security measures

### Required Environment Variables

```bash
# Email Service
SENDGRID_API_KEY=your-sendgrid-api-key

# Payment Processing
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret

# SMS/Voice (Optional)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token

# Security
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key
```

## 📚 API Documentation

### Authentication Endpoints

#### Create User Profile
```http
POST /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "displayName": "John Doe",
  "email": "john@example.com",
  "role": "user"
}
```

#### Update User Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "displayName": "John Smith",
  "preferences": {
    "theme": "dark",
    "notifications": true
  }
}
```

### User Management Endpoints

#### Get User by ID
```http
GET /api/users/profile/{userId}
Authorization: Bearer <token>
```

#### Get All Users (Admin only)
```http
GET /api/users/all?page=1&limit=50&sortBy=createdAt&sortOrder=desc
Authorization: Bearer <token>
```

### Database Endpoints

#### Create Document
```http
POST /api/database/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "collection": "posts",
  "data": {
    "title": "My Post",
    "content": "Post content"
  }
}
```

#### Query Documents
```http
GET /api/database/query/posts?limit=10&orderBy=createdAt&sortOrder=desc
Authorization: Bearer <token>
```

### Email Service Endpoints

#### Send Email
```http
POST /api/email/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "to": "user@example.com",
  "template": "welcome",
  "data": {
    "name": "John Doe"
  }
}
```

### Analytics Endpoints

#### Track Activity
```http
POST /api/analytics/track
Authorization: Bearer <token>
Content-Type: application/json

{
  "event": "page_view",
  "data": {
    "page": "/dashboard",
    "duration": 5000
  }
}
```

### Notification Endpoints

#### Send Notification
```http
POST /api/notifications/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user123",
  "title": "New Message",
  "body": "You have a new message",
  "type": "info"
}
```

## 🔒 Security Features

### Authentication & Authorization
- JWT token validation
- Role-based access control (user, admin, super-admin)
- Ownership verification for resource access

### Rate Limiting
- Configurable rate limits per endpoint
- IP-based and user-based limiting
- Environment-specific limits

### Input Validation
- Comprehensive data validation schemas
- Input sanitization to prevent XSS
- SQL injection prevention

### CORS Configuration
- Environment-specific allowed origins
- Secure headers configuration
- Preflight request handling

## 📊 Monitoring & Logging

### Structured Logging
- Multiple log levels (debug, info, warn, error)
- Context-aware logging with request IDs
- Performance monitoring with execution times

### Analytics & Metrics
- User activity tracking
- System performance metrics
- Error rate monitoring
- Custom event tracking

### Health Checks
- Database connectivity monitoring
- Service availability checks
- Performance benchmarking

## 🔄 Webhook Support

The system supports webhooks from various third-party services:

### Supported Providers
- **Stripe**: Payment processing events
- **SendGrid**: Email delivery events
- **GitHub**: Repository events
- **Slack**: Interactive components and commands
- **Twilio**: SMS and voice events
- **Custom**: Configurable webhook endpoints

### Webhook Security
- Signature verification for all providers
- Configurable secrets per environment
- Request validation and sanitization

## 🗄 Database Schema

### Collections

#### Users Collection
```javascript
{
  uid: "string",
  email: "string",
  displayName: "string",
  role: "user|admin|super-admin",
  isActive: "boolean",
  lastLoginAt: "timestamp",
  loginCount: "number",
  createdAt: "timestamp",
  updatedAt: "timestamp"
}
```

#### Analytics Collection
```javascript
{
  userId: "string",
  event: "string",
  data: "object",
  timestamp: "timestamp",
  sessionId: "string",
  userAgent: "string",
  ip: "string"
}
```

#### Notifications Collection
```javascript
{
  userId: "string",
  title: "string",
  body: "string",
  type: "info|warning|error|success",
  read: "boolean",
  createdAt: "timestamp",
  readAt: "timestamp"
}
```

## 🚀 Deployment

### Development
```bash
# Start emulators
firebase emulators:start

# Deploy to development
firebase use development
firebase deploy --only functions
```

### Staging
```bash
# Deploy to staging
firebase use staging
firebase deploy --only functions
```

### Production
```bash
# Deploy to production
firebase use production
firebase deploy --only functions
```

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### Load Testing
```bash
npm run test:load
```

## 📈 Performance Optimization

### Caching Strategy
- In-memory caching for frequently accessed data
- Environment-specific cache TTL
- Cache invalidation on data updates

### Database Optimization
- Proper indexing for query performance
- Batch operations for bulk updates
- Connection pooling and reuse

### Function Optimization
- Cold start minimization
- Memory usage optimization
- Execution time monitoring

## 🔧 Troubleshooting

### Common Issues

#### Function Deployment Fails
```bash
# Check function logs
firebase functions:log

# Validate configuration
firebase functions:config:get
```

#### Database Connection Issues
```bash
# Check Firestore rules
firebase firestore:rules:get

# Verify project configuration
firebase projects:list
```

#### Authentication Problems
```bash
# Check Auth configuration
firebase auth:export users.json

# Verify custom claims
firebase auth:import users.json
```

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review Firebase Functions documentation
3. Check project logs in Firebase Console
4. Contact the development team

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📋 Changelog

### Version 1.0.0
- Initial release with core functionality
- Authentication and user management
- Database operations with validation
- Email service with templates
- Analytics and notification services
- REST API endpoints
- Webhook support
- Comprehensive logging and monitoring