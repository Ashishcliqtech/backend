import crypto from 'crypto';
import ServerState from '../models/ServerState.js';
import ServerOperation from '../models/ServerOperation.js';
import ServerLock from '../models/ServerLock.js';
import User from '../models/User.js';
import {executeServerAction} from '../services/operationService.js';

export async function status(req,res,next){
  try{
    let state=await ServerState.findOne({serverName:'OneZup Production Server'});
    if(!state) {
      state=await ServerState.create({serverName:'OneZup Production Server',currentStatus:'RUNNING'});
    } else if(state.currentStatus==='UNKNOWN'||state.currentStatus==='ERROR') {
      state.currentStatus=state.lastAction==='STOP'?'STOPPED':'RUNNING';
      await state.save();
    }
    res.json({success:true,currentStatus:state.currentStatus,lastAction:state.lastAction,lastActionBy:state.lastActionBy,lastActionAt:state.lastActionAt,lastStartAt:state.lastStartAt,lastStopAt:state.lastStopAt,lastSuccessfulOperationId:state.lastSuccessfulOperationId,lastApiResponse:state.lastApiResponse});
  }catch(error){next(error)}
}
export async function start(req,res,next){return action(req,res,next,'START')}
export async function stop(req,res,next){return action(req,res,next,'STOP')}
async function action(req,res,next,actionName){
  try{
    const systemUser=await User.findOneAndUpdate(
      {username:'server-control-system'},
      {$setOnInsert:{username:'server-control-system',fullName:'Server Control',email:'server-control@local.invalid',passwordHash:'!',role:'USER',active:false}},
      {upsert:true,new:true}
    );
    const publicUser={id:String(systemUser._id),username:'Server Control'};
    const operation=await executeServerAction(actionName,publicUser,req.headers['idempotency-key']||crypto.randomUUID());
    res.json({success:true,operation});
  }catch(error){
    if(error.status)return res.status(error.status).json({success:false,message:error.message,currentStatus:error.currentStatus,lastActionBy:error.lastActionBy});
    next(error);
  }
}
export async function currentOperation(req,res,next){
  try{
    const lock=await ServerLock.findOne({name:'server-control'}).lean();
    if(!lock)return res.json({success:true,currentOperation:null});
    const operation=await ServerOperation.findOne({operationId:lock.operationId}).lean();
    res.json({success:true,currentOperation:operation||null});
  }catch(error){next(error)}
}
