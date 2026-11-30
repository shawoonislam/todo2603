const nodemailer = require("nodemailer");
const jwt = require('jsonwebtoken');
const User = require('../models/userModel')
const otpGenerator = require('otp-generator')
const bcrypt = require('bcrypt');

let pattern = /^[\w.!#$%&'*+/=?^_{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false,
  auth: {
    user: "shawon.cit.bd@gmail.com",
    pass: "befejqeclbqibnjm",
  },
});

let registrationController = async (req,res)=>{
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

    const hashPassword = await bcrypt.hash(password, 10);
   

    let otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false,lowerCaseAlphabets: false });

    // ==================
    let user = new User({
        fullname:fullname,
        email:email,
        password:hashPassword,
        terms: terms,
        otp: otp
    })

    user.save()
  
    let token = jwt.sign({
        email: user.email
    },"lskdfj",{
        expiresIn: "1d"
    })

    try {
        const info = await transporter.sendMail({
            from: '"Example Team"', // sender address
            to: email, // list of recipients
            subject: "Hello", // subject line
            html: `<a href='http://localhost:3000/verify-email/${token}'>${otp}</a>`, // HTML body
        });

            console.log("Message sent: %s", info.messageId);
  
            console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        } catch (err) {
            console.error("Error while sending mail:", err);
        }

    res.status(201).json({
        success: true,
        message: "Registration done"
    })

}

let otpVerifyController = async (req,res) => {
    let {otp,token} = req.body

    if(!token){
        return res.status(400).json({
            success: false,
            message: "Invalid Token"
        })
    }

    var decoded = await jwt.verify(token, 'lskdfj');

    console.log(decoded)

    let data = await User.findOne({email: decoded.email})

    if(data.otp == otp){
        await User.findOneAndUpdate({email: decoded.email}, {verify: true, otp: ""})
         res.status(200).json({
            success: true,
            message: "Verified"
        })
    }else{
        res.status(400).json({
            success: false,
            message: "Not Verified"
        })
    }

}

let loginController = async (req,res) => {
    let {email,password} = req.body

    let data = await User.findOne({email: email})

    if(data){

        const matchPassword = await bcrypt.compare(password, data.password);
        console.log(matchPassword)
        if(matchPassword){
            res.status(200).json({
                success: true,
                message: "Logged in",
                data: {
                    email: data.email,
                    fullname: data.fullname,
                    verify: data.verify
                }
            })
        }else{
            res.status(400).json({
                success: false,
                message: "Invalid Creadential"
            })
        }
    }else{
        res.status(400).json({
                success: false,
                message: "Invalid Creadential"
            })
    }

}




module.exports = {registrationController,otpVerifyController,loginController}