import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import {cleanText} from '../utils/validators.js';

export async function listUsers(req,res,next){try{res.json({success:true,users:await User.find().select('-passwordHash').sort({username:1}).lean()})}catch(error){next(error)}}
export async function createUser(req,res,next){
  try{
    if(typeof req.body.password!=='string'||req.body.password.length<8)return res.status(400).json({success:false,message:'Password must be at least 8 characters'});
    const user=await User.create({username:cleanText(req.body.username,100).toLowerCase(),fullName:cleanText(req.body.fullName,150),email:cleanText(req.body.email,200).toLowerCase(),passwordHash:await bcrypt.hash(req.body.password,12),role:['ADMIN','USER'].includes(req.body.role)?req.body.role:'USER',active:req.body.active!==false});
    res.status(201).json({success:true,user:{id:String(user._id),username:user.username,fullName:user.fullName,email:user.email,role:user.role,active:user.active}});
  }catch(error){next(error)}
}
export async function updateUser(req,res,next){
  try{
    const update={};
    if(req.body.fullName!==undefined)update.fullName=cleanText(req.body.fullName,150);
    if(req.body.email!==undefined)update.email=cleanText(req.body.email,200).toLowerCase();
    if(req.body.role!==undefined&&['ADMIN','USER'].includes(req.body.role))update.role=req.body.role;
    if(req.body.active!==undefined)update.active=req.body.active===true;
    if(req.body.password)update.passwordHash=await bcrypt.hash(req.body.password,12);
    const user=await User.findByIdAndUpdate(req.params.id,update,{new:true,runValidators:true}).select('-passwordHash');
    if(!user)return res.status(404).json({success:false,message:'User not found'});
    res.json({success:true,user});
  }catch(error){next(error)}
}
export async function deleteUser(req,res,next){try{const user=await User.findByIdAndUpdate(req.params.id,{active:false},{new:true}).select('-passwordHash');if(!user)return res.status(404).json({success:false,message:'User not found'});res.json({success:true,user})}catch(error){next(error)}}
