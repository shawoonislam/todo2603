const nodemailer = require("nodemailer");
const jwt = require('jsonwebtoken');
const User = require('../models/userModel')
const otpGenerator = require('otp-generator')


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

    // if(!fullname || !email || !password || !confirmPassword || !terms){
    //     return res.status(400).json({
    //         success: false,
    //         message: "Please fill the all fields"
    //     })
    // }

    // if(!pattern.test(email)){
    //     return res.status(400).json({
    //         success: false,
    //         message: "Please enter a valid email"
    //     })
    // }

    // let existingUser = await User.findOne({email:email})

    // if(existingUser){
    //     return res.status(400).json({
    //         success: false,
    //         message: "User already exists"
    //     })
    // }

    // if(password !== confirmPassword){
    //     return res.status(400).json({
    //         success: false,
    //         message: "Password not match"
    //     })
    // }

    let otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false,lowerCaseAlphabets: false });
    console.log(otp)
    // ==================
    let user = new User({
        fullname:fullname,
        email:email,
        password:password,
        terms: terms,
        otp: otp
    })

    user.save()
  

    try {
        const info = await transporter.sendMail({
            from: '"Example Team"', // sender address
            to: email, // list of recipients
            subject: "Hello", // subject line
            html: `<b>${otp}</b>`, // HTML body
        });

  console.log("Message sent: %s", info.messageId);
  // Preview URL is only available when using an Ethereal test account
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
    let {otp} = req.body

    let data = await User.findOne({otp:otp})

    if(data){
        await User.findOneAndUpdate({otp: otp}, {verify: true, otp: ""})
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
        if(data.password == password){
            res.status(200).json({
                success: true,
                message: "Logged in",
                data: data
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