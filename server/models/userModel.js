const mongoose = require('mongoose')
const {Schema} = mongoose

const userSchema = new Schema({
    fullname:{
        type: String
    },
    email:{
        type: String,
        unique: true,
        required: true
    },
    password:{
        type: String,
        required: true
    },
    terms: {
         type: Boolean,
          required: true
    },
    otp: {
        type: String,
        required: true
    },
    verify: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: ["admin", "viewer", "editor"],
        default: "viewer"
    }

})

module.exports = mongoose.model("User",userSchema)