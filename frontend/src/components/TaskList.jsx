import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import TaskItem from './TaskItem.jsx'
import '../styles/TaskList.css'

const SPEED = 40 // px per second
const STEP_DURATION = 450 // ms for prev/next

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function TaskList({ tasks, emptyMessage, paused, onToggle, onEdit, onDelete }) {
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  // offset changes every frame, so it lives in a ref and is written straight to the DOM
  // instead of state (state would re-render the whole list 60 times a second)
  const offsetRef = useRef(0)
  const stepRef = useRef(0)
  const setWidthRef = useRef(0)
  const animRef = useRef(null)
  const dragRef = useRef(null)
  const draggedRef = useRef(false)
  const hoverRef = useRef(false)
  const focusRef = useRef(false)
  const dialogOpenRef = useRef(false)
  const pausedRef = useRef(paused)
  const playingRef = useRef(!reducedMotion)

  const [isPlaying, setIsPlaying] = useState(!reducedMotion)
  const [copies, setCopies] = useState(2)

  const hasTasks = tasks.length > 0

  // keeps the offset inside one set of cards; the extra "+ setWidth" handles negative values
  // from dragging right. Since every copy looks the same, jumping back by a full set is invisible.
  function wrap(value) {
    const setWidth = setWidthRef.current
    if (!setWidth) return 0
    return ((value % setWidth) + setWidth) % setWidth
  }

  useLayoutEffect(() => {
    if (!hasTasks) return

    const observer = new ResizeObserver(() => {
      const track = trackRef.current
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0
      stepRef.current = track.firstElementChild.offsetWidth + gap
      setWidthRef.current = stepRef.current * tasks.length
      offsetRef.current = wrap(offsetRef.current)
      // enough copies to cover the screen plus one extra set to scroll into
      setCopies(Math.max(2, Math.ceil(viewportRef.current.offsetWidth / setWidthRef.current) + 1))
    })
    observer.observe(viewportRef.current)
    return () => observer.disconnect()
  }, [hasTasks, tasks.length])

  useEffect(() => {
    if (!hasTasks) return

    let frameId
    let lastTime = performance.now()

    function frame(now) {
      // capped so it doesn't jump forward after the tab was in the background
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now

      const anim = animRef.current
      if (anim) {
        const progress = anim.duration ? Math.min(Math.max((now - anim.start) / anim.duration, 0), 1) : 1
        offsetRef.current = anim.from + (anim.to - anim.from) * easeOutCubic(progress)
        if (progress === 1) animRef.current = null
      } else if (
        playingRef.current &&
        !hoverRef.current &&
        !focusRef.current &&
        !dialogOpenRef.current &&
        !pausedRef.current &&
        !dragRef.current
      ) {
        offsetRef.current += SPEED * dt
      }

      trackRef.current.style.transform = `translate3d(${-wrap(offsetRef.current)}px, 0, 0)`
      frameId = requestAnimationFrame(frame)
    }

    frameId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(frameId)
  }, [hasTasks])

  // A deleted card or a closed modal never fires mouseleave/focusout, so the pause flags
  // could get stuck. Re-read them from the DOM a frame later, after React has updated it.
  function syncPauseFlags() {
    requestAnimationFrame(() => {
      const viewport = viewportRef.current
      if (!viewport) return
      const active = document.activeElement
      hoverRef.current = viewport.matches(':hover')
      focusRef.current = viewport.contains(active) && active.matches(':focus-visible')
    })
  }

  useEffect(() => {
    pausedRef.current = paused
    if (!paused) syncPauseFlags()
  }, [paused])

  useEffect(() => {
    syncPauseFlags()
  }, [tasks])

  function handleDialogChange(open) {
    dialogOpenRef.current = open
    if (!open) syncPauseFlags()
  }

  function handleFocus(e) {
    if (e.target.matches(':focus-visible')) focusRef.current = true
  }

  function handleBlur(e) {
    if (!e.currentTarget.contains(e.relatedTarget)) focusRef.current = false
  }

  function animateTo(target) {
    animRef.current = {
      from: offsetRef.current,
      to: target,
      start: performance.now(),
      duration: reducedMotion ? 0 : STEP_DURATION,
    }
  }

  function goToCard(direction) {
    const step = stepRef.current
    if (!step) return
    const current = animRef.current ? animRef.current.to : offsetRef.current
    animateTo((Math.round(current / step) + direction) * step)
  }

  function togglePlay() {
    playingRef.current = !playingRef.current
    setIsPlaying(playingRef.current)
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowLeft') goToCard(-1)
    if (e.key === 'ArrowRight') goToCard(1)
  }

  function handlePointerDown(e) {
    draggedRef.current = false
    dragRef.current = { startX: e.clientX, startOffset: offsetRef.current }
  }

  function handlePointerMove(e) {
    const drag = dragRef.current
    if (!drag) return

    const dx = e.clientX - drag.startX
    // only capture after a real move, otherwise clicking a button on a card wouldn't work
    if (!draggedRef.current && Math.abs(dx) > 5) {
      draggedRef.current = true
      animRef.current = null
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (draggedRef.current) offsetRef.current = drag.startOffset - dx
  }

  function handlePointerUp() {
    dragRef.current = null
    if (draggedRef.current) {
      animateTo(Math.round(offsetRef.current / stepRef.current) * stepRef.current)
    }
  }

  function handleClickCapture(e) {
    if (draggedRef.current) {
      e.stopPropagation()
      draggedRef.current = false
    }
  }

  if (!hasTasks) {
    return <p className="task-list-empty">{emptyMessage}</p>
  }

  return (
    <section className="task-list">
      <div className="task-list-stage">
        <button
          className="task-list-arrow task-list-prev"
          aria-label="Previous task"
          onClick={() => goToCard(-1)}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div
          className="task-list-viewport"
          ref={viewportRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => (hoverRef.current = true)}
          onMouseLeave={() => (hoverRef.current = false)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClickCapture={handleClickCapture}
        >
          <div className="task-list-track" ref={trackRef}>
            {Array.from({ length: copies }, (_, copy) =>
              tasks.map((task) => (
                <div className="task-list-slide" key={`${copy}-${task.id}`}>
                  <TaskItem
                    task={task}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onDialogChange={handleDialogChange}
                  />
                </div>
              )),
            )}
          </div>
        </div>

        <button
          className="task-list-arrow task-list-next"
          aria-label="Next task"
          onClick={() => goToCard(1)}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div className="task-list-footer">
        <span className="task-list-status">
          <span className={`task-list-status-dot${isPlaying ? ' playing' : ''}`} />
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} · {isPlaying ? 'auto-scrolling' : 'paused'}
        </span>
        <button className="task-list-play" onClick={togglePlay}>
          {isPlaying ? 'Pause' : 'Play'}
        </button>
      </div>
    </section>
  )
}

export default TaskList
