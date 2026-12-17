/**
 * Shared interaction state for a right-sidebar resize drag.
 *
 * The right panel's ResizeObserver fires once per animation frame while the
 * sidebar is dragged. A full background refresh is far too expensive for that
 * path (document-wide selectors, ancestor style reads and per-turn geometry), so
 * the observers defer their work while the width is actively changing and run
 * one full refresh after the width settles.
 */

/** Whether the right sidebar is currently being resized. */
let rightbarResizing = false

/** Pending timer that marks the resize as settled. */
let settleTimer = 0

/** Callback to run once the width stops changing. */
let settleCallback = null

/**
 * Whether a right-sidebar resize is in progress or still settling.
 * @returns whether expensive refreshes should be deferred.
 */
export function isRightbarResizing() {
  return rightbarResizing
}

/**
 * Record one right-panel width change and schedule one full refresh after the
 * width stops changing. Repeated calls during a drag keep resetting the delay.
 * @param callback - full refresh to run after the drag settles.
 * @param delay - quiet period in milliseconds before the full refresh.
 */
export function noteRightbarResize(callback, delay = 140) {
  rightbarResizing = true
  settleCallback = typeof callback === 'function' ? callback : null
  if (typeof setTimeout !== 'function') return
  if (settleTimer !== 0) clearTimeout(settleTimer)
  settleTimer = setTimeout(() => {
    settleTimer = 0
    rightbarResizing = false
    const run = settleCallback
    settleCallback = null
    if (run !== null) run()
  }, delay)
}

/** Cancel a pending settle callback and forget the drag state. */
export function clearRightbarResize() {
  if (settleTimer !== 0 && typeof clearTimeout === 'function') clearTimeout(settleTimer)
  settleTimer = 0
  rightbarResizing = false
  settleCallback = null
}
