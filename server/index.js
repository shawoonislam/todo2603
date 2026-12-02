require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')

const cors = require('cors')
const { registrationController, otpVerifyController, loginController, forgotPasswordController, resetPasswordController, resendOtp } = require('./controllers/authController')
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
app.post('/forgot/password/:email',forgotPasswordController)
app.post('/reset/password/:token',resetPasswordController)
app.post('/resend/otp',resendOtp)


app.listen(port,()=>{
    console.log("Server is running")
})