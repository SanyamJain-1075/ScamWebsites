#!/bin/bash

# Scam Detector API Deployment Script
echo "🚀 Deploying Scam Detector API..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "📋 Please copy env.example to .env and configure:"
    echo "   cp env.example .env"
    echo "   # Edit .env with your MongoDB Atlas connection string"
    exit 1
fi

# Check if MongoDB URI is set
if ! grep -q "MONGODB_URI=" .env; then
    echo "❌ MONGODB_URI not found in .env file!"
    echo "📋 Please add your MongoDB Atlas connection string to .env"
    exit 1
fi

echo "✅ Environment configuration found"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Test MongoDB connection
echo "🔗 Testing MongoDB connection..."
node -e "
require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI, {useNewUrlParser: true, useUnifiedTopology: true})
  .then(() => {
    console.log('✅ MongoDB connection successful');
    process.exit(0);
  })
  .catch(err => {
    console.log('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
"

if [ $? -eq 0 ]; then
    echo "✅ MongoDB connection test passed"
else
    echo "❌ MongoDB connection test failed"
    echo "📋 Please check your MONGODB_URI in .env file"
    exit 1
fi

# Start server locally for testing
echo "🧪 Testing server locally..."
npm start &
SERVER_PID=$!

# Wait for server to start
sleep 5

# Test health endpoint
echo "🔍 Testing health endpoint..."
curl -s http://localhost:3000/api/health > /dev/null

if [ $? -eq 0 ]; then
    echo "✅ Server test passed"
else
    echo "❌ Server test failed"
    kill $SERVER_PID
    exit 1
fi

# Stop test server
kill $SERVER_PID

echo "🎉 All tests passed! Ready for deployment."
echo ""
echo "📋 Next steps:"
echo "1. Choose your deployment platform:"
echo "   - Railway: railway up"
echo "   - Heroku: git push heroku main"
echo "   - Vercel: vercel --prod"
echo "   - DigitalOcean: Connect GitHub repo"
echo ""
echo "2. Set environment variables on your platform"
echo "3. Update API URL in extension background.js"
echo "4. Test the deployed API"
echo ""
echo "🔗 Your API will be available at:"
echo "   - Health: https://your-domain.com/api/health"
echo "   - Reports: https://your-domain.com/api/reports"
echo "   - Stats: https://your-domain.com/api/stats"
