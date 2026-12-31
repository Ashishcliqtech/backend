import crypto from 'crypto';
import ServerState from '../models/ServerState.js';
import ServerOperation from '../models/ServerOperation.js';
import ServerLock from '../models/ServerLock.js';
import ActivityLog from '../models/ActivityLog.js';
import {callAwsAction} from './awsApiService.js';
import {broadcast} from './notificationService.js';

function payload(state){return {
  serverStatus:state.currentStatus,
  lastAction:state.lastAction,
  lastActionBy:state.lastActionBy,
  lastActionByUserId:state.lastActionByUserId,
  lastActionAt:state.lastActionAt,
  lastStartAt:state.lastStartAt,
  lastStopAt:state.lastStopAt
}}

async function getState(){
  let state=await ServerState.findOne({serverName:'OneZup Production Server'});
  if(!state)state=await ServerState.create({serverName:'OneZup Production Server',currentStatus:'RUNNING'});
  else if(state.currentStatus==='UNKNOWN'||state.currentStatus==='ERROR') {
    state.currentStatus=state.lastAction==='STOP'?'STOPPED':'RUNNING';
    await state.save();
  }
  return state;
}

export async function executeServerAction(action,user,idempotencyKey) {
  const requestedStatus=action==='START'?'RUNNING':'STOPPED';
  const transientStatus=action==='START'?'STARTING':'STOPPING';
  const state=await getState();

  if(idempotencyKey){
    const existing=await ServerOperation.findOne({idempotencyKey}).lean();
    if(existing)return existing;
  }

  const expiresAt=new Date(Date.now()+Number(process.env.OPERATION_TIMEOUT||120000));
  let lock;
  try {
    lock=await ServerLock.findOneAndUpdate(
      {name:'server-control',expiresAt:{$lte:new Date()}},
      {$set:{operationId:crypto.randomUUID(),userId:user.id,action,expiresAt}},
      {upsert:true,new:true}
    );
  } catch(error) {
    lock=null;
  }
  if(!lock) {
    const held=await ServerLock.findOne({name:'server-control'}).lean();
    if(held) {
      await ActivityLog.create({userId:user.id,username:user.username,action:`${action}_CONFLICT`,operationId:held.operationId,result:'CONFLICT'});
      const conflict=Object.assign(new Error('Another user is currently controlling the server.'),{status:409,currentStatus:state.currentStatus,lastActionBy:state.lastActionBy});
      throw conflict;
    }
  }

  const operationId=lock.operationId;
  const previousStatus=state.currentStatus;
  const operation=await ServerOperation.create({
    operationId,idempotencyKey,userId:user.id,username:user.username,action,
    previousStatus,requestedStatus,operationStatus:'REQUESTED'
  });
  state.currentStatus=transientStatus;
  state.lastAction=action;
  state.lastActionBy=user.username;
  state.lastActionByUserId=user.id;
  state.lastActionAt=new Date();
  if(action==='START') state.lastStartAt=state.lastActionAt;
  if(action==='STOP') state.lastStopAt=state.lastActionAt;
  await state.save();
  await ActivityLog.create({userId:user.id,username:user.username,action:`${action}_CLICK`,operationId,result:'REQUESTED'});
  broadcast('server:operation:started',{operationId,action,user:payload(state)});
  broadcast('server:status',payload(state));

  try {
    const apiResponse=await callAwsAction(action);
    state.currentStatus=requestedStatus;
    state.lastSuccessfulOperationId=operationId;
    state.lastApiResponse=apiResponse;
    await state.save();
    operation.operationStatus='SUCCESS';
    operation.completedAt=new Date();
    operation.duration=operation.completedAt-operation.startedAt;
    operation.apiResponse=apiResponse;
    await operation.save();
    await ActivityLog.create({userId:user.id,username:user.username,action:`${action}_SUCCESS`,operationId,result:'SUCCESS'});
    await ServerLock.deleteOne({_id:lock._id});
    broadcast('server:operation:success',{operationId,operationStatus:'SUCCESS',serverStatus:requestedStatus,actionBy:user.username});
    broadcast('server:status',payload(state));
    broadcast('server:activity:new',await operation.toObject());
    return operation;
  } catch(error) {
    const operationStatus=error.code==='ECONNABORTED'?'TIMEOUT':'FAILED';
    state.currentStatus=previousStatus==='UNKNOWN'?'ERROR':previousStatus;
    state.lastApiResponse={error:error.message};
    await state.save();
    operation.operationStatus=operationStatus;
    operation.completedAt=new Date();
    operation.duration=operation.completedAt-operation.startedAt;
    operation.errorMessage=error.message;
    await operation.save();
    await ActivityLog.create({userId:user.id,username:user.username,action:`${action}_FAILED`,operationId,result:operationStatus});
    await ServerLock.deleteOne({_id:lock._id});
    broadcast('server:operation:failed',{operationId,operationStatus,errorMessage:error.message,serverStatus:state.currentStatus});
    broadcast('server:status',payload(state));
    broadcast('server:activity:new',await operation.toObject());
    throw Object.assign(new Error(error.message||'AWS API request failed'),{status:502,operationStatus});
  }
}
