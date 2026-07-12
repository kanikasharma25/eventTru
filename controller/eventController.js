const { validationResult } = require("express-validator");
const Event = require("../models/eventModel")


const addEvent = async (req, res) => {
    try {
        const errors = validationResult(req);
        var error = errors.array()

        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: error[0].msg,
            });
        }

        const { title, description, fee, date, time, address, image } = req.body

        const event = await Event.findOne({ title: title.toLowerCase(), date: date, deleted_at: false })
        if (event) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: "Event already exists",
            });
        }

        const newEvent = new Event({
            user_id: req.user._id,
            title,
            description: description.toLowerCase(),
            fee: fee.toLowerCase(),
            date: date.toLowerCase(),
            time,
            image,
            address
        })

        await newEvent.save()
        return res.status(200).json({
            status: 200,
            success: true,
            msg: "Event added successfully",
            data: newEvent
        });

    } catch (error) {
        return res.status(500).json({
            status: 500,
            success: false,
            error: error.message,
            msg: '',
            data: {}
        })
    }
};
const editEvent = async (req, res) => {
    try {
        const errors = validationResult(req);
        var error = errors.array()

        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: error[0].msg,
            });
        }

        const { title, description, fee, date, time, address, image } = req.body
        const { id } = req.params

        const event = await Event.findOne({ _id: id, deleted_at: false, user_id: req.user._id })
        if (!event) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: "No event found",
            });
        }

        await Event.updateOne({ _id: id }, { $set: { title, description, fee, date, time, address, image } })
        return res.status(200).json({
            status: 200,
            success: true,
            msg: "Event updated successfully",
            data: {}
        });

    } catch (error) {
        return res.status(500).json({
            status: 500,
            success: false,
            error: error.message,
            msg: '',
            data: {}
        })
    }
};
const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params

        const event = await Event.findOne({ _id: id, user_id: req.user._id })
        if (!event) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: "No event found",
            });
        }

        await Event.updateOne({ _id: id }, { $set: { deleted_at: true } })

        return res.status(200).json({
            status: 200,
            success: true,
            msg: "Event deleted successfully",
            data: {}
        });

    } catch (error) {
        return res.status(500).json({
            status: 500,
            success: false,
            error: error.message,
            msg: '',
            data: {}
        })
    }
};


const eventDetail = async (req, res) => {
    try {
        const { id } = req.params

        const event = await Event.findOne({ _id: id, deleted_at: false }).populate({
            path: "user_id",
            select: "name email contact"
        })
        if (!event) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: "No event found",
            });
        }

        return res.status(200).json({
            status: 200,
            success: true,
            msg: "Event details",
            data: event
        });

    } catch (error) {
        return res.status(500).json({
            status: 500,
            success: false,
            error: error.message,
            msg: '',
            data: {}
        })
    }
};

module.exports = { addEvent, editEvent, deleteEvent, eventDetail }