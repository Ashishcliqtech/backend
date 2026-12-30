import axios from 'axios';

export async function callAwsAction(action) {
  const url=action==='START'?process.env.START_API_URL:process.env.STOP_API_URL;
  if(!url)throw new Error(`${action} API URL is not configured`);
  try {
    const response=await axios.post(url,{},{
      timeout:Number(process.env.OPERATION_TIMEOUT)||120000,
      headers:{'Content-Type':'application/json'}
    });
    if(response.status>=400)throw new Error(`AWS API returned HTTP ${response.status}`);
    return {status:response.status,data:response.data};
  } catch(error) {
    const response=error.response;
    const message=response?.data?.message;
    if(response?.status===502&&message==='Internal server error') {
      return {status:502,data:response.data,stateChangeReported:true};
    }
    throw error;
  }
}
