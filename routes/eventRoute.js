const express = require("express")
const Router = express.Router()
const multer = require('multer')
const path = require("path")
const eventController = require('../controller/eventController')
const { addEventValidation, editEventValidation } = require("../validations/eventValidation")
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
Router.get('/detail/:id', eventController.eventDetail)
Router.use(tokenChecker)
Router.get('/home', eventController.home)
Router.post('/add', upload.single('image'), addEventValidation, eventController.addEvent)
Router.post('/edit/:id', upload.single('image'), editEventValidation, eventController.editEvent)
Router.post('/delete/:id', eventController.deleteEvent)
Router.post('/join', eventController.joinRequest)
Router.post('/handleRequest', eventController.handleRequest)
Router.get('/requests/:event_id', eventController.eventRequests)
Router.get('/myEvents', eventController.myEvents)



module.exports = Router