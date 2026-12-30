import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';

test('health endpoint is available',async()=>{
  const app=createApp();
  const server=app.listen(0);
  await new Promise(resolve=>server.once('listening',resolve));
  const address=server.address();
  const response=await fetch(`http://127.0.0.1:${address.port}/health`);
  assert.equal(response.status,200);
  assert.equal((await response.json()).success,true);
  await new Promise(resolve=>server.close(resolve));
});
