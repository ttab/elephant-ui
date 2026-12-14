import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from '@/components/ui/command'

function renderBasic(onSelect = () => {}) {
  render(
    <Command>
      <CommandInput placeholder='search' />
      <CommandList>
        <CommandEmpty>nothing found</CommandEmpty>
        <CommandGroup>
          <CommandItem value='apple' onSelect={onSelect}>Apple</CommandItem>
          <CommandItem value='banana' onSelect={onSelect}>Banana</CommandItem>
          <CommandItem value='cherry' onSelect={onSelect}>Cherry</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

describe('Command', () => {
  describe('typing filters items', () => {
    it('filters list as user types', async () => {
      const user = userEvent.setup()
      renderBasic()

      expect(screen.getByText('Apple')).toBeInTheDocument()
      expect(screen.getByText('Banana')).toBeInTheDocument()

      await user.click(screen.getByPlaceholderText('search'))
      await user.keyboard('ban')

      await waitFor(() => {
        expect(screen.queryByText('Apple')).toBeNull()
      })
      expect(screen.getByText('Banana')).toBeInTheDocument()
    })

    it('shows CommandEmpty when no matches', async () => {
      const user = userEvent.setup()
      renderBasic()

      await user.click(screen.getByPlaceholderText('search'))
      await user.keyboard('zzz')

      expect(await screen.findByText('nothing found')).toBeInTheDocument()
    })
  })

  describe('keyboard navigation', () => {
    it('arrow keys move highlight between items', async () => {
      const user = userEvent.setup()
      renderBasic()

      const input = screen.getByPlaceholderText('search')
      input.focus()

      await user.keyboard('{ArrowDown}')
      const banana = screen.getByText('Banana').closest('[cmdk-item]')
      expect(banana).toHaveAttribute('aria-selected', 'true')

      await user.keyboard('{ArrowDown}')
      const cherry = screen.getByText('Cherry').closest('[cmdk-item]')
      expect(cherry).toHaveAttribute('aria-selected', 'true')
    })

    it('Enter activates the highlighted item', async () => {
      const user = userEvent.setup()
      const handleSelect = vi.fn()
      renderBasic(handleSelect)

      const input = screen.getByPlaceholderText('search')
      input.focus()

      await user.keyboard('{Enter}')

      expect(handleSelect).toHaveBeenCalled()
      expect(handleSelect.mock.calls[0][0]).toBe('apple')
    })
  })

  describe('CommandDialog', () => {
    it('renders the dialog wrapper around a Command', async () => {
      render(
        <CommandDialog open>
          <CommandInput placeholder='cmd-search' />
          <CommandList>
            <CommandGroup>
              <CommandItem value='one'>One</CommandItem>
              <CommandItem value='two'>Two</CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      )

      expect(await screen.findByPlaceholderText('cmd-search')).toBeInTheDocument()
      expect(screen.getByText('One')).toBeInTheDocument()
    })
  })

  describe('CommandSeparator and CommandShortcut', () => {
    it('renders separator and shortcut with forwarded classes', () => {
      render(
        <Command>
          <CommandList>
            <CommandGroup>
              <CommandItem value='one'>
                One
                <CommandShortcut className='kbd-x'>⌘1</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator className='sep-x' />
            <CommandGroup>
              <CommandItem value='two'>Two</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      )

      expect(screen.getByText('⌘1')).toHaveClass('kbd-x')
      const sep = document.querySelector('.sep-x')
      expect(sep).not.toBeNull()
    })
  })

  describe('regression: data-selected highlight styling (#2)', () => {
    it('CommandItem uses bare data-[selected=true], as quoted true never matches cmdk', () => {
      renderBasic()

      const item = screen.getByText('Apple').closest('[cmdk-item]')
      expect(item).not.toBeNull()
      const highlighted = item?.getAttribute('aria-selected')
      expect(highlighted).toBe('true')

      expect(item?.className).toMatch(/data-\[selected=true\]:bg-accent/)
      expect(item?.className).not.toMatch(/data-\[selected='true'\]/)
    })
  })
})
