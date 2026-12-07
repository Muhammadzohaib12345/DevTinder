require("dotenv").config()
const express = require("express")
const connectDb = require("./config/database")
const cookieParser = require("cookie-parser")


const app = express()
app.use(express.json())
app.use(cookieParser())

const authRouter = require('../src/routes/authRoute')
const profileRouter = require('../src/routes/profileRoute')
const requestRouter = require('../src/routes/requestRoute')
const userRouter = require('./routes/userRoute')

app.use("/", authRouter)
app.use("/", profileRouter)
app.use("/", requestRouter)
app.use("/", userRouter)


connectDb() 
.then(()=>{
    console.log("connection established successfully")
    app.listen(9999, ()=>{
    console.log("server is running")
})
})
.catch(err =>{
    console.error("Can't connect to cluster")
})
