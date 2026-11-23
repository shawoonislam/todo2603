require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')

const cors = require('cors')
const { registrationController, otpVerifyController, loginController } = require('./controllers/authController')
const app = express()

app.use(express.json())
app.use(cors())

mongoose.connect(process.env.MONGODB_URL).then(()=>{
    console.log("Database Connected")
})



let port = process.env.PORT || 5000

let pattern = /^[\w.!#$%&'*+/=?^_{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;


app.post('/registration',registrationController)
app.post('/otp/verify',otpVerifyController)
app.post('/login', loginController)

app.listen(port,()=>{
    console.log("Server is running")
})