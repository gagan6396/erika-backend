import mongoose,{Schema} from "mongoose";


const bannerSchema = new Schema({
    url:{
        type:['String'],
        required:true
    }
},{
    timestamps:true
})


export const Banner = mongoose.model("Banner",bannerSchema)