import mongoose from 'mongoose';

const operationSchema = new mongoose.Schema({
  operationId: {type:String, required:true, unique:true},
  idempotencyKey: {type:String, unique:true, sparse:true},
  userId: {type:mongoose.Schema.Types.ObjectId, ref:'User', required:true},
  username: {type:String, required:true},
  action: {type:String, enum:['START','STOP'], required:true},
  previousStatus: {type:String, required:true},
  requestedStatus: {type:String, required:true},
  operationStatus: {type:String, enum:['REQUESTED','SUCCESS','FAILED','TIMEOUT','UNKNOWN'], default:'REQUESTED'},
  startedAt: {type:Date, default:Date.now},
  completedAt: Date,
  duration: Number,
  apiResponse: mongoose.Schema.Types.Mixed,
  errorMessage: String
}, {timestamps:true});

export default mongoose.model('ServerOperation', operationSchema);
