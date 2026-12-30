import ActivityLog from '../models/ActivityLog.js';
import ServerOperation from '../models/ServerOperation.js';

export async function listActivity(req,res,next){
  try{const limit=Math.min(Number(req.query.limit)||50,200);const items=await ActivityLog.find().sort({timestamp:-1}).limit(limit).lean();res.json({success:true,items})}catch(error){next(error)}
}
export async function operationById(req,res,next){
  try{const operation=await ServerOperation.findOne({operationId:req.params.operationId}).lean();if(!operation)return res.status(404).json({success:false,message:'Operation not found'});res.json({success:true,operation})}catch(error){next(error)}
}
export async function operationsByUser(req,res,next){
  try{const items=await ServerOperation.find({userId:req.params.userId}).sort({startedAt:-1}).limit(100).lean();res.json({success:true,items})}catch(error){next(error)}
}
