# 🚀 Production Deployment Guide

## 📋 **Quick Start (Choose One Platform)**

### **Option 1: Railway (Recommended - Easiest)**

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login and Deploy:**
   ```bash
   cd backend
   railway login
   railway init
   railway up
   ```

3. **Set Environment Variables:**
   ```bash
   railway variables set MONGODB_URI="your_mongodb_atlas_connection_string"
   railway variables set NODE_ENV="production"
   ```

4. **Get Your API URL:**
   ```bash
   railway domain
   ```

---

### **Option 2: Heroku**

1. **Install Heroku CLI:**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Deploy:**
   ```bash
   cd backend
   heroku create scam-detector-api
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

3. **Set Environment Variables:**
   ```bash
   heroku config:set MONGODB_URI="your_mongodb_atlas_connection_string"
   heroku config:set NODE_ENV="production"
   ```

4. **Get Your API URL:**
   ```bash
   heroku apps:info
   ```

---

### **Option 3: Vercel**

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Create vercel.json:**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "server.js"
       }
     ]
   }
   ```

3. **Deploy:**
   ```bash
   cd backend
   vercel --prod
   ```

4. **Set Environment Variables:**
   - Go to Vercel Dashboard
   - Project Settings → Environment Variables
   - Add `MONGODB_URI` and `NODE_ENV`

---

### **Option 4: DigitalOcean App Platform**

1. **Connect GitHub Repository**
2. **Create App:**
   - Source: GitHub Repository
   - Build Command: `npm install`
   - Run Command: `npm start`
   - Environment: Node.js

3. **Set Environment Variables:**
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `NODE_ENV`: production

---

## 🗄️ **MongoDB Atlas Setup**

### **Step 1: Create Cluster**
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Sign up for free account
3. Create new project: "Scam Detector"
4. Create cluster (M0 Sandbox - Free)
5. Choose region closest to your users

### **Step 2: Database Access**
1. Go to "Database Access"
2. Add New Database User:
   - Username: `scamdetector`
   - Password: Generate secure password
   - Database User Privileges: "Read and write to any database"

### **Step 3: Network Access**
1. Go to "Network Access"
2. Add IP Address:
   - For development: `0.0.0.0/0` (Allow access from anywhere)
   - For production: Add your hosting platform's IP ranges

### **Step 4: Get Connection String**
1. Go to "Clusters"
2. Click "Connect"
3. Choose "Connect your application"
4. Copy connection string:
   ```
   mongodb+srv://scamdetector:<password>@cluster0.xxxxx.mongodb.net/scamdetector?retryWrites=true&w=majority
   ```

### **Step 5: Replace Password**
Replace `<password>` with your actual database user password.

---

## 🔧 **Update Extension**

### **Step 1: Update API URL**
In `background.js`, replace line 14:
```javascript
const MONGODB_API_URL = 'https://your-deployed-api.railway.app/api';
```

### **Step 2: Update Manifest**
In `manifest.json`, replace line 17:
```json
"https://your-deployed-api.railway.app/*"
```

### **Step 3: Test**
1. Reload extension
2. Visit a suspicious site
3. Click "Report Site"
4. Check if it shows report count

---

## 📊 **Monitoring & Maintenance**

### **Health Check**
Visit: `https://your-api-url.com/api/health`

### **View Reports**
Visit: `https://your-api-url.com/api/reports`

### **Get Statistics**
Visit: `https://your-api-url.com/api/stats`

### **Database Monitoring**
- MongoDB Atlas provides free monitoring
- Check connection count, query performance
- Set up alerts for high usage

---

## 💰 **Cost Breakdown**

### **MongoDB Atlas (Free Tier)**
- ✅ 512 MB storage
- ✅ Shared RAM
- ✅ 100 connections
- ✅ Perfect for small to medium apps

### **Hosting Platforms (Free Tiers)**
- **Railway**: $5/month after free credits
- **Heroku**: $7/month after free tier
- **Vercel**: Free for serverless
- **DigitalOcean**: $5/month

### **Total Cost: $0-12/month**

---

## 🛡️ **Security Best Practices**

### **Environment Variables**
- Never commit `.env` files
- Use strong passwords
- Rotate credentials regularly

### **API Security**
- Consider adding API key authentication
- Implement rate limiting
- Monitor for abuse

### **Database Security**
- Use strong database passwords
- Enable MongoDB Atlas security features
- Regular backups

---

## 🚨 **Troubleshooting**

### **Common Issues:**

#### **1. CORS Errors**
```javascript
// Already configured in server.js
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST']
}));
```

#### **2. MongoDB Connection Failed**
- Check connection string
- Verify network access settings
- Ensure database user has correct permissions

#### **3. Extension Can't Connect**
- Check API URL in background.js
- Verify host permissions in manifest.json
- Test API endpoints in browser

#### **4. Deployment Failed**
- Check Node.js version compatibility
- Verify all dependencies in package.json
- Check build logs for errors

---

## 📈 **Scaling**

### **When You Need to Scale:**
- 1000+ daily reports
- High concurrent users
- Database storage > 512MB

### **Scaling Options:**
1. **Upgrade MongoDB Atlas** to paid tier
2. **Add caching** (Redis)
3. **Load balancing** (multiple API instances)
4. **CDN** for static assets

---

## 🎯 **Success Metrics**

Track these metrics:
- **Total reports**: `GET /api/stats`
- **Unique sites reported**: Database count
- **API response time**: Monitor in hosting platform
- **Extension usage**: Chrome Web Store analytics

---

## 📞 **Support**

If you need help:
1. Check deployment logs
2. Test API endpoints manually
3. Verify MongoDB Atlas connection
4. Check extension console for errors

**Your Scam Detector API is now production-ready!** 🚀
