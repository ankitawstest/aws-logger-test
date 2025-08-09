# Node.js CloudWatch Agent Test Project

A sample Node.js application with structured logging designed to work with AWS CloudWatch Agent.

## Features

- **Structured JSON Logging**: All logs in JSON format for easy parsing
- **Multiple Log Files**: Application logs, error logs, and combined logs
- **Daily Log Rotation**: Automatic log rotation to manage disk space
- **Request Tracing**: Each request gets a unique ID for tracing
- **Multiple Log Levels**: Info, warn, error logging
- **File-based Logging**: Perfect for CloudWatch Agent to pick up

## Log Files Structure

```
logs/
├── application-2024-01-15.log    # Daily rotated application logs
├── error-2024-01-15.log         # Daily rotated error logs  
├── combined.log                 # All logs combined (for CloudWatch Agent)
├── exceptions.log               # Uncaught exceptions
└── rejections.log               # Unhandled promise rejections
```

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment (optional):**
   ```bash
   # .env file
   NODE_ENV=production
   PORT=3000
   LOG_LEVEL=info
   APP_NAME=my-nodejs-app
   ```

3. **Start the application:**
   ```bash
   npm run dev     # Development with auto-reload
   npm start       # Production
   ```

## API Endpoints

### Health Check
```bash
GET /api/health
```

### Create User
```bash
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "age": 30
}
```

### List Users
```bash
GET /api/users?page=1&limit=10&search=john
```

### Simulate Errors
```bash
GET /api/simulate-error/validation   # 400 error
GET /api/simulate-error/auth        # 401 error  
GET /api/simulate-error/notfound    # 404 error
GET /api/simulate-error/server      # 500 error
```

## Sample Log Output

```json
{
  "timestamp": "2024-01-15 14:30:25.123",
  "level": "INFO",
  "service": "nodejs-test-app",
  "message": "User created successfully",
  "requestId": "abc123def456",
  "userId": 1234,
  "name": "John Doe",
  "email": "john@example.com",
  "processingTime": "15ms",
  "pid": 12345
}
```

## Testing Commands

```bash
# Health check
curl http://localhost:3000/api/health

# Create user (success)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","age":30}'

# Create user (validation error)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"","email":"invalid-email"}'

# List users
curl "http://localhost:3000/api/users?page=1&limit=5"

# Simulate errors
curl http://localhost:3000/api/simulate-error/server
```

## CloudWatch Agent Configuration

After setting up this application, configure CloudWatch Agent to monitor the log files:

```json
{
  "logs": {
    "logs_collected": {
      "files": {
        "collect_list": [
          {
            "file_path": "/path/to/your/app/logs/combined.log",
            "log_group_name": "nodejs-app-logs",
            "log_stream_name": "{instance_id}",
            "timestamp_format": "%Y-%m-%d %H:%M:%S.%f"
          }
        ]
      }
    }
  }
}
```

## Log Levels

- **INFO**: Normal operations, successful requests
- **WARN**: Non-critical issues, validation failures
- **ERROR**: Application errors, exceptions, failed requests

## Features for CloudWatch Agent

- ✅ Structured JSON logs
- ✅ Consistent timestamp format
- ✅ Request tracing with unique IDs
- ✅ Automatic log rotation
- ✅ Multiple log files for different purposes
- ✅ Process information (PID, memory usage)
- ✅ Performance metrics (request duration)

This setup provides comprehensive logging that CloudWatch Agent can easily parse and send to CloudWatch Logs for monitoring and analysis.