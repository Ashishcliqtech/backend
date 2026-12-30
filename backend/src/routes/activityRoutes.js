import {Router} from 'express';
import {listActivity,operationById,operationsByUser} from '../controllers/activityController.js';
import {authMiddleware} from '../middleware/authMiddleware.js';
export default function(){const router=Router();router.use(authMiddleware);router.get('/',listActivity);router.get('/:operationId',operationById);router.get('/user/:userId',operationsByUser);return router}
