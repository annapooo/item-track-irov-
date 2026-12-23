
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            required: true,
            enum: [
                "thruster",
                "camera",
                "sensor",
                "battery",
                "cable",
                "laptop",
                "other"
            ]
        },

        status: {
            type: String,
            required: true,
            enum: [
                "available",
                "ordered",
                "broken",
                "in_use"
            ]
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Item", itemSchema);
