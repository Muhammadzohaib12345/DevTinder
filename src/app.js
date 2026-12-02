const express = require("express")
const connectDb = require("./config/database")
const User = require("./models/user")
const {signupDataValidation} = require("./utils/validators")
const bcrypt = require("bcrypt")
const cookieParser = require("cookie-parser")
const jwt = require("jsonwebtoken")
const {userAuth} = require("./middlewares/auth")


const app = express()
app.use(express.json())
app.use(cookieParser())


// Signup api
app.post("/signup", async(req, res)=>{
try{
        // Validating the Data from incoming request
signupDataValidation(req)
        // Encrypting a password
const {firstName, lastName, email, password} = req.body
const passwordHash =  await bcrypt.hash(password, 10)
        // Creating a new instance of the User model
const user = new User({
    firstName,
    lastName,
    email,
    password: passwordHash
})
    await user.save()
    res.send("user saved successfully")
}catch(err){
    res.status(400).send("Error:" + err.message)
}
})

// login api
app.post("/login", async(req, res)=>{
    try{
const { email, password } = req.body
if(!email || !password){
    return res.status(400).send("Email and password are required")
}
const user = await User.findOne({email})
// console.log(user)
if(!user){
    throw new Error("Invalid email or password")
}   
const isPasswordValid = await bcrypt.compare(password, user.password)
if(isPasswordValid){
    // Create a JWT
const token = await jwt.sign({userId: user._id}, "DevTinder$799", {expiresIn: "10s"})

    // Add the token to cookie and send the response back to the user.
    res.cookie("token", token, {maxAge: 30 * 1000})
    res.send("login Successfull")
}else{
    throw new Error("Invalid email or password")
}
     }catch(err){
    res.status(400).send("Error:" + err.message)
    }})

    // Profile
app.get("/profile", userAuth,  async(req, res)=>{
   try{ 
    const user = req.user
res.send(user)}
catch(err){
    res.status(400).send("Error:" + err.message)
    }
})

// Connection request
app.post("/sendConnectionRequest", userAuth, async(req, res)=>{
    const user = req.user
//    sending connection request 
console.log("connection request sent")
res.send(user.firstName + " is just sent a connection request")
})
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
