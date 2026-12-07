const express = require('express')
const profileRouter = express.Router()
const {userAuth} = require("../middlewares/auth")
const {validateEditProfileData} = require("../utils/validators")
const bcrypt = require("bcrypt")
const validator = require("validator")

const getProfileData = (user) => {
    const profile = user.toObject()
    delete profile.password
    profile.gender = profile.gender || null
    profile.skills = profile.skills || []
    return profile
}

profileRouter.get("/profile", userAuth,  async(req, res)=>{
   try{ 
    res.json(getProfileData(req.user))
}
catch(err){
    res.status(400).send("Error:" + err.message)
    }
})

profileRouter.patch("/profile/edit", userAuth, async(req, res)=>{
    try {
 if(!validateEditProfileData(req)){
    throw new Error("Invalid Edit Request")
 }
 const loggedInUser = req.user
    Object.keys(req.body).forEach((key)=>(loggedInUser[key]=req.body[key]))
    await loggedInUser.save()
    res.json({
    message: `${loggedInUser.firstName}, your profile was successfully update`,
    data: getProfileData(loggedInUser)
})
    } 
    catch(err){
res.status(400).send("Error: " + err.message)
    }
})

profileRouter.patch("/profile/changePassword", userAuth, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body
        const loggedInUser = req.user
        if (
            !oldPassword || !newPassword
        ) {
            return res.status(400).json({
                message: "Old password and new password are required"
            })
        }
        const isPasswordValid =
            await loggedInUser.validatePassword(oldPassword)
        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Old password is incorrect"
            })
        }
        if (oldPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from old password"
            });
        }
        if (
            !validator.isStrongPassword(newPassword) ) {
            return res.status(400).json({
                message: "New password must be strong."
            })
        }
        const passwordHash = await bcrypt.hash(newPassword, 10)
        loggedInUser.password = passwordHash;

        loggedInUser.resetPasswordToken = undefined
        loggedInUser.resetPasswordExpires = undefined

        await loggedInUser.save();
        return res.status(200).json({
            message: "Password changed successfully"
        })
    } catch (err) {
        console.error("Change password error:", err)
        return res.status(500).json({
            message: "Something went wrong"
        })
    }
})


module.exports = profileRouter