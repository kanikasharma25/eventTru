const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    name: {type:String, default: ''},
    email: {type:String, default: ''},
    password: {type:String, default: ''},
    contact: {type:String, default: ''},
    gender: {type:String, default: ''},
    about: {type:String, default: ''},
    deleted_at: {type:Boolean, default: false},
    image: {type: String, default: ''}
},{timestamps:true})

module.exports = new mongoose.model("user", userSchema)