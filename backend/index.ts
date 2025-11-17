import { Telegraf , Markup} from 'telegraf';
import { message } from 'telegraf/filters';
import { PrismaClient } from './generated/prisma';
import { Connection, Keypair, LAMPORTS_PER_SOL, VersionedTransaction } from '@solana/web3.js';
import { getBalanceMessage } from './solana';
import { swap } from './jup';


const prismaClient = new PrismaClient();

const connection = new Connection(process.env.RPC_URL!);

const bot = new Telegraf(process.env.TELEGRAM_BOT_API!)

const PENDING_USERS_BUYS : Record<string,{

    isPending:boolean,
    mint?:string
}>= {}
const DEFAULT_KEYBOARD = Markup.inlineKeyboard([[
     Markup.button.callback("show public key","public_key"),
     Markup.button.callback("show private key","private_key")


],
[
     Markup.button.callback("Swap","swap")
]
])
bot.start( async (ctx) => {
    
    const existingUser = await prismaClient.users.findFirst({
        where:{
            tgUserId : ctx.chat.id.toString()
        }
    })

    if(existingUser)
    {
        const publicKey = existingUser.publicKey;

        const {empty,message} = await getBalanceMessage(existingUser.publicKey.toString());
        ctx.reply(`welcome to pickly Bot, Hereis your publicKey ${publicKey}
            ${empty ? "YOUR wallet isEmpty Please Fund it to trade on SOL " : message }`,{
            ...DEFAULT_KEYBOARD
        })
    }
    else{
        const keyPair = Keypair.generate();
        await prismaClient.users.create(
            {
                data:{
                    tgUserId: ctx.chat.id.toString(),
                    publicKey: keyPair.publicKey.toBase58(),
                    privateKey: keyPair.secretKey.toBase64(),

                }
            }
        )
         const publicKey = keyPair.publicKey;
        ctx.reply(`welcome to pickly Bot, Hereis your publicKey ${publicKey}`,{
            ...DEFAULT_KEYBOARD
        })


    }

} )

bot.action("public_key",async ctx =>{
   const existingUser =  await prismaClient.users.findFirst({
        where :{
            tgUserId:ctx.chat?.id.toString(),

        }
    })

     const {empty,message} =await  getBalanceMessage(existingUser.publicKey.toString());

    return ctx.reply(
        `Your PublicKey Key is ${existingUser?.publicKey}
        ${empty ? "Fund Your Wallet to trade on SOL ": message }`,{
        ...DEFAULT_KEYBOARD}
    )

})


bot.action("private_key",async ctx =>{
   const existingUser =  await prismaClient.users.findFirst({
        where :{
            tgUserId:ctx.chat?.id.toString(),

        }
    })



    return ctx.reply(
        `Your Private Key is ${existingUser?.privateKey}`,{
        ...DEFAULT_KEYBOARD}
    )

})

bot.action("swap",async ctx =>{
    PENDING_USERS_BUYS[ctx.chat?.id!] ={
        isPending: true,
    }
    return ctx.reply ("What token mint do you want to buy ?");


})

bot.on("text",async ctx=>{
    try {
    const message =  ctx.message.text;
     const existingUser =  await prismaClient.users.findFirst({
        where :{
            tgUserId:ctx.chat?.id.toString(),

        }
    })
    const userKeyPair = Keypair.fromSecretKey(Uint8Array.from(atob(existingUser?.privateKey!),c =>c.charCodeAt(0)))

    if( PENDING_USERS_BUYS[ctx.chat?.id!]?.isPending && !PENDING_USERS_BUYS[ctx.chat?.id!]?.mint)
    {
        PENDING_USERS_BUYS[ctx.chat?.id!]!.mint = message;
        ctx.reply("What Quantity do you want to buy")

    }
    else if( PENDING_USERS_BUYS[ctx.chat?.id!]?.isPending && PENDING_USERS_BUYS[ctx.chat?.id!]?.mint) {
        const amount =message;
        const swapTxn = await swap("So11111111111111111111111111111111111111112",PENDING_USERS_BUYS[ctx.chat?.id!]?.mint!,Number(amount)*LAMPORTS_PER_SOL,existingUser?.publicKey!)
        const tx = VersionedTransaction.deserialize(Uint8Array.from(atob(swapTxn),c =>c.charCodeAt(0)));

        tx.sign([userKeyPair]);
        const sign = await connection.sendTransaction(tx); 
        delete   PENDING_USERS_BUYS[ctx.chat?.id!]
        ctx.reply(`Your swap is Successful, You can track it here https://solscan.io/tx/${sign}`)

    }
}catch(e){
    ctx.reply(`Error while doing swap`)
}
})


bot.launch()

