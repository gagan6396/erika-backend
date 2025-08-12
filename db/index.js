import mongoose from "mongoose";


export const db=async ()=>{

    const conn = await mongoose.connect(process.env.DB_URI)
    // console.log(conn);
    

}