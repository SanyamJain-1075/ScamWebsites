@echo off
echo 🚀 Deploying Scam Detector API...

REM Check if .env file exists
if not exist .env (
    echo ❌ .env file not found!
    echo 📋 Please copy env.example to .env and configure:
    echo    copy env.example .env
    echo    # Edit .env with your MongoDB Atlas connection string
    pause
    exit /b 1
)

echo ✅ Environment configuration found

REM Install dependencies
echo 📦 Installing dependencies...
npm install

REM Test MongoDB connection
echo 🔗 Testing MongoDB connection...
node -e "require('dotenv').config(); const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI, {useNewUrlParser: true, useUnifiedTopology: true}).then(() => {console.log('✅ MongoDB connection successful'); process.exit(0);}).catch(err => {console.log('❌ MongoDB connection failed:', err.message); process.exit(1);});"

if %errorlevel% equ 0 (
    echo ✅ MongoDB connection test passed
) else (
    echo ❌ MongoDB connection test failed
    echo 📋 Please check your MONGODB_URI in .env file
    pause
    exit /b 1
)

REM Start server locally for testing
echo 🧪 Testing server locally...
start /b npm start

REM Wait for server to start
timeout /t 5 /nobreak > nul

REM Test health endpoint
echo 🔍 Testing health endpoint...
curl -s http://localhost:3000/api/health > nul

if %errorlevel% equ 0 (
    echo ✅ Server test passed
) else (
    echo ❌ Server test failed
    taskkill /f /im node.exe > nul 2>&1
    pause
    exit /b 1
)

REM Stop test server
taskkill /f /im node.exe > nul 2>&1

echo 🎉 All tests passed! Ready for deployment.
echo.
echo 📋 Next steps:
echo 1. Choose your deployment platform:
echo    - Railway: railway up
echo    - Heroku: git push heroku main
echo    - Vercel: vercel --prod
echo    - DigitalOcean: Connect GitHub repo
echo.
echo 2. Set environment variables on your platform
echo 3. Update API URL in extension background.js
echo 4. Test the deployed API
echo.
echo 🔗 Your API will be available at:
echo    - Health: https://your-domain.com/api/health
echo    - Reports: https://your-domain.com/api/reports
echo    - Stats: https://your-domain.com/api/stats
echo.
pause
