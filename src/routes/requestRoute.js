const express = require('express')
const requestRouter = express.Router()
const {userAuth} = require("../middlewares/auth")

requestRouter.post("/sendConnectionRequest", userAuth, async(req, res)=>{
    const user = req.user
//    sending connection request 
console.log("connection request sent")
res.send(user.firstName + " is just sent a connection request")
})

module.exports = requestRouter