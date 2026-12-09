const nodemailer = require("nodemailer");
const jwt = require('jsonwebtoken');
const User = require('../models/userModel')
const otpGenerator = require('otp-generator')
const bcrypt = require('bcrypt');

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


    const hash = bcrypt.hashSync(password, 10);

    

    let otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false,lowerCaseAlphabets: false });
    console.log(otp)
    // ==================
    let user = new User({
        fullname:fullname,
        email:email,
        password:hash,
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

        return res.status(200).json({
            success: true,
            message: "Please check your email"
        })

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

    let accessToken = jwt.sign({
        email: data.email,
        fullname: data.fullname,
        verify: data.verify,
        role: data.role,
    },"qopwirlkfmhv",{
        expiresIn: "10d"
    })

    if(data){
        let compare = bcrypt.compareSync(password, data.password);
        if(compare){
            res.status(200).json({
                success: true,
                message: "Logged in",
                accessToken: accessToken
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

let forgotPasswordController = async (req,res) => {
    let {email} = req.params

    let existingUser = await User.findOne({email: email})

    if(!existingUser){
        return res.status(400).json({
            success: false,
            message: "User not found"
        })

    }

    let token = jwt.sign({
        email: email
    },"asdqwe",{
        expiresIn: "1d"
    })

    try {
        const info = await transporter.sendMail({
            from: '"Example Team"', // sender address
            to: email, // list of recipients
            subject: "Hello", // subject line
            html: `<a href='http://localhost:3000/verify-email/${token}'>Hello Token</a>`, // HTML body
        });

    console.log("Message sent: %s", info.messageId);
    // Preview URL is only available when using an Ethereal test account
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));

        return res.status(200).json({
            success: true,
            message: "Please check your email"
        })

    } catch (err) {
    console.error("Error while sending mail:", err);
    }


}

// ad

let resetPasswordController = async (req,res) => {
    let {token} = req.params
    let {newPassword, confirmPassword}  = req.body

    if(newPassword != confirmPassword){
        return res.status(400).json({
            success: false,
            message: "Password not matched"
        })
    }

    let tokenData =  jwt.verify(token,"asdqwe")

    let existingUser = await User.findOne({email: tokenData.email})

    const hash = bcrypt.hashSync(newPassword, 10);

    existingUser.password = hash

    existingUser.save()

    res.status(200).json({
        success: true,
        message: "Password updated"
    })



}

let resendOtp = async (req,res) => {

    let {email} = req.body

    let existingUser = await User.findOne({email:email})

    let otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false,lowerCaseAlphabets: false });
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
        existingUser.otp = otp
        existingUser.save()
        return res.status(200).json({
            success: true,
            message: "Please check your email"
        })

    } catch (err) {
    console.error("Error while sending mail:", err);
    }
}




module.exports = {registrationController,otpVerifyController,loginController,forgotPasswordController,resetPasswordController,resendOtp}