import 'dotenv/config';
import bcrypt from 'bcryptjs';
import readline from 'readline';
import {connectDatabase} from '../src/config/database.js';
import User from '../src/models/User.js';
import mongoose from 'mongoose';

function question(prompt){const rl=readline.createInterface({input:process.stdin,output:process.stdout});return new Promise(resolve=>rl.question(prompt,answer=>{rl.close();resolve(answer.trim())}))}

await connectDatabase();
const username=(await question('Admin username: ')).toLowerCase();
const fullName=await question('Admin full name: ');
const email=(await question('Admin email: ')).toLowerCase();
const password=await question('Admin password (8+ characters): ');
if(!username||!fullName||!email||password.length<8)throw new Error('Username, full name, email and a password of at least 8 characters are required');
await User.findOneAndUpdate({username},{$set:{username,fullName,email,passwordHash:await bcrypt.hash(password,12),role:'ADMIN',active:true}},{upsert:true,new:true});
console.log(`Admin ${username} created or updated`);
await mongoose.disconnect();
