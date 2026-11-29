import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import TaskItem from './TaskItem.jsx'
import '../styles/TaskList.css'

const SPEED = 40
const STEP_DURATION = 450

const EMPTY_MESSAGES = {
  all: 'No tasks yet',
  pending: 'No pending tasks',
  completed: 'No completed tasks',
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function TaskList({ tasks, filter, onToggle, onEdit, onDelete }) {
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const offsetRef = useRef(0)
  const stepRef = useRef(0)
  const setWidthRef = useRef(0)
  const animRef = useRef(null)
  const dragRef = useRef(null)
  const draggedRef = useRef(false)
  const pausedRef = useRef(false)
  const playingRef = useRef(!reducedMotion)

  const [isPlaying, setIsPlaying] = useState(!reducedMotion)
  const [copies, setCopies] = useState(2)

  const hasTasks = tasks.length > 0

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
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now

      const anim = animRef.current
      if (anim) {
        const progress = anim.duration ? Math.min(Math.max((now - anim.start) / anim.duration, 0), 1) : 1
        offsetRef.current = anim.from + (anim.to - anim.from) * easeOutCubic(progress)
        if (progress === 1) animRef.current = null
      } else if (playingRef.current && !pausedRef.current && !dragRef.current) {
        offsetRef.current += SPEED * dt
      }

      trackRef.current.style.transform = `translate3d(${-wrap(offsetRef.current)}px, 0, 0)`
      frameId = requestAnimationFrame(frame)
    }

    frameId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(frameId)
  }, [hasTasks])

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
    // Pointer capture only starts after a real move, so clicks on card buttons still work.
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
    return <p className="task-list-empty">{EMPTY_MESSAGES[filter]}</p>
  }

  return (
    <section className="task-list">
      <div className="task-list-controls">
        <button onClick={() => goToCard(-1)}>‹</button>
        <button onClick={togglePlay}>{isPlaying ? 'Pause' : 'Play'}</button>
        <button onClick={() => goToCard(1)}>›</button>
      </div>

      <div
        className="task-list-viewport"
        ref={viewportRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => (pausedRef.current = true)}
        onMouseLeave={() => (pausedRef.current = false)}
        onFocus={() => (pausedRef.current = true)}
        onBlur={() => (pausedRef.current = false)}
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
                <TaskItem task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
              </div>
            )),
          )}
        </div>
      </div>
    </section>
  )
}

export default TaskList
