const mongoose = require("mongoose");

const eventRequestSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    event_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event"
    },
    status: {
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending"
    }
}, { timestamps: true });

module.exports = mongoose.model("EventRequest", eventRequestSchema);


