const mongoose = require('mongoose')
const {Schema} = require('mongoose')

const connectionRequestSchema = new mongoose.Schema({
fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // Reference to User collection
    required: true
},
toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", 
    required: true
},
status: {
    type: String,
    enum:{
        values: ["ignored", "accepted", "interested", "rejected"],
        message: "${VALUES} is incorrect status type"
    }, 
    required: true
}
},
{
    timestamps: true
})

// Using the compound indexing because we're quering you fields at the same time
connectionRequestSchema.index({fromUserId: 1, toUserId: 1})

connectionRequestSchema.pre("save", function () {
  const connectionRequest = this;
  if (connectionRequest.fromUserId.equals(connectionRequest.toUserId)) {
    throw new Error("Cannot send connection request to yourself!");
  }
});


const ConnectionRequest = new mongoose.model("ConnectionRequest", connectionRequestSchema)
module.exports = ConnectionRequest