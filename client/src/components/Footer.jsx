import React from 'react'
import { assets, blogCategories } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

const Footer = () => {

  const { navigate, setInput, setMenu } = useAppContext()

  const openTopic = (topic) => {
    setInput('')
    setMenu(topic)
    navigate('/')
    window.scrollTo(0, 0)
  }

  return (
    <div className='px-6 md:px-16 lg:px-24 xl:px-32 bg-primary/3'>
      <div className='flex flex-col md:flex-row items-start justify-between gap-10 py-10 border-b border-gray-500/30 text-gray-500'>

        <div>
            <img src={assets.logo} alt="Quickblog" className='w-32 sm:w-44'/>
            <p className='max-w-[410px] mt-6'>Quickblog publishes articles on technology, startups, lifestyle and finance. Read what interests you and join the conversation in the comments.</p>
        </div>

        <div className='flex flex-wrap gap-12 md:gap-20'>
            <div>
                <h3 className='font-semibold text-base text-gray-900 md:mb-5 mb-2'>Topics</h3>
                <ul className='text-sm space-y-1'>
                    {blogCategories.filter((topic) => topic !== 'All').map((topic) => (
                        <li key={topic}>
                            <button onClick={() => openTopic(topic)} className='hover:underline transition cursor-pointer'>{topic}</button>
                        </li>
                    ))}
                </ul>
            </div>
            <div>
                <h3 className='font-semibold text-base text-gray-900 md:mb-5 mb-2'>Quickblog</h3>
                <ul className='text-sm space-y-1'>
                    <li><button onClick={() => openTopic('All')} className='hover:underline transition cursor-pointer'>All articles</button></li>
                    <li><button onClick={() => navigate('/admin')} className='hover:underline transition cursor-pointer'>Admin</button></li>
                </ul>
            </div>
        </div>

      </div>
      <p className='py-4 text-center text-sm md:text-base text-gray-500'>© {new Date().getFullYear()} Quickblog. All rights reserved.</p>
    </div>
  )
}

export default Footer
