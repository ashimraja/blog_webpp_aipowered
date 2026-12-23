import React, { useEffect, useRef, useState } from 'react'
import { assets, blogCategories } from '../../assets/assets'
import Quill from 'quill';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import {parse} from 'marked'
import PhotoPicker from '../../components/admin/PhotoPicker'

const AddBlog = () => {

  const {axios} = useAppContext()
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)

  const editorRef = useRef(null)
  const quillRef = useRef(null)

  const [image, setImage] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [category, setCategory] = useState("Startup");
  const [isPublished, setIsPublished] = useState(false);

  const generateContent = async()=>{
    if(!title) return toast.error('Please enter a title')
    try {
      setLoading(true)
      const {data} = await axios.post('/api/blog/generate',{prompt:title})
      if(data.success){
        quillRef.current.root.innerHTML = parse(data.content)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }finally{
      setLoading(false)
    }
  }

  const onSubmitHandler = async(e)=>{
    
    try {
      e.preventDefault();
      if(!image && !photo) return toast.error('Please add a thumbnail')
      setIsAdding(true)
      const blog ={
        title, subTitle, description: quillRef.current.root.innerHTML,
        category, isPublished, photoId: photo?.id
      }
      const formData = new FormData()
      formData.append('blog', JSON.stringify(blog))
      if(image) formData.append('image', image)

      const {data} = await axios.post(`/api/blog/add`,formData);
      if(data.success){
        toast.success(data.message)
        setImage(false)
        setPhoto(null)
        setTitle('')
        quillRef.current.root.innerHTML = ''
        setCategory('Startup')
        setSubTitle('')
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally{
      setIsAdding(false)
    }
  }

  useEffect(()=>{
    if(!quillRef.current && editorRef.current){
      quillRef.current = new Quill(editorRef.current, {theme:'snow'})
    }
  },[])

  return (
    <form onSubmit={onSubmitHandler} className='flex-1 bg-blue-50/50 text-gray-600 h-full overflow-scroll'>
      <div className='bg-white w-full max-w-3xl p-4 md:p-10 sm:m-10 shadow rounded'>

        <p>Thumbnail</p>
        <label htmlFor="image">
          <img src={image ? URL.createObjectURL(image) : photo ? photo.thumbnail : assets.upload_area} alt="" className='mt-2 h-16 rounded cursor-pointer'/>
          <input onChange={(e)=>{ if(e.target.files[0]){ setImage(e.target.files[0]); setPhoto(null) } }} type="file" accept='image/*' id='image' hidden/>
        </label>
        <button type='button' onClick={()=>setShowPicker(true)} className='mt-2 text-xs text-primary hover:underline cursor-pointer'>Search free photos</button>
        {showPicker && <PhotoPicker initialQuery={title} onClose={()=>setShowPicker(false)} onSelect={(selected)=>{ setPhoto(selected); setImage(false); setShowPicker(false) }}/>}

        <p className='mt-4'>Blog title</p>
        <input type="text" placeholder='Give your post a clear title' required className='w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded' onChange={e=>setTitle(e.target.value)} value={title}/>

        <p className='mt-4'>Sub title</p>
        <input type="text" placeholder='Summarise the post in one line' required className='w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded' onChange={e=>setSubTitle(e.target.value)} value={subTitle}/>

        <p className='mt-4'>Blog Description</p>
        <div className='max-w-lg h-74 pb-16 sm:pb-10 pt-2 relative'>
          <div ref={editorRef}></div>
          <button disabled={loading} className='absolute bottom-1 right-2 ml-2 text-xs text-white bg-black/70 px-4 py-1.5 rounded hover:underline cursor-pointer' type='button' onClick={generateContent}>Generate with AI</button>
        </div>

        <p className='mt-4'>Blog category</p>
        <select onChange={e=>setCategory(e.target.value)} name="category" className='mt-2 px-3 py-2 border text-gray-500 border-gray-300 outline-none rounded'>
          <option value="">Select category</option>
          {blogCategories.map((item, index)=>{
            return <option key={index} value={item}>{item}</option>
          })}

        </select>

        <div className='flex gap-2 mt-4'>
          <p>Publish Now</p>
          <input type="checkbox" checked={isPublished} className='scale-125 cursor-pointer' onClick={()=>setIsPublished(prev=>!prev)}/>
        </div>

        <button disabled={isAdding} type='submit' className='mt-8 w-40 h-10 bg-primary text-white rounded cursor-pointer text-sm'>{isAdding? 'Adding...':'Add Blog'}</button>

      </div>
    </form>
  )
}

export default AddBlog
