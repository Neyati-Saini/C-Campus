import {Router} from 'express';
import {requireAuth} from '../middleware/auth.js';
import {listBookmarks,addBookmark,removeBookmark} from '../controllers/bookmarkController.js';
const r=Router(); r.use(requireAuth); r.get('/',listBookmarks); r.post('/:listingId',addBookmark); r.delete('/:listingId',removeBookmark); export default r;
