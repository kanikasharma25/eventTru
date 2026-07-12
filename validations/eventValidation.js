const { body, param } = require("express-validator");

const addEventValidation = [
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required")
        .isLength({ min: 3 })
        .withMessage("Title must be at least 3 characters"),

    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required"),

    body("fee")
        .notEmpty()
        .withMessage("Fee is required")
        .isNumeric()
        .withMessage("Fee must be a number"),
    
    body("date")
        .notEmpty()
        .withMessage("Date is required")
        .isDate()
        .withMessage("Date must be a valid date"),

    body("time")
        .notEmpty()
        .withMessage("Time is required"),

    body("address")
        .notEmpty()
        .withMessage("Address is required"),

];

const editEventValidation = [
    param("id")
        .notEmpty()
        .withMessage("Id is required"),

    body("title")
        .optional()
        .trim()
        .isLength({ min: 3 })
        .withMessage("Title must be at least 3 characters"),

    body("description")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Description cannot be empty"),

    body("fee")
        .optional()
        .isNumeric()
        .withMessage("Fee must be a number"),

    body("date")
        .optional()
        .isDate()
        .withMessage("Date must be a valid date"),

    body("time")
        .optional()
        .notEmpty()
        .withMessage("Time cannot be empty"),

    body("address")
        .optional()
        .notEmpty()
        .withMessage("Address cannot be empty"),
];

module.exports = {
    addEventValidation,
    editEventValidation
};