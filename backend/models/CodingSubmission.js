const mongoose = require("mongoose");

const codingSubmissionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        question: {
            type: String,
            required: true
        },

        code: {
            type: String,
            required: true
        },

        passed: {
            type: Boolean,
            required: true
        },

        score: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "CodingSubmission",
    codingSubmissionSchema
);