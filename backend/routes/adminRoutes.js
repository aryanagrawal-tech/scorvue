
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const { randomInt } = require("crypto");

const User = require("../models/User");
const InterviewResult = require("../models/InterviewResult");
const CodingSubmission = require("../models/CodingSubmission");
const ResumeAnalysis = require("../models/ResumeAnalysis");

const router = express.Router();

const adminOtpStorage = {};

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required"
            });
        }

        if (
            username !== process.env.ADMIN_USERNAME ||
            !process.env.ADMIN_PASSWORD_HASH ||
            !process.env.ADMIN_EMAIL ||
            !process.env.JWT_SECRET
        ) {
            return res.status(401).json({
                message: "Invalid admin credentials or configuration"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid admin credentials"
            });
        }

        const otp = randomInt(100000, 1000000).toString();

        adminOtpStorage[username] = {
            otp,
            expiresAt: Date.now() + 5 * 60 * 1000
        };

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_EMAIL,
            subject: "SCORVUE Admin Login OTP",
            text: `Your SCORVUE Admin login OTP is ${otp}. It is valid for 5 minutes.`
        });

        return res.status(200).json({
            message: "Admin OTP sent successfully"
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            message: "Unable to process admin login"
        });
    }
});

// VERIFY ADMIN OTP
router.post("/verify-otp", async (req, res) => {
    try {
        const { username, otp } = req.body;

        const storedData = adminOtpStorage[username];

        if (!storedData) {
            return res.status(400).json({
                message: "OTP expired or not found"
            });
        }

        if (Date.now() > storedData.expiresAt) {
            delete adminOtpStorage[username];

            return res.status(400).json({
                message: "OTP expired"
            });
        }

        if (storedData.otp !== String(otp)) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        delete adminOtpStorage[username];

        const token = jwt.sign(
            {
                username,
                role: "admin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        return res.status(200).json({
            message: "Admin login successful",
            token,
            username
        });

    } catch (error) {
        console.error("Admin OTP error:", error);

        return res.status(500).json({
            message: "Unable to verify admin OTP"
        });
    }
});

// ADMIN AUTHENTICATION MIDDLEWARE
const verifyAdmin = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Admin authentication required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                message: "Admin access denied"
            });
        }

        req.admin = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired admin session"
        });
    }
};

// GET REGISTERED USERS
router.get("/users", verifyAdmin, async (req, res) => {
    try {
        const users = await User.find()
            .select("username email isEmailVerified createdAt")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            totalUsers: users.length,
            users
        });

    } catch (error) {
        console.error("Admin users error:", error);

        return res.status(500).json({
            message: "Unable to fetch users"
        });
    }
});

// GET ALL USERS' PRACTICE ACTIVITY
router.get("/activity", verifyAdmin, async (req, res) => {
    try {
        const interviews = await InterviewResult.find()
            .populate("userId", "username email")
            .sort({ createdAt: -1 })
            .lean();

        const codingSubmissions = await CodingSubmission.find()
            .populate("userId", "username email")
            .sort({ createdAt: -1 })
            .lean();

        const resumeAnalyses = await ResumeAnalysis.find()
            .populate("userId", "username email")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            message: "User practice activity fetched successfully",

            totalInterviews: interviews.length,
            totalCodingSubmissions: codingSubmissions.length,
            totalResumeAnalyses: resumeAnalyses.length,

            interviews,
            codingSubmissions,
            resumeAnalyses
        });

    } catch (error) {
        console.error("Admin activity error:", error);

        return res.status(500).json({
            message: "Unable to fetch user practice activity"
        });
    }
});

module.exports = router;
