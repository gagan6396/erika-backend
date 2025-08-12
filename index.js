import { db } from "./db/index.js";
import { app } from "./app.js";
import dotenv from 'dotenv';
dotenv.config();


db()
.then(
    app.listen(process.env.PORT,()=>{
        console.log("App listining in 3000 port");
        
    })
)
.catch(()=>{
    console.log("Unable to connect to Port of DB");
    
})