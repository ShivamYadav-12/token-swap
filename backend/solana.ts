import { Keypair, Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";

const connection = new Connection(process.env.RPC_URL!);

export async function getBalanceMessage(publicKey: String): Promise<{
    empty : boolean,
    message: string
}>{
    const balance = await connection.getBalance(new PublicKey(publicKey));

    if(balance)
    {
        return{
            empty:false,
            message:`Your Balane is ${balance/LAMPORTS_PER_SOL} SOL`
        }
    }
    else
    {return {
        empty : true,
        message:""
    }
    }
}
