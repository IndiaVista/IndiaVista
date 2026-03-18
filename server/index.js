// import dotenv from "dotenv"
// import {app} from './app.js';
// import connectDB from "./db/index.js";

// dotenv.config({
//     path:'./env',
// })
// connectDB()
// .then(
//     app.listen(process.env.PORT||8000,()=>{
//         console.log(`Server is running on port: ${process.env.PORT}`)
//     }),
//     app.on("error",(err)=>{   //throwing error
//         console.log("Error:",err)
//     })
// )
// .catch((err)=>{
//     console.log("Mongo db connection failed !!!",err);
// })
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
.then(() => {
  app.listen(process.env.PORT || 8000, () => {
    console.log(`Server is running on port: ${process.env.PORT}`)
    keepAlive() // start pinging after server is up
  })
})
.catch((err) => {
  console.log("MongoDB connection failed!", err)
})

