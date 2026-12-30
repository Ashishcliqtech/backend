import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  userId: {type:mongoose.Schema.Types.ObjectId, ref:'User', required:true},
  username: {type:String, required:true},
  action: {type:String, required:true},
  timestamp: {type:Date, default:Date.now},
  operationId: String,
  result: {type:String, required:true}
}, {timestamps:true});

export default mongoose.model('ActivityLog', activitySchema);
