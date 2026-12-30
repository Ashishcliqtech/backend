import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import {cleanText} from '../utils/validators.js';

function token(user){return jwt.sign({role:user.role},process.env.JWT_SECRET,{subject:String(user._id),expiresIn:process.env.JWT_EXPIRES_IN||'1h'})}

export async function login(req,res,next){
  try{
    const username=cleanText(req.body.username,100).toLowerCase();
    const password=typeof req.body.password==='string'?req.body.password:'';
    const user=await User.findOne({username,active:true});
    if(!user||!(await bcrypt.compare(password,user.passwordHash)))return res.status(401).json({success:false,message:'Invalid username or password'});
    user.lastLogin=new Date();await user.save();
    await ActivityLog.create({userId:user._id,username:user.username,action:'LOGIN',result:'SUCCESS'});
    res.json({success:true,token:token(user),user:{id:String(user._id),username:user.username,fullName:user.fullName,email:user.email,role:user.role}});
  }catch(error){next(error)}
}
export async function logout(req,res,next){
  try{await ActivityLog.create({userId:req.user.id,username:req.user.username,action:'LOGOUT',result:'SUCCESS'});res.json({success:true,message:'Logged out'})}catch(error){next(error)}
}
export async function me(req,res){res.json({success:true,user:req.user})}
