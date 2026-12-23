import fs from "fs";
import imagekit from "../configs/imageKit.js";
import Blog from "../models/Blog.js";
import Comment from "../models/Comment.js";
import main from "../configs/gemini.js";
import { getPhoto } from "../configs/openverse.js";

const uploadImage = async (file, fileName) => {
  const response = await imagekit.upload({ file, fileName, folder: "/blogs" });

  //optimization through imagekit URL transformation
  return imagekit.url({
    path: response.filePath,
    transformation: [
      { quality: "auto" },
      { format: "webp" },
      { width: "1280" },
    ],
  });
};

// Copies an Openverse photo to ImageKit
const uploadStockPhoto = async (photoId) => {
  const { file, fileName, credit } = await getPhoto(photoId);
  return { image: await uploadImage(file, fileName), imageCredit: credit };
};

export const addBlog = async (req, res) => {
  try {
    const { title, subTitle, category, description, isPublished, photoId } = JSON.parse(
      req.body.blog
    );
    const imageFile = req.file;

    if (!title || !description || !category || (!imageFile && !photoId)) {
      return res.json({ success: false, message: "Missing required fields" });
    }

    const imageData = imageFile
      ? { image: await uploadImage(fs.readFileSync(imageFile.path), imageFile.originalname) }
      : await uploadStockPhoto(photoId);

    await Blog.create({ title, subTitle, description, category, isPublished, ...imageData });

    res.json({ success: true, message: "Blog added successfull" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isPublished: true });
    res.json({ success: true, blogs });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.json({ success: false, message: "Blog not found" });
    }
    res.json({ success: true, blog });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteBlogById = async (req, res) => {
  try {
    const { id } = req.body;
    await Blog.findByIdAndDelete(id);

    await Comment.deleteMany({ blog: id });

    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const togglePublish = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findById(id);
    blog.isPublished = !blog.isPublished;
    await blog.save();
    res.json({ success: true, message: "Blog status updated" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const updateBlogImage = async (req, res) => {
  try {
    const { id, photoId } = req.body;
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.json({ success: false, message: "Blog not found" });
    }
    Object.assign(blog, await uploadStockPhoto(photoId));
    await blog.save();
    res.json({ success: true, message: "Image updated" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const addComment = async (req, res) => {
  try {
    const { blog, name, content } = req.body;
    await Comment.create({ blog, name, content });
    res.json({ success: true, message: "Comment added for review" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getBlogComment = async (req, res) => {
  try {
    const { blogId } = req.body;
    const comments = await Comment.find({ blog: blogId, isApprved: true }).sort(
      { createdAt: -1 }
    );
    res.json({ success: true, comments });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const generateContent = async(req,res)=>{
  try {
    const {prompt} = req.body
    const content = await main(`Write a blog post in simple text format on this topic: ${prompt}\n\nReturn only the finished post, ready to publish. Do not add an introduction addressed to me, closing remarks about the draft, or placeholders such as [Your Name].`)
    res.json({success:true,content})
  } catch (error) {
    res.json({success:false,message:error.message})
  }
}
