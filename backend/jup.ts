

import axios from "axios";

 const JUP_URL =  "https://lite-api.jup.ag"
 const SLIPPAGE = 50

 export async  function swap(inputMint : String ,outputMint: String, qty : number, publicKey:String) {
  let quoteConfig = {
    method:'get',
    maxBodyLength: Infinity,
    url :`${JUP_URL}/swap/v1/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${qty}&slippageBps=${SLIPPAGE}&publicKey=${publicKey}`,
    headers:{
        'Accept' :'application/json'
    }
  };

  const response = await axios.request(quoteConfig)
  

   let config = {
    method:'post',
    maxBodyLength: Infinity,
    url :`${JUP_URL}/swap/v1/swap?publicKey=${publicKey}&payer=${publicKey}`,
    headers:{
        'Content-Type': 'application/json',
        'Accept' :'application/json'
    },
    data :{ quoteResponse : response.data, payer : publicKey, userPublicKey : publicKey }
  };

 const swapResponse = await  axios.request(config)
 return swapResponse.data.swapTransaction



 }


//  const url = 'https://lite-api.jup.ag/swap/v1/swap';
// const options = {
//   method: 'POST',
//   headers: {'Content-Type': 'application/json'},
//   body: '{"userPublicKey":"jdocuPgEAjMfihABsPgKEvYtsmMzjUHeq9LX4Hvs7f3","quoteResponse":{"inputMint":"So11111111111111111111111111111111111111112","inAmount":"1000000","outputMint":"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v","outAmount":"125630","otherAmountThreshold":"125002","swapMode":"ExactIn","slippageBps":50,"platformFee":null,"priceImpactPct":"0","routePlan":[{"swapInfo":{"ammKey":"AvBSC1KmFNceHpD6jyyXBV6gMXFxZ8BJJ3HVUN8kCurJ","label":"Obric V2","inputMint":"So11111111111111111111111111111111111111112","outputMint":"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v","inAmount":"1000000","outAmount":"125630","feeAmount":"5","feeMint":"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"},"percent":100}]},"prioritizationFeeLamports":{"priorityLevelWithMaxLamports":{"maxLamports":10000000,"priorityLevel":"veryHigh"}},"dynamicComputeUnitLimit":true}'
// };

// try {
//   const response = await fetch(url, options);
//   const data = await response.json();
//   console.log(data);
// } catch (error) {
//   console.error(error);
// }