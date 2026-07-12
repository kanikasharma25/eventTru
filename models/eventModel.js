const mongoose = require("mongoose")

const eventSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    fee: { type: String, default: '' },
    date: { type: Date, default: '' },
    time: { type: String, default: '' },
    address: { type: String, default: '' },
    deleted_at: { type: Boolean, default: false },
    image: { type: String, default: '' }
}, { timestamps: true })

module.exports = new mongoose.model("event", eventSchema)