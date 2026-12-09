const mongoose = require('mongoose')
const {Schema} = mongoose

const todoSchema = new Schema({
   task: {
    type: String,
    required: true
   },

   description: {
    type: String
   },

   priority: {
        type: String,
        enum: ["urgent","high","medium","low"],
        default: "low"
   },

   date: {
        type: Date
   },

   checkList: {
        type: [
            {
                subTask: String,
                checked: {
                    type: Boolean,
                    default: false
                }
            }
        ],
   },

   category: {
        type: Schema.Types.ObjectId,
        ref: "Category",
        required: true
   },

   owner:{
 
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true

   },

   image: String


})

module.exports = mongoose.model("Todo",todoSchema)