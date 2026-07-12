const express = require('express')
const app = express()
const morgan = require("morgan")
const path = require("path")


require('dotenv').config()
require('./server/config/db')
var userRoute = require("./routes/userRoute")
var eventRoute = require("./routes/eventRoute")

app.use(morgan("dev"))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, "/server/public")))
app.use('/user', userRoute)
app.use('/event', eventRoute)

const PORT = process.env.PORT
app.listen(PORT, (err) => {
    if (err) {
        console.log("Error in server creation")
    } else {
        console.log(`Server is running at port: ${PORT}`)
    }
})