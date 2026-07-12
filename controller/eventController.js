const { validationResult } = require("express-validator");
const Event = require("../models/eventModel")
const EventRequest = require("../models/eventRequestModel")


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

const home = async (req, res) => {
    try {
        let { page = 1, limit = 10, search = '' } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        const query = {
            deleted_at: false,
            user_id: { $ne: req.user._id }
        };

        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        const events = await Event.find(query)
            .populate({ path: "user_id", select: "name email contact" })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Event.countDocuments(query);

        return res.status(200).json({
            status: 200,
            success: true,
            msg: "Events fetched successfully",
            data: {
                events,
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 500,
            success: false,
            error: error.message,
            msg: '',
            data: {}
        });
    }
}

const joinRequest = async (req, res) => {
    try {
        const { event_id } = req.body;
        const user_id = req.user._id;

        const event = await Event.findOne({ _id: event_id, deleted_at: false });
        if (!event) {
            return res.status(400).json({ status: 400, success: false, msg: "Event not found" });
        }

        if (event.user_id.toString() === user_id.toString()) {
            return res.status(400).json({ status: 400, success: false, msg: "Owner cannot join their own event" });
        }

        const existingRequest = await EventRequest.findOne({ event_id, user_id });
        if (existingRequest) {
            return res.status(400).json({ status: 400, success: false, msg: "Request already sent" });
        }

        const newRequest = new EventRequest({ event_id, user_id });
        await newRequest.save();

        return res.status(200).json({ status: 200, success: true, msg: "Request sent successfully", data: newRequest });
    } catch (error) {
        return res.status(500).json({ status: 500, success: false, msg: '', data: {}, error: error.message });
    }
}

const handleRequest = async (req, res) => {
    try {
        const { request_id, status } = req.body;

        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({ status: 400, success: false, msg: "Invalid status" });
        }

        const request = await EventRequest.findById(request_id).populate('event_id');
        if (!request) {
            return res.status(400).json({ status: 400, success: false, msg: "Request not found" });
        }

        if (request.event_id.user_id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ status: 403, success: false, msg: "Not authorized to handle this request" });
        }

        request.status = status;
        await request.save();

        return res.status(200).json({ status: 200, success: true, msg: `Request ${status} successfully`, data: {} });
    } catch (error) {
        return res.status(500).json({ status: 500, success: false, msg: '', data: {}, error: error.message });
    }
}

const eventRequests = async (req, res) => {
    try {
        const { event_id } = req.params;
        let { page = 1, limit = 10 } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        const event = await Event.findById(event_id);
        if (!event) {
            return res.status(400).json({ status: 400, success: false, msg: "Event not found" });
        }

        if (event.user_id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ status: 403, success: false, msg: "Not authorized to view these requests" });
        }

        const requests = await EventRequest.find({ event_id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate({ path: "user_id", select: "name email contact image" });

        const total = await EventRequest.countDocuments({ event_id });

        return res.status(200).json({
            status: 200,
            success: true,
            msg: "Requests fetched successfully",
            data: {
                requests,
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        return res.status(500).json({ status: 500, success: false, msg: '', data: {}, error: error.message });
    }
}

const myEvents = async (req, res) => {
    try {
        let { page = 1, limit = 10, search = '' } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        const query = {
            deleted_at: false,
            user_id: req.user._id
        };

        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        const events = await Event.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
        const total = await Event.countDocuments(query);

        const eventsWithCounts = await Promise.all(events.map(async (event) => {
            const requests = await EventRequest.find({ event_id: event._id });
            const requestCount = requests.length;
            const acceptedCount = requests.filter(req => req.status === 'accepted').length;
            const rejectedCount = requests.filter(req => req.status === 'rejected').length;
            const pendingCount = requests.filter(req => req.status === 'pending').length;

            return {
                ...event,
                requestCount,
                acceptedCount,
                rejectedCount,
                pendingCount
            };
        }));

        return res.status(200).json({
            status: 200,
            success: true,
            msg: "My events fetched successfully",
            data: {
                events: eventsWithCounts,
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        return res.status(500).json({ status: 500, success: false, msg: '', data: {}, error: error.message });
    }
}

module.exports = { addEvent, editEvent, deleteEvent, eventDetail, home, joinRequest, handleRequest, eventRequests, myEvents }