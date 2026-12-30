import logger from '../utils/logger.js';

export function errorMiddleware(error,req,res,next) {
  logger.error(error.message,{stack:error.stack});
  res.status(error.status||500).json({success:false,message:error.status?error.message:'Internal server error'});
}
