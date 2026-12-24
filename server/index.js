const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);
require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')

const cors = require('cors')
const { registrationController, otpVerifyController, loginController, forgotPasswordController, resetPasswordController, resendOtp } = require('./controllers/authController')
const { createTodoController, getAllTodo, deleteTodo, updateTodo, allLowTodo, searchController, bulkuploadController } = require('./controllers/todoController')
const adminMiddleware = require('./middleware/adminMiddleWare')
const createCategoryController = require('./controllers/categoryController')
const app = express()

const multer = require("multer")

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads');
  },
  filename: function (req, file, cb) {
      cb(null, Date.now()+ "-" + file.originalname);

  },
});

const upload = multer({ storage: storage });

app.use(express.json())
app.use(cors())
app.use('/uploads', express.static('uploads'));

mongoose.connect(process.env.MONGODB_URL).then(()=>{
    console.log("Database Connected")
})

let port = process.env.PORT || 5000

let pattern = /^[\w.!#$%&'*+/=?^_{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;


app.post('/registration',registrationController)
app.post('/login', loginController)
app.post('/otp/verify',otpVerifyController)
app.post('/forgot/password/:email',forgotPasswordController)
app.post('/reset/password/:token',resetPasswordController)
app.post('/resend/otp',resendOtp)

// todo create
app.post("/create/todo", adminMiddleware,upload.single("photo") ,createTodoController)
app.post("/create/category", adminMiddleware ,createCategoryController)
app.get("/alltodo",getAllTodo)
app.delete("/delete/:id",deleteTodo)
app.post("/update/:id",upload.single("photo"),updateTodo)
app.get("/alllowtodo",allLowTodo)
app.post("/search",searchController)
app.post("/bulk/upload",upload.single("file"),bulkuploadController)





app.listen(port,()=>{
    console.log("Server is running")
})