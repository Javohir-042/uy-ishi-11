import winston from "winston";                  // winston mongodb bilan birga ishlaydi 
import 'winston-mongodb';   // winston-mongodb winston siz ishlamaydi 
import config from "../../config/index.js";

async function logFn() {
    try {   

        const logger = winston.createLogger({
            transports: [                       // transports da Loglarni qayerga yozib ketishimiz korsatiladi.

                new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),    // Bu error uchun addelni logs degan file ochib ichiga error larni yozib ketadi
                new winston.transports.File({ filename: 'logs/combined.log' }),                 // Bu har qanqangi combined larni yozib ketadi u error bolsin sacssi u bolsin voran .
                new winston.transports.File({ filename: 'logs/info.log', level: 'info' }),      // Bu info uchun ishlaydi 


                new winston.transports.MongoDB({
                    db: config.MONGO_URI,                                                      // qaysi bazaga yozish kerakligini korsatamiz
                    collection: 'errorLogs',
                    level: 'error'
                })
            ],
            format: winston.format.combine(
               (winston.format((info) => {
                const date = new Date();
                info.timestap = date.toLocaleString('en-GB', { timeZone: 'Asia/Tashkent', hour12: false });
                return info;
               }))(),
               winston.format.json()
            )
        });
        return logger;
    } catch (error) {
        console.log('Error on logger function', error);
    }
}

export default await logFn();
