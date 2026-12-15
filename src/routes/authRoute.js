const express = require("express");
const authRouter = express.Router();
const { signupDataValidation } = require("../utils/validators");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const { userAuth } = require("../middlewares/auth");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const validator = require("validator");

authRouter.post("/signup", async(req, res)=>{
try{
signupDataValidation(req)
const {firstName, lastName, email, password, gender, skills} = req.body
const existingUser = await User.findOne({ email })
if(existingUser){
    return res.status(400).json({
        message: "a user with same mail exist already"
    })
}
const passwordHash =  await bcrypt.hash(password, 10)
const user = new User({
    firstName,
    lastName,
    email,
    password: passwordHash,
    gender,
    skills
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
    res.cookie("token", token, {maxAge: 20 * 60 * 1000})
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

authRouter.post("/forgotpassword", async (req, res) => {
    try {
        const { email } = req.body
        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "If the email is registered, a password reset link will be sent."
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
            : `http://localhost:9999/resetPassword/${resetToken}`;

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
            message: `If the email is registered, a password reset link will be sent. ${user.email}`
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
})

authRouter.post("/resetPassword/:token", async (req, res) => {
    try {
        const { token } = req.params
        const { password } = req.body

        if (!password || password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long."
            })
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex")

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        }).select("+resetPasswordToken +resetPasswordExpires");

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            })
        }

        const passwordHash = await bcrypt.hash(password, 10);

        user.password = passwordHash;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save()

        return res.status(200).json({
            message: "Password reset successfully"
        })
    } catch (err) {
        res.status(500).json({
            message: "Something went wrong",
            error: err.message
        })
    }
})
module.exports = authRouter