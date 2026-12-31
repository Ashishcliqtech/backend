import ServerState from '../models/ServerState.js';
import ServerOperation from '../models/ServerOperation.js';
import ServerLock from '../models/ServerLock.js';

export async function overview(req,res,next){
  try{
    const [state,lock,startClicks,stopClicks,successes,failures]=await Promise.all([
      ServerState.findOne({serverName:'OneZup Production Server'}).lean(),
      ServerLock.findOne({name:'server-control'}).lean(),
      ServerOperation.countDocuments({action:'START'}),
      ServerOperation.countDocuments({action:'STOP'}),
      ServerOperation.countDocuments({operationStatus:'SUCCESS'}),
      ServerOperation.countDocuments({operationStatus:{$in:['FAILED','TIMEOUT']}})
    ]);
    const currentOperation=lock?await ServerOperation.findOne({operationId:lock.operationId}).lean():null;
    res.json({success:true,
      lastRecordedStatus:state?.currentStatus||'UNKNOWN',
      lastAction:state?.lastAction||null,
      lastActionUsername:state?.lastActionBy||null,
      lastActionTimestamp:state?.lastActionAt||null,
      lastStartTimestamp:state?.lastStartAt||null,
      lastStopTimestamp:state?.lastStopAt||null,
      totalStartClicks:startClicks,totalStopClicks:stopClicks,
      totalSuccessfulOperations:successes,totalFailedOperations:failures,
      currentOperation,onlineUsers:global.onlineUsers||[]
    });
  }catch(error){next(error)}
}
