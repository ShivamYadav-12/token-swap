

import axios from "axios";

 const JUP_URL =  "https://lite-api.jup.ag"
 const SLIPPAGE = 50

 export async  function swap(inputMint : String ,outputMint: String, qty : number) {
  let quoteConfig = {
    method:'get',
    maxBodyLength: Infinity,
    url :`${JUP_URL}/swap/v1/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${qty}&slippageBps=${SLIPPAGE}`,
    headers:{
        'Accept' :'application/json'
    }
  };

  const response = await axios.request(quoteConfig)
  

   let config = {
    method:'post',
    maxBodyLength: Infinity,
    url :`${JUP_URL}/swap/v1/swap`,
    headers:{
        'Content-Type': 'application/json',
        'Accept' :'application/json'
    },
    data : response.data
  };

  axios.request(config)



 }