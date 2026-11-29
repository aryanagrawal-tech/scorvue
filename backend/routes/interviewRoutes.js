
const express = require("express");
const InterviewResult = require("../models/InterviewResult");
const verifyUser = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/submit", verifyUser, async (req, res) => {
    try {
        const { category, questions, answers } = req.body;

        if (!category || !questions || !answers) {
            return res.status(400).json({
                message: "Category, questions and answers are required"
            });
        }

        if (
            !Array.isArray(questions) ||
            !Array.isArray(answers) ||
            questions.length !== 5 ||
            answers.length !== 5
        ) {
            return res.status(400).json({
                message: "Interview must contain 5 questions and 5 answers"
            });
        }

        const answeredQuestions = answers.filter(
            (answer) =>
                typeof answer === "string" &&
                answer.trim() !== ""
        ).length;

        const score = Math.round(
            (answeredQuestions / 5) * 100
        );

        let feedback = "";

        if (score === 100) {
            feedback = "Excellent! You answered all the interview questions.";
        } else if (score >= 60) {
            feedback = "Good attempt! Try to give more detailed answers.";
        } else {
            feedback = "You need more practice. Try answering all questions clearly.";
        }

        const interviewResult = await InterviewResult.create({
            userId: req.user.userId,
            category,
            questions,
            answers,
            score,
            feedback
        });

        return res.status(200).json({
            message: "Interview result saved successfully",
            result: interviewResult
        });

    } catch (error) {
        console.error("Interview error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;
