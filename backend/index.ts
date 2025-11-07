import { Telegraf , Markup} from 'telegraf';
import { message } from 'telegraf/filters';
import { PrismaClient } from './generated/prisma';
import { Keypair } from '@solana/web3.js';
import { getBalanceMessage } from './solana';


const prismaClient = new PrismaClient();

const bot = new Telegraf(process.env.TELEGRAM_BOT_API!)

const PENDING_USERS_BUYS : Record<string,{

    isPending:boolean,
    mint?:string
}>= {}
.callback("Swap","swap")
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
        ${empty ? "Fund  Your Wallet to trade on SOL " : message }`,{
        ...DEFAULT_KEYBOARD}
    )

})

bot.action("private_key",async ctx =>{
   const user =  await prismaClient.users.findFirst({
        where :{
            tgUserId:ctx.chat?.id.toString(),

        }
    })
    return ctx.reply(
        `Your PrivateKey Key is ${user?.privateKey}`
    )

})

bot.action ("buy", async ctx =>{
    PENDING_USERS_BUYS[ctx.chat?.id!] = {
        isPending:  true
    }
})
bot.launch()