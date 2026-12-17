import assert from 'node:assert/strict'
import test from 'node:test'
import { clearRightbarResize, isRightbarResizing, noteRightbarResize } from '../../src/interaction.js'

test('noteRightbarResize coalesces a drag into one settle refresh', async () => {
  let refreshes = 0
  noteRightbarResize(() => {
    refreshes += 1
  }, 20)
  noteRightbarResize(() => {
    refreshes += 1
  }, 20)
  assert.equal(isRightbarResizing(), true)
  await new Promise((resolve) => setTimeout(resolve, 60))
  assert.equal(isRightbarResizing(), false)
  assert.equal(refreshes, 1)
})

test('clearRightbarResize cancels a pending settle refresh', async () => {
  let refreshed = false
  noteRightbarResize(() => {
    refreshed = true
  }, 20)
  clearRightbarResize()
  assert.equal(isRightbarResizing(), false)
  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.equal(refreshed, false)
})
