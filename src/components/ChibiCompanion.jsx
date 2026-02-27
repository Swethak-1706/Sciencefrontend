import { useEffect, useState } from 'react'
import './ChibiCompanion.css'

function ChibiCompanion({ triggerKey }) {
  const [isBouncing, setIsBouncing] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    if (!triggerKey) return
    setIsBouncing(true)
    const timer = setTimeout(() => setIsBouncing(false), 450)
    return () => clearTimeout(timer)
  }, [triggerKey])

  return (
    <aside className="chibi-companion" style={{ background: 'white', padding: 0, margin: 0 }}>
      <div className={`chibi-float ${isBouncing ? 'chibi-load-bounce' : ''}`} style={{ background: 'white', padding: 0, margin: 0 }}>
        {!imageFailed ? (
          <div className="chibi-figure-wrap" style={{ background: 'white', padding: 0, margin: 0 }}>
            <img
              src="/chibi-companion-reference.png"
              alt="Animated chibi companion"
              className="chibi-figure-img"
              style={{
                objectPosition: 'center center',
                opacity: 1,
                background: 'white',
                objectFit: 'contain',
                display: 'block',
              }}
              onError={() => setImageFailed(true)}
            />
            <div className="chibi-blink-overlay absolute left-1/2 top-[35%] h-4 w-[52%] -translate-x-1/2 rounded-full bg-slate-100/30" />
          </div>
        ) : (
          <div className="relative h-full w-full bg-white flex items-center justify-center">
            <div className="absolute bottom-3 left-1/2 h-16 w-14 -translate-x-1/2 rounded-2xl bg-slate-800" />
            <div className="absolute bottom-[4.5rem] left-1/2 h-10 w-20 -translate-x-1/2 rounded-2xl bg-slate-700" />
            <div className="absolute bottom-[8.7rem] left-1/2 h-16 w-24 -translate-x-1/2 rounded-full bg-slate-300" />
            <div className="absolute bottom-[12.5rem] left-1/2 h-7 w-24 -translate-x-1/2 rounded-t-full bg-slate-900" />
            <div className="absolute bottom-[11.2rem] left-8 h-6 w-6 rounded-full bg-white" />
            <div className="absolute bottom-[11.2rem] right-8 h-6 w-6 rounded-full bg-white" />
            <div className="absolute bottom-[11.8rem] left-[2.45rem] h-2.5 w-1.5 rounded-full bg-slate-900" />
            <div className="absolute bottom-[11.8rem] right-[2.45rem] h-2.5 w-1.5 rounded-full bg-slate-900" />
          </div>
        )}
      </div>
    </aside>
  )
}

export default ChibiCompanion
