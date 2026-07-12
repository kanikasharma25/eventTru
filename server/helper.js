const jwt = require("jsonwebtoken");

const tokenChecker = async (req, res, next) => {
    var token = req.headers.authorization
    if (!token) {
        return res.status(400).json({
            status: 400,
            success: false,
            msg: "Token is required",
        });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWTSEC)
        req.user = decoded
    } catch (error) {
        return res.status(400).json({
            status: 400,
            success: false,
            msg: "Invalid token",
        });
    }
    next()
}

module.exports = { tokenChecker }