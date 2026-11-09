require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const User = require('./models/userModel')
const cors = require('cors')
const app = express()

app.use(express.json())
app.use(cors())

mongoose.connect(process.env.MONGODB_URL).then(()=>{
    console.log("Database Connected")
})



let port = process.env.PORT || 5000

let pattern = /^[\w.!#$%&'*+/=?^_{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;


app.post('/registration',async (req,res)=>{
    let {fullname,email,password,confirmPassword,terms} = req.body

    if(!fullname || !email || !password || !confirmPassword || !terms){
        return res.status(400).json({
            success: false,
            message: "Please fill the all fields"
        })
    }

    if(!pattern.test(email)){
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email"
        })
    }

    let existingUser = await User.findOne({email:email})

    if(existingUser){
        return res.status(400).json({
            success: false,
            message: "User already exists"
        })
    }

    if(password !== confirmPassword){
        return res.status(400).json({
            success: false,
            message: "Password not match"
        })
    }

    let user = new User({
        fullname:fullname,
        email:email,
        password:password,
        terms: terms
    })

    user.save()

    res.status(201).json({
        success: true,
        message: "Registration done"
    })

})

app.listen(port,()=>{
    console.log("Server is running")
})