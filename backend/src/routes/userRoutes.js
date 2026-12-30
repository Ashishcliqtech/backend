import {Router} from 'express';
import {listUsers,createUser,updateUser,deleteUser} from '../controllers/userController.js';
import {authMiddleware} from '../middleware/authMiddleware.js';
import {adminMiddleware} from '../middleware/adminMiddleware.js';
export default function(){const router=Router();router.use(authMiddleware,adminMiddleware);router.get('/',listUsers);router.post('/',createUser);router.patch('/:id',updateUser);router.delete('/:id',deleteUser);return router}
