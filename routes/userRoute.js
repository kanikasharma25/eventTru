const express = require("express")
const Router = express.Router()
const multer = require('multer')
const path = require("path")
const userController = require('../controller/userController')
var { registerValidation, loginValidation } = require('../validations/userValidation')
const { tokenChecker } = require("../server/helper")


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../server/public/images'))
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        const ext = path.extname(file.originalname)
        var fileName = file.fieldname + '-' + uniqueSuffix + ext
        cb(null, fileName)
        req.body.image = fileName
    }
})

const upload = multer({ storage: storage })
Router.post('/signUp', upload.single('image'), registerValidation, userController.addUser)
Router.post('/signIn', loginValidation, userController.login)

Router.use(tokenChecker)
Router.post('/updateProfile', upload.single('image'), userController.updateProfile)
Router.post('/updatePassword', userController.updatePassword)

module.exports = Router