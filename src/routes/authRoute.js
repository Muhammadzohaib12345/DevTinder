const express = require('express')
const authRouter = express.Router()
const {signupDataValidation} = require("../utils/validators")
const bcrypt = require("bcrypt")
const User = require("../models/user")
const { userAuth } = require('../middlewares/auth')


authRouter.post("/signup", async(req, res)=>{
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

authRouter.post("/login", async(req, res)=>{
    try{
const { email, password } = req.body
if(!email || !password){
    return res.status(400).send("Email and password are required")
}
const user = await User.findOne({email})
if(!user){
    throw new Error("Invalid email or password")
}  

// Validating the password
const isPasswordValid = await user.validatePassword(password)

if(isPasswordValid){
    // Create a JWT
const token = await user.getJWT()
    
// Add the token to cookie and send the response back to the user.
    res.cookie("token", token, {maxAge: 5 * 60 * 1000})
    res.send("login Successfull")
}else{
    throw new Error("Invalid email or password")
}
     }catch(err){
    res.status(400).send("Error:" + err.message)
    }})

authRouter.post("/logout", userAuth, async(req, res)=>{
    const loggedInUser = req.user
    res.cookie("token", null,{
expires: new Date(Date.now())
    })
    res.send(`${loggedInUser.firstName}, is logout`)
})
module.exports = authRouter