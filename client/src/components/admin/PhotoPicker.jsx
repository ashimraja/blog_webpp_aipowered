import React, { useState } from 'react'
import toast from 'react-hot-toast'

// Openverse needs no API key. It allows about 10 searches a day per connection, so
// the browser calls it directly and results are kept until the page is reloaded.
const cache = new Map()

const searchPhotos = async (query, page) => {
  const key = `${page}:${query.trim().toLowerCase()}`
  if (cache.has(key)) return cache.get(key)

  const params = new URLSearchParams({ q: query.trim(), page, page_size: 20, license: 'cc0,pdm', source: 'stocksnap,rawpixel', category: 'photograph', aspect_ratio: 'wide' })
  // fetch, not the shared axios instance, so the admin token is not sent to Openverse
  const response = await fetch(`https://api.openverse.org/v1/images/?${params}`)
  if (response.status === 429) throw new Error('Daily photo search limit reached. Try again tomorrow or upload an image.')
  if (!response.ok) throw new Error(`Photo search failed (${response.status})`)

  const data = await response.json()
  const result = {
    hasMore: page < data.page_count,
    photos: data.results.map((photo) => ({
      id: photo.id,
      alt: photo.title,
      photographer: photo.creator || photo.source,
      url: photo.foreign_landing_url,
      thumbnail: photo.url,
    })),
  }
  cache.set(key, result)
  return result
}

const PhotoPicker = ({ initialQuery = '', busy = false, onSelect, onClose }) => {

  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)

  const search = async (searchQuery, page) => {
    if (!searchQuery.trim()) return toast.error('Enter something to search for')
    try {
      setLoading(true)
      const { photos, hasMore } = await searchPhotos(searchQuery, page)
      setResults((prev) => ({
        query: searchQuery,
        page,
        hasMore,
        photos: page === 1 ? photos : [...prev.photos, ...photos],
      }))
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Not a <form>: the picker is opened from inside the Add Blog form
  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!loading) search(query, 1)
    }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50' onClick={onClose}>
      <div role='dialog' aria-modal='true' aria-label='Search free photos' onClick={(e) => e.stopPropagation()} className='flex flex-col w-full max-w-3xl max-h-[85vh] p-5 bg-white rounded-lg text-sm text-gray-600'>
        <div className='flex items-center justify-between mb-4'>
          <p className='text-base font-medium text-gray-800'>Search free photos</p>
          <button type='button' onClick={onClose} className='cursor-pointer hover:underline'>Close</button>
        </div>

        <div className='flex gap-2'>
          <input autoFocus type='text' aria-label='Search photos' placeholder='e.g. football stadium' value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown} className='w-full p-2 border border-gray-300 outline-none rounded' />
          <button type='button' disabled={loading} onClick={() => search(query, 1)} className='px-6 bg-primary text-white rounded cursor-pointer disabled:opacity-60'>{loading ? 'Searching...' : 'Search'}</button>
        </div>

        <div className='flex-1 mt-4 overflow-y-auto'>
          {results?.photos.length === 0 && <p className='py-8 text-center'>No photos found for "{results.query}". Try a simpler word, such as "sports" or "office".</p>}
          <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
            {results?.photos.map((photo) => (
              <div key={photo.id}>
                <button type='button' disabled={busy} onClick={() => onSelect(photo)} className='block w-full cursor-pointer disabled:opacity-60'>
                  <img src={photo.thumbnail} alt={photo.alt || 'Stock photo'} className='w-full aspect-video object-cover rounded bg-gray-100' />
                </button>
                <a href={photo.url} target='_blank' rel='noopener noreferrer' className='block mt-1 text-xs truncate hover:underline'>Photo by {photo.photographer}</a>
              </div>
            ))}
          </div>
          {results?.hasMore && (
            <button type='button' disabled={loading} onClick={() => search(results.query, results.page + 1)} className='block mx-auto mt-4 px-4 py-1.5 border rounded cursor-pointer disabled:opacity-60'>Load more</button>
          )}
        </div>

        <p className='mt-4 text-xs'>
          {busy ? 'Saving image...' : <>Photo search made using <a href='https://openverse.org' target='_blank' rel='noopener noreferrer' className='underline'>Openverse</a>, which does not endorse or certify this site.</>}
        </p>
      </div>
    </div>
  )
}

export default PhotoPicker
