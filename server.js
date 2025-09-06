const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Load environment variables
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: '*', // Allow all origins for browser extension
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/scamdetector';
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
});

// Schema for reported sites
const reportedSiteSchema = new mongoose.Schema({
    url: { type: String, required: true, unique: true },
    domain: { type: String, required: true },
    reportCount: { type: Number, default: 1 },
    firstReported: { type: Date, default: Date.now },
    lastReported: { type: Date, default: Date.now },
    reasons: [String],
    riskScore: Number,
    reports: [{
        timestamp: { type: Date, default: Date.now },
        reasons: [String],
        riskScore: Number,
        userAgent: String
    }]
});

const ReportedSite = mongoose.model('ReportedSite', reportedSiteSchema);

// API Routes

// 1. Report a suspicious site
app.post('/api/report', async (req, res) => {
    try {
        const { url, domain, reasons, riskScore, userAgent } = req.body;
        
        if (!url || !domain) {
            return res.status(400).json({ error: 'URL and domain are required' });
        }

        // Check if site already exists
        let reportedSite = await ReportedSite.findOne({ url: url });
        
        if (reportedSite) {
            // Update existing report
            reportedSite.reportCount += 1;
            reportedSite.lastReported = new Date();
            reportedSite.reports.push({
                timestamp: new Date(),
                reasons: reasons || [],
                riskScore: riskScore || 0,
                userAgent: userAgent || 'Unknown'
            });
            
            // Update reasons (merge unique reasons)
            if (reasons) {
                reasons.forEach(reason => {
                    if (!reportedSite.reasons.includes(reason)) {
                        reportedSite.reasons.push(reason);
                    }
                });
            }
            
            await reportedSite.save();
            
            res.json({
                success: true,
                message: 'Report updated successfully',
                reportCount: reportedSite.reportCount,
                isNewReport: false
            });
        } else {
            // Create new report
            reportedSite = new ReportedSite({
                url: url,
                domain: domain,
                reportCount: 1,
                reasons: reasons || [],
                riskScore: riskScore || 0,
                reports: [{
                    timestamp: new Date(),
                    reasons: reasons || [],
                    riskScore: riskScore || 0,
                    userAgent: userAgent || 'Unknown'
                }]
            });
            
            await reportedSite.save();
            
            res.json({
                success: true,
                message: 'New report created successfully',
                reportCount: 1,
                isNewReport: true
            });
        }
    } catch (error) {
        console.error('Error reporting site:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 2. Check if a site is reported
app.get('/api/check/:url', async (req, res) => {
    try {
        const url = decodeURIComponent(req.params.url);
        
        const reportedSite = await ReportedSite.findOne({ url: url });
        
        if (reportedSite) {
            res.json({
                isReported: true,
                reportCount: reportedSite.reportCount,
                firstReported: reportedSite.firstReported,
                lastReported: reportedSite.lastReported,
                reasons: reportedSite.reasons,
                riskScore: reportedSite.riskScore
            });
        } else {
            // Also check by domain
            const domain = new URL(url).hostname;
            const domainReport = await ReportedSite.findOne({ domain: domain });
            
            if (domainReport) {
                res.json({
                    isReported: true,
                    reportCount: domainReport.reportCount,
                    firstReported: domainReport.firstReported,
                    lastReported: domainReport.lastReported,
                    reasons: domainReport.reasons,
                    riskScore: domainReport.riskScore,
                    matchedBy: 'domain'
                });
            } else {
                res.json({
                    isReported: false,
                    reportCount: 0
                });
            }
        }
    } catch (error) {
        console.error('Error checking site:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 3. Get all reported sites (for admin)
app.get('/api/reports', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        
        const reports = await ReportedSite.find()
            .sort({ lastReported: -1 })
            .skip(skip)
            .limit(limit);
            
        const total = await ReportedSite.countDocuments();
        
        res.json({
            reports: reports,
            pagination: {
                page: page,
                limit: limit,
                total: total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 4. Get statistics
app.get('/api/stats', async (req, res) => {
    try {
        const totalReports = await ReportedSite.countDocuments();
        const totalReportCount = await ReportedSite.aggregate([
            { $group: { _id: null, total: { $sum: '$reportCount' } } }
        ]);
        
        const recentReports = await ReportedSite.find()
            .sort({ lastReported: -1 })
            .limit(10);
        
        res.json({
            totalUniqueSites: totalReports,
            totalReports: totalReportCount[0]?.total || 0,
            recentReports: recentReports
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date(),
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Scam Detector API server running on port ${PORT}`);
    console.log(`MongoDB connected: ${mongoose.connection.readyState === 1 ? 'Yes' : 'No'}`);
});

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
    console.log('MongoDB connected successfully');
});

mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    process.exit(0);
});
