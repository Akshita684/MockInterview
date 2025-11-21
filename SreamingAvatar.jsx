
import { useState } from 'react'

// --- Constants ---
const CONTAINER_ID = 'akool-avatar-container'
const AKOOL_TOKEN = 'AKOOL_TOKEN' // Replace with your real API token
const AVATAR_ID = 'dvp_Tristan_cloth2_1080P'
const AKOOL_SDK_URL = 'https://cdn.jsdelivr.net/gh/pigmore/docs/streamingAvatar-min.js'
const AKOOL_SDK_SCRIPT_ID = 'akool-streaming-avatar-sdk'



function StreamingAvatar(){
      // --- State ---
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sessionStarted, setSessionStarted] = useState(false)

   // --- Load Akool SDK script ---
  useEffect(() => {
    if (!document.getElementById(AKOOL_SDK_SCRIPT_ID)) {
      const script = document.createElement('script')
      script.id = AKOOL_SDK_SCRIPT_ID
      script.src = AKOOL_SDK_URL
      script.async = true

      script.onload = () => {
        console.log('✅ Akool SDK loaded')
      }

      script.onerror = () => {
        console.error('❌ Failed to load Akool SDK')
        setError('Failed to load Akool SDK. Please refresh the page.')
      }

      document.body.appendChild(script)
    }
  }, [])

   // --- Start a new avatar session ---
  const handleCreateSession = async () => {
    setLoading(true)
    setError('')

    try {
      // 1. Create session via Akool API
      const response = await fetch('https://developer-api.akool.com/avatars/streaming.create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${AKOOL_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          avatarId: AVATAR_ID,
          quality: '1080p',
        }),
      })

      const result = await response.json()

      // 2. If session created, initialize the avatar
      if (result.code === 1000) {
        // Wait for SDK to be ready (optional, for safety)
        await new Promise(resolve => setTimeout(resolve, 1000))

        if (window.StreamingAvatar) {
          const avatar = new window.StreamingAvatar({ token: AKOOL_TOKEN })
          avatar.initDom(CONTAINER_ID)
          setSessionStarted(true)
          console.log('🎬 Avatar session started')
        } else {
          setError('Avatar SDK not loaded. Please refresh the page.')
        }
      } else {
        setError(`Session Error: ${result.msg || 'Failed to create session'}`)
      }
    } catch (err) {
      console.error(err)
      setError(`Failed to create session: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }
   // --- Render ---
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-8">
      <h2 className="text-3xl font-bold mb-4 text-gray-800">Akool Streaming Avatar Demo</h2>

      {/* Error message */}
      {error && (
        <div className="mb-2 px-4 py-2 bg-red-100 text-red-700 rounded">
          ❌ {error}
        </div>
      )}

      {/* Loading indicator */}
      {loading && (
        <div className="mb-2 text-gray-500">⏳ Loading...</div>
      )}

      {/* Start session button */}
      <div className="mb-4">
        <button
          onClick={handleCreateSession}
          disabled={loading}
          className={`px-6 py-2 rounded text-white font-semibold transition-colors duration-200 ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Starting..." : "Start Avatar Session"}
        </button>
      </div>

      {/* Avatar container */}
      <div id={CONTAINER_ID} className="w-full h-[480px] border rounded-lg bg-white shadow-inner flex items-center justify-center">
        {!sessionStarted && !loading && (
          <div className="text-center">
            👆 Click “Start Avatar Session” to begin
            <br />
            <span className="text-xs text-gray-400">
              Check console (F12) for detailed logs
            </span>
          </div>
        )}

        {sessionStarted && loading && (
          <div className="text-center">
            ⚙️ Initializing avatar...
            <br />
            <span className="text-xs text-gray-400">
              This may take a few seconds
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default StreamingAvatar