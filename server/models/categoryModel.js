const mongoose = require('mongoose')
const {Schema} = mongoose

const categorySchema = new Schema({
   catname: {
        type: String,
        required: true,
        unique: true
   },
   color: {
        type: String,
        default: "rgb(79, 70, 229)"
   },

   description: {
        type: String
   },

   owner:{
 
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true

   }
})

module.exports = mongoose.model("Category",categorySchema)