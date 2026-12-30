import {Router} from 'express';
import {status,start,stop,currentOperation} from '../controllers/serverController.js';
export default function(){const router=Router();router.get('/status',status);router.post('/start',start);router.post('/stop',stop);router.get('/current-operation',currentOperation);return router}
