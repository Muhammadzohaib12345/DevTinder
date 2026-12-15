const express = require('express')
const userRouter = express.Router()
const {userAuth} = require("../middlewares/auth")
const ConnectionRequest = require('../models/connectionRequest')
const userData = ["firstName", "lastName", "photoUrl", "age", "gender", "skills"]

userRouter.get("/user/requests/received", userAuth, async(req, res)=>{
    try{
const loggedInUser = req.user
const connectionRequests = await ConnectionRequest.find({
    toUserId: loggedInUser._id,
    status: "interested"
}).populate("fromUserId", userData)
res.json({
    message: "fetched data successfully",
    data: connectionRequests
})

    }catch(err){
res.status(400).send("Error: " + err.message)
    }
})

userRouter.get("/user/connections", userAuth, async(req, res)=>{
try{
    const loggedInUser = req.user
    const connectionRequests = await ConnectionRequest.find({
        $or: [{
            toUserId: loggedInUser._id, status: "accepted"
        },{
            fromUserId: loggedInUser._id, status: "accepted"
        }]
    }).populate("fromUserId", userData)
    const data = connectionRequests.map((row)=>row.fromUserId)
    res.json({
        data
    })
}catch(error){
    res.status(400).send("Error: " + err.message)
}
})

module.exports = userRouter