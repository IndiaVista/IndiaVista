import dotenv from "dotenv"
import {app} from './app.js';
import connectDB from "./db/index.js";

dotenv.config({
    path: process.env.DOTENV_CONFIG_PATH || '.env',
})

import https from 'https'

const keepAlive = () => {
  setInterval(() => {
    https.get('https://indiavista.onrender.com/health', (res) => {
      console.log(`Keep-alive ping: ${res.statusCode}`)
    }).on('error', (err) => {
      console.log('Keep-alive error:', err.message)
    })
  }, 14 * 60 * 1000) // every 14 minutes
}
connectDB()
.then(
    app.listen(process.env.PORT||8000,()=>{
        console.log(`Server is running on port: ${process.env.PORT}`)
    }),
    app.on("error",(err)=>{   //throwing error
        console.log("Error:",err)
    }))