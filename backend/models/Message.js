import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  channel: { type: mongoose.Schema.Types.ObjectId, ref: "Channel", required: true },
  text: { type: String, required: true },
  time: { type: Date, default: Date.now },
});

export default mongoose.model("Message", messageSchema);
