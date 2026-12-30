import mongoose from 'mongoose';

const lockSchema = new mongoose.Schema({
  name: {type:String, default:'server-control', unique:true},
  operationId: {type:String, required:true},
  userId: {type:mongoose.Schema.Types.ObjectId, ref:'User', required:true},
  action: {type:String, enum:['START','STOP'], required:true},
  expiresAt: {type:Date, required:true, index:true},
  createdAt: {type:Date, default:Date.now}
});

export default mongoose.model('ServerLock', lockSchema);
