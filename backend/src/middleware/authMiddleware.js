import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function authMiddleware(req,res,next) {
  try {
    const header=req.headers.authorization;
    if(!header?.startsWith('Bearer '))return res.status(401).json({success:false,message:'Authentication required'});
    const payload=jwt.verify(header.slice(7),process.env.JWT_SECRET);
    const user=await User.findOne({_id:payload.sub,active:true}).lean();
    if(!user)return res.status(401).json({success:false,message:'User is inactive or not found'});
    req.user={id:String(user._id),username:user.username,fullName:user.fullName,role:user.role};
    next();
  } catch(error) {
    return res.status(401).json({success:false,message:'Invalid or expired authentication'});
  }
}
