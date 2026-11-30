const express = require("express");
const CodingSubmission = require("../models/CodingSubmission");
const verifyUser = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/submit", verifyUser, async (req, res) => {
    try {
        const { question, code } = req.body;

        if (!question || !code) {
            return res.status(400).json({
                message: "Question and code are required"
            });
        }

        const codeLength = code.trim().length;

        let passed = false;

        if (codeLength >= 10) {
            passed = true;
        }

        const score = passed ? 100 : 0;

        const submission = await CodingSubmission.create({
            userId: req.user.userId,
            question,
            code,
            passed,
            score
        });

        return res.status(200).json({
            message: passed
                ? "Submission saved successfully"
                : "Submission saved, but test cases failed",
            result: submission
        });

    } catch (error) {
        console.error("Coding submission error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;