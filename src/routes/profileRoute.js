const express = require('express')
const profileRouter = express.Router()
const {userAuth} = require("../middlewares/auth")
const {validateEditProfileData} = require("../utils/validators")
const crypto = require("crypto")
const sendEmail = require("../utils/sendEmail")
const bcrypt = require("bcrypt")
const User = require("../models/user")

profileRouter.get("/profile", userAuth,  async(req, res)=>{
   try{ 
    const user = req.user
res.send(user)}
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
    data: loggedInUser
})
    } 
    catch(err){
res.status(400).send("Error: " + err.message)
    }
})

profileRouter.post("/profile/forgotpassword", async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "User not found with this email"
            });
        }
        const resetToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
        await user.save();
        const resetUrl = process.env.FRONTEND_URL
            ? `${process.env.FRONTEND_URL}/reset-password/${resetToken}`
            : `http://localhost:9999/profile/resetPassword/${resetToken}`;

        const emailHTML = `
            <h2>Password Reset Request</h2>
            <p>Click the link below to reset your password. This link expires in 15 minutes.</p>
            <a href="${resetUrl}">Reset Password</a>
            <p>Or use this token directly: <strong>${resetToken}</strong></p>
        `;

        try {
            await sendEmail({
                email: user.email,
                subject: "DevTinder Password Reset",
                html: emailHTML
            });
        } catch (emailError) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();
            throw new Error("Email could not be sent");
        }

        const response = {
            message: `Password reset link has been sent to ${user.email}`
        };

        if (process.env.NODE_ENV !== "production") {
            response.resetToken = resetToken;
        }

        return res.status(200).json(response);
    } catch (err) {
        res.status(500).json({
            message: "Something went wrong",
            error: err.message
        });
    }
});

profileRouter.post("/profile/resetPassword/:token", async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long."
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        }).select("+resetPasswordToken +resetPasswordExpires");

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        user.password = passwordHash;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully"
        });
    } catch (err) {
        res.status(500).json({
            message: "Something went wrong",
            error: err.message
        });
    }
});

module.exports = profileRouter