const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        
        registerNumber: {
    type: String,
    required: true
},

        email: {
            type: String,
            required: true,
            lowercase: true
        },

        department: {
            type: String,
            required: true
        },

        event: {
            type: String,
            required: true
        },

        registeredAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Registration",
    registrationSchema
);