import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
const dir=path.resolve(process.cwd(),process.env.UPLOAD_DIR||'uploads');
fs.mkdirSync(dir,{recursive:true});
const allowed=new Map([['image/jpeg','.jpg'],['image/png','.png'],['image/webp','.webp'],['application/pdf','.pdf']]);
const storage=multer.diskStorage({destination:(_req,_file,cb)=>cb(null,dir),filename:(_req,file,cb)=>{const ext=allowed.get(file.mimetype);cb(null,`${Date.now()}-${crypto.randomUUID()}${ext||'.bin'}`);}});
export const upload=multer({storage,limits:{fileSize:Number(process.env.MAX_FILE_SIZE_MB||5)*1024*1024,files:9,fields:20},fileFilter:(_req,file,cb)=>{const ext=path.extname(file.originalname).toLowerCase();const expected=allowed.get(file.mimetype);if(expected&&ext===expected)return cb(null,true);cb(new Error('Only matching JPG, PNG, WEBP and PDF files are allowed.'));}});
