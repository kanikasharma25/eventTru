const mongoose = require('mongoose')

mongoose.connect(process.env.MONGOURL)
.then((res)=>{
    console.log("DB connected")
})
.catch((err)=>{
    console.log("Error in db connection",err)
})