import {Router} from 'express';
import {overview} from '../controllers/dashboardController.js';
export default function(){const router=Router();router.get('/overview',overview);return router}
