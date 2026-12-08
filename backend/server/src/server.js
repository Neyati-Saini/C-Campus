import 'dotenv/config';
import http from 'node:http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';
import { connectCache } from './services/cache.js';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import { parse as parseCookie } from 'cookie';
const port=Number(process.env.PORT||5000);
if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw new Error('JWT_SECRET must be set to at least 32 characters in server/.env');
const server=http.createServer(app);
const io=new Server(server,{cors:{origin:(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(x=>x.trim()),methods:['GET','POST'],credentials:true}});
io.use(async(socket,next)=>{try{const token=socket.handshake.auth?.token || parseCookie(socket.handshake.headers.cookie||'').ccampus_session;if(!token)return next(new Error('Authentication required'));const payload=jwt.verify(token,process.env.JWT_SECRET);const user=await User.findById(payload.sub).select('_id name');if(!user)return next(new Error('Invalid session'));socket.user=user;next();}catch{next(new Error('Invalid or expired token'));}});
const onlineCounts=new Map();
io.on('connection',socket=>{const uid=String(socket.user._id);socket.join(uid);onlineCounts.set(uid,(onlineCounts.get(uid)||0)+1);socket.broadcast.emit('presence:online',uid);socket.emit('presence:initial',[...onlineCounts.keys()].filter(id=>id!==uid));socket.on('message:typing',({recipient})=>{if(recipient)io.to(String(recipient)).emit('message:typing',{userId:uid,name:socket.user.name});});socket.on('disconnect',()=>{const count=Math.max(0,(onlineCounts.get(uid)||1)-1);if(count===0){onlineCounts.delete(uid);io.emit('presence:offline',uid);}else onlineCounts.set(uid,count);});});
app.set('io',io);
try{await connectDB();await connectCache();server.listen(port,()=>console.log(`C.Campus API running at http://localhost:${port}`));}
catch(error){console.error('Backend startup failed:',error.message);process.exit(1);}
