
const express = require("express");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const verifyUser = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/save", verifyUser, async (req, res) => {
    try {
        const { fileName, score, suggestions } = req.body;

        if (
            !fileName ||
            typeof score !== "number" ||
            !Array.isArray(suggestions)
        ) {
            return res.status(400).json({
                message: "Valid resume details are required"
            });
        }

        const resumeAnalysis = await ResumeAnalysis.create({
            userId: req.user.userId,
            fileName,
            score,
            suggestions
        });

        return res.status(200).json({
            message: "Resume analysis saved successfully",
            result: resumeAnalysis
        });

    } catch (error) {
        console.error("Resume analysis error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;
