import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Tooltip } from '@/components/ui/tooltip'

afterEach(() => {
  vi.useRealTimers()
})

describe('Tooltip', () => {
  describe('convenience wrapper', () => {
    it('renders children inside the trigger', () => {
      render(
        <Tooltip content='hint'>
          <button type='button'>hover me</button>
        </Tooltip>
      )

      expect(screen.getByRole('button', { name: 'hover me' })).toBeInTheDocument()
    })

    it('shows content on hover', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <Tooltip content='hint text'>
          <button type='button'>hover me</button>
        </Tooltip>
      )

      expect(screen.queryByText('hint text')).toBeNull()

      await user.hover(screen.getByRole('button', { name: 'hover me' }))

      expect(await screen.findByText('hint text', undefined, { timeout: 3000 }))
        .toBeInTheDocument()
    })

    it('accepts ReactNode content (not just strings)', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <Tooltip content={<strong>bold hint</strong>}>
          <button type='button'>hover me</button>
        </Tooltip>
      )

      await user.hover(screen.getByRole('button', { name: 'hover me' }))

      const hint = await screen.findByText('bold hint', undefined, { timeout: 3000 })
      expect(hint.tagName).toBe('STRONG')
    })

    it('hides content when no longer hovered', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <div>
          <Tooltip content='hint text'>
            <button type='button'>hover me</button>
          </Tooltip>
          <button type='button'>other</button>
        </div>
      )

      const trigger = screen.getByRole('button', { name: 'hover me' })
      await user.hover(trigger)
      await screen.findByText('hint text', undefined, { timeout: 3000 })

      await user.unhover(trigger)
      await user.hover(screen.getByRole('button', { name: 'other' }))

      await waitFor(() => {
        expect(screen.queryByText('hint text')).toBeNull()
      }, { timeout: 3000 })
    })
  })

  describe('disabled', () => {
    it('shows nothing on hover', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime, pointerEventsCheck: 0
      })
      render(
        <Tooltip content='hint text' disabled>
          <button type='button'>hover me</button>
        </Tooltip>
      )

      await user.hover(screen.getByRole('button', { name: 'hover me' }))
      await act(() => vi.advanceTimersByTimeAsync(800))

      expect(screen.queryByText('hint text')).toBeNull()
    })

    it('shows on hover once enabled, over the same trigger and children', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const { rerender } = render(
        <Tooltip content='hint text' disabled>
          <button type='button'>hover me</button>
        </Tooltip>
      )
      const button = screen.getByRole('button', { name: 'hover me' })

      rerender(
        <Tooltip content='hint text' disabled={false}>
          <button type='button'>hover me</button>
        </Tooltip>
      )
      expect(screen.getByRole('button', { name: 'hover me' })).toBe(button)

      await user.hover(button)
      expect(await screen.findByText('hint text', undefined, { timeout: 3000 }))
        .toBeInTheDocument()
    })
  })

  describe('triggerClassName', () => {
    it('reaches the span the children are wrapped in', () => {
      render(
        <Tooltip content='hint' triggerClassName='flex flex-col'>
          <button type='button'>hover me</button>
        </Tooltip>
      )

      const trigger = screen.getByRole('button', { name: 'hover me' }).parentElement
      expect(trigger?.tagName).toBe('SPAN')
      expect(trigger).toHaveClass('flex', 'flex-col')
    })
  })
})
