import {Router} from 'express';
import {requireAuth} from '../middleware/auth.js';
import {upload} from '../middleware/upload.js';
import {uploadFile,myUploads,deleteUpload} from '../controllers/uploadController.js';
const r=Router();r.use(requireAuth);r.get('/',myUploads);r.post('/',upload.fields([{name:'file',maxCount:1},{name:'files',maxCount:9}]),uploadFile);r.delete('/:id',deleteUpload);export default r;
