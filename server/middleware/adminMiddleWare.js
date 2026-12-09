const jwt = require('jsonwebtoken');

let adminMiddleware = async (req,res, next)=>{
    let token = req.headers.authorization

    if(!token){
        return res.status(400).json({
            success: false,
            message: "Invalid Token"
        })
    }

    let decoded = jwt.verify(token,"qopwirlkfmhv")

    if(decoded.role != "admin"){
        return res.status(400).json({
            success: false,
            message: "You are not authorized"
        })
    }else{
        next()
    }

    



}

module.exports = adminMiddleware