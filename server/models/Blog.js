import mongoose from "mongoose"

const blogSchema = new mongoose.Schema({
    title: {type:String, required:true},
    subTitle: {type:String},
    description:{type:String, required:true},
    category:{type:String, required:true},
    image:{type:String, required:true},
    imageCredit:{name:String, url:String},
    isPublished: { type: Boolean, default: false },
},{timestamps:true})

const Blog =mongoose.models.blog || mongoose.model('blog', blogSchema);

export default Blog