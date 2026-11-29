const mongoose = require("mongoose");

const interviewResultSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: String,
            required: true
        },

        questions: {
            type: [String],
            required: true
        },

        answers: {
            type: [String],
            required: true
        },

        score: {
            type: Number,
            required: true
        },

        feedback: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "InterviewResult",
    interviewResultSchema
);