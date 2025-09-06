# Scam Detector API Backend

Backend API server for the Scam Detector browser extension, providing MongoDB integration for crowdsourced reporting.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Set up MongoDB

#### Option A: Local MongoDB
```bash
# Install MongoDB locally
# Then start MongoDB service
mongod
```

#### Option B: MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create free account
3. Create a cluster
4. Get connection string
5. Update MONGODB_URI in .env file

### 3. Configure Environment
```bash
# Copy example environment file
cp env.example .env

# Edit .env file with your MongoDB URI
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/scamdetector
PORT=3000
```

### 4. Start Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📡 API Endpoints

### Report a Site
```
POST /api/report
Content-Type: application/json

{
  "url": "https://suspicious-site.com",
  "domain": "suspicious-site.com",
  "reasons": ["Typosquatting", "Suspicious content"],
  "riskScore": 8,
  "userAgent": "Chrome/91.0"
}
```

### Check if Site is Reported
```
GET /api/check/https%3A//suspicious-site.com
```

### Get All Reports (Admin)
```
GET /api/reports?page=1&limit=50
```

### Get Statistics
```
GET /api/stats
```

### Health Check
```
GET /api/health
```

## 🗄️ Database Schema

### ReportedSite Collection
```javascript
{
  url: String,           // Full URL
  domain: String,        // Domain name
  reportCount: Number,   // Total reports
  firstReported: Date,   // First report timestamp
  lastReported: Date,    // Last report timestamp
  reasons: [String],     // Array of reasons
  riskScore: Number,     // Risk score
  reports: [{            // Individual reports
    timestamp: Date,
    reasons: [String],
    riskScore: Number,
    userAgent: String
  }]
}
```

## 🌐 Deployment Options

### 1. Heroku
```bash
# Install Heroku CLI
# Create Heroku app
heroku create scam-detector-api

# Set environment variables
heroku config:set MONGODB_URI=your_mongodb_uri

# Deploy
git push heroku main
```

### 2. Railway
```bash
# Install Railway CLI
# Login and deploy
railway login
railway init
railway up
```

### 3. Vercel
```bash
# Install Vercel CLI
# Deploy
vercel --prod
```

### 4. DigitalOcean App Platform
- Connect GitHub repository
- Set environment variables
- Deploy automatically

## 🔧 Configuration

### Environment Variables
- `MONGODB_URI`: MongoDB connection string
- `PORT`: Server port (default: 3000)

### CORS
The API is configured to accept requests from any origin. For production, you may want to restrict this to your extension's domain.

## 📊 Features

- ✅ Report suspicious sites
- ✅ Check if site is reported
- ✅ Track report counts
- ✅ Store detailed reasons
- ✅ Pagination for reports
- ✅ Statistics endpoint
- ✅ Health monitoring
- ✅ MongoDB integration
- ✅ CORS enabled
- ✅ Error handling

## 🛡️ Security Considerations

- Input validation
- Rate limiting (can be added)
- Authentication (can be added for admin endpoints)
- HTTPS in production
- MongoDB security best practices

## 📈 Monitoring

The API includes:
- Health check endpoint
- Error logging
- MongoDB connection monitoring
- Request/response logging

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details
