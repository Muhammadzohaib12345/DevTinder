const mongoose = require("mongoose")
const { Schema } = require("mongoose")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")
const validator = require("validator")
const userScheme = new mongoose.Schema({
    firstName: {
        type : String,
        required: true, 
        minLength: 4, 
        maxLength: 20, 
        trim: true
    },
    lastName: {
        type: String, 
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    photoUrl: {
      type: String,
      default: "https://geographyandyou.com/images/user-profile.png",
      validate(value) {
        if (!validator.isURL(value)) {
          throw new Error("Invalid Photo URL: " + value)
        }
      }
    },
    age: {
        type: Number,
        validate(value){
if(!value>=18){
    throw new Error("You're under age")
}
        },
        max: 70
    },
    email: {
        type: String,
        lowercase: true,
        required: true,
        unique: true,
        trim: true
    },
    gender:{
        type: String, 
        enum:{
                values:["male", "female", "other"],
                message: "${VALUE} is not accepted type of gender"
            },
        validate(value){
            if(!["male", "female", "other"].includes(value)){
                throw new Error("Gender is not valid")
            }
        }
    },
    skills: {
        type: [String,],
        trim: true
    }, 
    about: {
        type: String,
        default: "This is a default about of the user!",
        maxLength: 100
    },
    resetPasswordToken:{
        type: String,
        select: false
    },
    resetPasswordExpires: {
        type: Date,
        select: false
    }
},{
    timestamps: true
})

userScheme.methods.getJWT = async function(){
    const user = this 
    const token = await jwt.sign({userId: user._id}, "DevTinder$799", {expiresIn: "1h"})
    return token
}

userScheme.methods.validatePassword = async function(passwordInputbyuser){
    const user = this
    const passwordHash = user.password
    const isPasswordValid = await bcrypt.compare(passwordInputbyuser, passwordHash)
return isPasswordValid
}

const User = mongoose.model("User", userScheme)
module.exports = User