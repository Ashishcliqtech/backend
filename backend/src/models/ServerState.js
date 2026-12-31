import mongoose from 'mongoose';

const stateSchema = new mongoose.Schema({
  serverName: {type:String, default:'OneZup Production Server'},
  currentStatus: {type:String, enum:['RUNNING','STOPPED','STARTING','STOPPING','UNKNOWN','ERROR'], default:'RUNNING'},
  lastAction: {type:String, enum:['START','STOP',null], default:null},
  lastActionBy: String,
  lastActionByUserId: {type:mongoose.Schema.Types.ObjectId, ref:'User'},
  lastActionAt: Date,
  lastStartAt: Date,
  lastStopAt: Date,
  lastSuccessfulOperationId: String,
  lastApiResponse: mongoose.Schema.Types.Mixed
}, {timestamps:true});

export default mongoose.model('ServerState', stateSchema);
