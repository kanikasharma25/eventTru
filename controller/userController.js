const { validationResult } = require("express-validator");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const User = require("../models/userModel")


const addUser = async (req, res) => {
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

        const { name, email, password, gender, contact, image, about } = req.body

        const user = await User.findOne({ email: email.toLowerCase() })
        if (user) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: "User already exists",
            });
        }

        const hashPassword = bcrypt.hashSync(password, 10)

        const newUser = new User({
            name,
            email: email.toLowerCase(),
            password: hashPassword,
            gender,
            contact,
            image,
            about
        })

        const token = jwt.sign({ _id: newUser._id }, process.env.JWTSEC, { expiresIn: "1d" })
        var resp = {
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            gender: newUser.gender,
            contact: newUser.contact,
            token
        }
        await newUser.save()
        return res.status(200).json({
            status: 200,
            success: true,
            msg: "User registered successfully",
            data: resp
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


const login = async (req, res) => {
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

        const { email, password } = req.body

        const user = await User.findOne({ email: email.toLowerCase() })
        if (!user) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: "Wrong credentials",
            });
        }

        let is_valid_pass = bcrypt.compareSync(password, user.password)
        if (!is_valid_pass) {
            return res.status(400).json({
                status: 400,
                success: false,
                msg: "Wrong credentials"
            });
        }

        const token = jwt.sign({ _id: user._id }, process.env.JWTSEC, { expiresIn: "1d" })
        var resp = {
            _id: user._id,
            name: user.name,
            email: user.email,
            gender: user.gender,
            contact: user.contact,
            token
        }
        return res.status(200).json({
            status: 200,
            success: true,
            msg: "User logged in successfully",
            data: resp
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
}

const updateProfile = async (req, res) => {
    try {
        const { name, gender, contact, image, about } = req.body;
        const user_id = req.user._id;

        const updatedUser = await User.findByIdAndUpdate(
            user_id,
            { $set: { name, gender, contact, image, about } },
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(400).json({ status: 400, success: false, msg: "User not found" });
        }

        return res.status(200).json({
            status: 200,
            success: true,
            msg: "Profile updated successfully",
            data: updatedUser
        });
    } catch (error) {
        return res.status(500).json({ status: 500, success: false, msg: '', data: {}, error: error.message });
    }
}

const updatePassword = async (req, res) => {
    try {
        const { old_password, new_password } = req.body;
        const user_id = req.user._id;

        const user = await User.findById(user_id);
        if (!user) {
            return res.status(400).json({ status: 400, success: false, msg: "User not found" });
        }

        const is_valid_pass = bcrypt.compareSync(old_password, user.password);
        if (!is_valid_pass) {
            return res.status(400).json({ status: 400, success: false, msg: "Incorrect old password" });
        }

        const hashPassword = bcrypt.hashSync(new_password, 10);
        user.password = hashPassword;
        await user.save();

        return res.status(200).json({ status: 200, success: true, msg: "Password updated successfully", data: {} });
    } catch (error) {
        return res.status(500).json({ status: 500, success: false, msg: '', data: {}, error: error.message });
    }
}

module.exports = { addUser, login, updateProfile, updatePassword }