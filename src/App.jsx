import { useState } from 'react'
import './App.css'

function App() {
  const [videoUrls, setVideoUrls] = useState(['', ''])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleUrlChange = (index, value) => {
    const newUrls = [...videoUrls]
    newUrls[index] = value
    setVideoUrls(newUrls)
  }

  const addUrlField = () => {
    if (videoUrls.length < 5) {
      setVideoUrls([...videoUrls, ''])
    }
  }

  const removeUrlField = (index) => {
    if (videoUrls.length > 2) {
      setVideoUrls(videoUrls.filter((_, i) => i !== index))
    }
  }

  const fillDemoUrls = () => {
    setVideoUrls([
      'https://videos.demoflair.com/1.mp4',
      'https://videos.demoflair.com/2.mp4'
    ])
    setError(null)
    setResult(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setResult(null)

    // Filter out empty URLs
    const filledUrls = videoUrls.filter(url => url.trim() !== '')

    // Validate URL count
    if (filledUrls.length < 2) {
      setError('Please provide at least 2 video URLs')
      return
    }

    if (filledUrls.length > 5) {
      setError('Maximum 5 video URLs allowed')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/merge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videos: filledUrls
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to merge videos')
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err.message || 'An error occurred while merging videos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header>
        <h1>🎬 Video Merger</h1>
        <p>Merge 2-5 videos using FFmpeg on Cloudflare</p>
        <button
          type="button"
          onClick={fillDemoUrls}
          className="demo-btn"
        >
          ✨ Try Demo
        </button>
      </header>

      <form onSubmit={handleSubmit} className="video-form">
        <div className="url-inputs">
          {videoUrls.map((url, index) => (
            <div key={index} className="url-input-group">
              <label htmlFor={`url-${index}`}>Video URL {index + 1}</label>
              <div className="input-wrapper">
                <input
                  id={`url-${index}`}
                  type="url"
                  value={url}
                  onChange={(e) => handleUrlChange(index, e.target.value)}
                  placeholder="https://example.com/video.mp4"
                  required={index < 2}
                />
                {videoUrls.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeUrlField(index)}
                    className="remove-btn"
                    aria-label="Remove URL"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="button-group">
          {videoUrls.length < 5 && (
            <button
              type="button"
              onClick={addUrlField}
              className="add-btn"
            >
              + Add Video URL
            </button>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="submit-btn"
          >
            {loading ? 'Merging Videos...' : 'Merge Videos'}
          </button>
        </div>

        {error && (
          <div className="message error">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="message success">
            <strong>Success!</strong> Videos merged successfully!
            <div className="result-details">
              {result.download_url && (
                <a 
                  href={result.download_url} 
                  download
                  className="download-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  🎥 Download Merged Video
                </a>
              )}
              <p className="small-text">{result.message}</p>
              <p className="small-text"><strong>Object Key:</strong> {result.r2_object_key}</p>
            </div>
          </div>
        )}
      </form>

      <footer>
        <p>Powered by Vite + React + Cloudflare Workers + Containers</p>
      </footer>
    </div>
  )
}

export default App
