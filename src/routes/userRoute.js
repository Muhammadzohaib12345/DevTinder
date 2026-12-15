const express = require('express')
const userRouter = express.Router()
const {userAuth} = require("../middlewares/auth")
const ConnectionRequest = require('../models/connectionRequest')
const userData = ["firstName", "lastName", "photoUrl", "age", "gender", "skills"]
const User = require("../models/user")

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
    }).populate("fromUserId", userData).populate("toUserId", userData)

    const data = connectionRequests.map((row)=>{
        if(row.fromUserId._id.toString() === loggedInUser._id.toString()){
        return  row.toUserId
        }
        return row.fromUserId
    })
    res.json({
        data
    })
}catch(error){
    res.status(400).send("Error: " + err.message)
}
})

userRouter.get("/user/feed", userAuth, async(req, res)=>{
    try{
const loggedInUser = req.user

const page = parseInt(req.query.page) || 1
let limit = parseInt  (req.query.limit) || 10
limit = limit > 50 ? 50 : limit
const skip = (page - 1) * limit

const connectionRequests = await ConnectionRequest.find({
    $or: [
        {fromUserId: loggedInUser._id},
        {toUserId: loggedInUser._id}
    ]
})
.select("fromUserId toUserId")

const hideUsers = new Set()
connectionRequests.forEach(req =>{
    hideUsers.add(req.fromUserId.toString())
    hideUsers.add(req.toUserId.toString())
})

const user = await User.find({
    $and: 
    [
        {_id: {$nin: Array.from(hideUsers)}},
        {_id: {$ne: loggedInUser}}
    ]
}).select(userData).skip(skip).limit(limit)

res.status(200).json({
    data: user
})
    }
    catch(err){
res.status(400).send("Error: " + err.message)
    }
})

module.exports = userRouter