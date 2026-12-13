const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    registerNumber: {
        type: String,
        required: true,
        unique: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    department: {
        type: String,
        required: true
    },

    passwordHash: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Student", studentSchema);