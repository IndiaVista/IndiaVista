import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";


const connectDB=async ()=>{
    try{
        const databaseName = process.env.DB_NAME || DB_NAME

        if (
            process.env.NODE_ENV === "test" &&
            !databaseName.toLowerCase().includes("test")
        ) {
            throw new Error(
                `Test mode refused database "${databaseName}". DB_NAME must include "test".`
            )
        }

        const connectionInstance=await mongoose.connect(
            `${process.env.MONGODB_URI}/${databaseName}`
        )
        console.log(`\n MongoDB connected !! DB HOST:${connectionInstance.connection.host}`)

    }
    catch(error){
        console.log("MONGODB connection error",error)
        process.exit(1);
    }
}

export default connectDB;