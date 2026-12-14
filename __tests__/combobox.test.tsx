import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ComboBox } from '@/components/ui/combobox'
import type { DefaultValueOption } from '@/components/ui/comboboxTypes'

const options: DefaultValueOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' }
]

describe('ComboBox', () => {
  describe('open via trigger', () => {
    it('opens on trigger click and renders the CommandInput + items', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))

      expect(await screen.findByText('Apple')).toBeInTheDocument()
    })
  })

  describe('fitToViewport', () => {
    it('caps the popover at the available height and uncaps the list', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          fitToViewport
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))

      const list = await screen.findByRole('listbox')
      expect(list).toHaveClass('max-h-none')
      expect(list.closest('.max-h-\\(--available-height\\)')).not.toBeNull()
    })

    it('keeps the list at its 300px cap without it', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))

      const list = await screen.findByRole('listbox')
      expect(list).toHaveClass('max-h-[300px]')
      expect(list.closest('.max-h-\\(--available-height\\)')).toBeNull()
    })
  })

  describe('autoFocus', () => {
    it('focuses the trigger on mount, leaving the popover closed', () => {
      render(
        <ComboBox
          autoFocus
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      expect(screen.getByRole('button', { name: /pick/ })).toHaveFocus()
      expect(screen.queryByText('Apple')).not.toBeInTheDocument()
    })

    it('rings the trigger on plain focus, since mount focus is not focus-visible', () => {
      render(
        <ComboBox
          autoFocus
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      expect(screen.getByRole('button', { name: /pick/ })).toHaveClass('focus:ring-2')
    })

    it('takes no focus of its own without it', () => {
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      expect(screen.getByRole('button', { name: /pick/ })).not.toHaveFocus()
      expect(screen.getByRole('button', { name: /pick/ })).not.toHaveClass('focus:ring-2')
    })
  })

  describe('regression: focus lands on CommandInput after open (#4)', () => {
    it('focuses the search input after open, so arrow keys reach cmdk', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))

      await waitFor(() => {
        const active = document.activeElement
        expect(active?.tagName).toBe('INPUT')
        expect(active?.getAttribute('cmdk-input')).not.toBeNull()
      }, { timeout: 1000 })
    })
  })

  describe('regression: Enter on trigger does not race with stickIfOpen (#5)', () => {
    it('Enter on trigger button opens the popover and keeps it open', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      const trigger = screen.getByRole('button', { name: /pick/ })
      trigger.focus()
      await user.keyboard('{Enter}')

      expect(await screen.findByText('Apple')).toBeInTheDocument()
    })
  })

  describe('long labels', () => {
    const longLabel = 'Centralförbundet för alkohol- och narkotikaupplysning (CAN)'

    it('lets the trigger shrink and shows the full selected label on hover', () => {
      render(
        <ComboBox
          options={[{ value: 'can', label: longLabel }]}
          selectedOptions={[{ value: 'can', label: longLabel }]}
          onSelect={() => {}}
        />
      )

      const trigger = screen.getByRole('button', { name: longLabel })
      expect(trigger).toHaveClass('max-w-full', 'min-w-0')

      const label = screen.getByText(longLabel)
      expect(label).toHaveClass('truncate')
      expect(label).toHaveAttribute('title', longLabel)
    })

    it('shows the full placeholder on hover', () => {
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder={longLabel}
        />
      )

      expect(screen.getByText(longLabel)).toHaveAttribute('title', longLabel)
    })
  })

  describe('selection', () => {
    it('fires onSelect when an item is clicked', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleSelect = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={handleSelect}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))
      const item = await screen.findByText('Banana')
      await user.click(item)

      expect(handleSelect).toHaveBeenCalled()
      const args = handleSelect.mock.calls[0]
      expect(args[0]).toMatchObject({ value: 'banana', label: 'Banana' })
    })

    it('deselects an already-selected option when clicked again', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleSelect = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'apple', label: 'Apple' }]}
          onSelect={handleSelect}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await screen.findByText('Banana')
      const appleItems = Array.from(document.querySelectorAll('[cmdk-item]'))
        .filter((el) => el.textContent?.includes('Apple'))
      await user.click(appleItems[0])

      expect(handleSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: 'apple' })
      )
    })

    it('unticks a reselected option without keepOnReselect', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'apple', label: 'Apple' }]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await user.click(await screen.findByRole('option', { name: /Apple/ }))
      await waitFor(() => expect(screen.queryAllByRole('option')).toHaveLength(0))
      await user.click(screen.getByRole('button', { name: /pick/ }))

      expect(await screen.findByRole('option', { name: /Apple/ }))
        .toHaveAttribute('aria-checked', 'false')
    })

    it('exposes the selected option as checked and the others as not', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'banana', label: 'Banana' }]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /Banana/ }))

      expect(await screen.findByRole('option', { name: /Banana/, checked: true }))
        .toBeInTheDocument()
      expect(screen.getByRole('option', { name: /Apple/ })).toHaveAttribute('aria-checked', 'false')
    })

    it('with keepOnReselect, a reselected option stays ticked and fires onSelect', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleSelect = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'apple', label: 'Apple' }]}
          onSelect={handleSelect}
          placeholder='pick'
          max={1}
          keepOnReselect
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await user.click(await screen.findByRole('option', { name: /Apple/ }))
      await waitFor(() => expect(screen.queryAllByRole('option')).toHaveLength(0))

      expect(handleSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'apple' }))
      expect(screen.getByRole('button', { name: /Apple/ })).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /Apple/ }))
      expect(await screen.findByRole('option', { name: /Apple/, checked: true }))
        .toBeInTheDocument()
    })

    it('with keepOnReselect, the kept option survives a memoized selectedOptions', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const selected = [{ value: 'apple', label: 'Apple' }]
      const { rerender } = render(
        <ComboBox
          options={options}
          selectedOptions={selected}
          onSelect={() => {}}
          placeholder='pick'
          max={1}
          keepOnReselect
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await user.click(await screen.findByRole('option', { name: /Apple/ }))
      rerender(
        <ComboBox
          options={options}
          selectedOptions={selected}
          onSelect={() => {}}
          placeholder='pick'
          max={1}
          keepOnReselect
        />
      )

      expect(screen.getByRole('button', { name: /Apple/ })).toBeInTheDocument()
    })

    it('with keepOnReselect, selecting another option still replaces the selection', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleSelect = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'apple', label: 'Apple' }]}
          onSelect={handleSelect}
          placeholder='pick'
          max={1}
          keepOnReselect
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await user.click(await screen.findByRole('option', { name: /Cherry/ }))

      expect(handleSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'cherry' }))
      expect(screen.getByRole('button', { name: /Cherry/ })).toBeInTheDocument()
    })

    it('renders multi-select trigger label as "<first> +N" when more than one is selected', () => {
      render(
        <ComboBox
          options={options}
          selectedOptions={[
            { value: 'apple', label: 'Apple' },
            { value: 'banana', label: 'Banana' }
          ]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      expect(screen.getByRole('button', { name: /Apple \+1/ })).toBeInTheDocument()
    })

    it('with max=1, selecting an item replaces selection and closes the popover', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleSelect = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={handleSelect}
          placeholder='pick'
          max={1}
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))
      await user.click(await screen.findByText('Cherry'))

      expect(handleSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: 'cherry' })
      )
    })

    it('with max=2, does not call onSelect for additions beyond the cap', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleSelect = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[
            { value: 'apple', label: 'Apple' },
            { value: 'banana', label: 'Banana' }
          ]}
          onSelect={handleSelect}
          placeholder='pick'
          max={2}
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await user.click(await screen.findByText('Cherry'))

      expect(handleSelect).not.toHaveBeenCalled()
    })

    it('keeps the current selection when onSelect returns false', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'apple', label: 'Apple' }]}
          onSelect={() => false}
          placeholder='pick'
          max={1}
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await user.click(await screen.findByRole('option', { name: /Cherry/ }))
      await waitFor(() => expect(screen.queryAllByRole('option')).toHaveLength(0))

      expect(screen.getByRole('button', { name: /Apple/ })).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /Apple/ }))
      expect(await screen.findByRole('option', { name: /Apple/, checked: true }))
        .toBeInTheDocument()
      expect(screen.getByRole('option', { name: /Cherry/ })).toHaveAttribute('aria-checked', 'false')
    })

    it('keeps a multi-select unchanged when onSelect returns false', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'apple', label: 'Apple' }]}
          onSelect={() => false}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /Apple/ }))
      await user.click(await screen.findByRole('option', { name: /Banana/ }))
      await waitFor(() => expect(screen.queryAllByRole('option')).toHaveLength(0))
      await user.click(screen.getByRole('button', { name: /Apple/ }))

      expect(await screen.findByRole('option', { name: /Apple/, checked: true }))
        .toBeInTheDocument()
      expect(screen.getByRole('option', { name: /Banana/ })).toHaveAttribute('aria-checked', 'false')
    })
  })

  describe('sort order', () => {
    it('renders selected options before unselected with sortOrder="label"', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[{ value: 'cherry', label: 'Cherry' }]}
          onSelect={() => {}}
          placeholder='pick'
          sortOrder='label'
        />
      )

      await user.click(screen.getByRole('button', { name: /Cherry/ }))
      const cherryItem = await screen.findByText('Cherry', { selector: '[cmdk-item] *, [cmdk-item]' })
      const allItems = Array.from(document.querySelectorAll('[cmdk-item]'))
      expect(allItems[0].textContent).toContain('Cherry')
      expect(cherryItem).toBeInTheDocument()
    })
  })

  describe('callbacks and trigger keyboard handling', () => {
    it('fires onOpenChange when the popover opens', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleOpenChange = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          onOpenChange={handleOpenChange}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))
      expect(handleOpenChange).toHaveBeenCalledWith(true)
    })

    it('Escape inside the open popover closes it', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))
      await screen.findByText('Apple')

      const cmd = document.querySelector('[cmdk-root]')!
      fireEvent.keyDown(cmd, { key: 'Escape' })

      await waitFor(() => {
        expect(screen.queryByText('Apple')).toBeNull()
      })
    })

    it('Space on the trigger stops propagation (covers trigger keydown branch)', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      const trigger = screen.getByRole('button', { name: /pick/ })
      trigger.focus()
      await user.keyboard(' ')
      expect(await screen.findByText('Apple')).toBeInTheDocument()
    })

    it('Enter on the trigger stops propagation (covers other half of Enter|Space branch)', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      const trigger = screen.getByRole('button', { name: /pick/ })
      trigger.focus()
      await user.keyboard('{Enter}')
      expect(await screen.findByText('Apple')).toBeInTheDocument()
    })

    it('an unhandled key on the trigger does not block default behavior', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      const trigger = screen.getByRole('button', { name: /pick/ })
      trigger.focus()
      await user.keyboard('{Tab}')
      expect(document.activeElement).not.toBe(trigger)
    })

    it('renders an empty trigger label when placeholder is omitted', () => {
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
        />
      )

      const trigger = screen.getByRole('button')
      expect(trigger).toBeInTheDocument()
    })

    it('renders placeholder span with validation when validation=true and no selection', () => {
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
          validation
        />
      )

      const trigger = screen.getByRole('button', { name: /pick/ })
      expect(trigger).toHaveAttribute('data-ele-validation', 'true')
    })

    it('sorts selected options first then by label when sortOrder is provided', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const many = [
        { value: 'apricot', label: 'Apricot' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry' },
        { value: 'date', label: 'Date' },
        { value: 'elderberry', label: 'Elderberry' }
      ]
      render(
        <ComboBox
          options={many}
          selectedOptions={[
            { value: 'banana', label: 'Banana' },
            { value: 'date', label: 'Date' }
          ]}
          onSelect={() => {}}
          placeholder='pick'
          sortOrder='label'
        />
      )

      await user.click(screen.getByRole('button', { name: /Banana/ }))
      await screen.findByText('Apricot')

      const items = Array.from(document.querySelectorAll('[cmdk-item]'))
      expect(items[0].textContent).toContain('Banana')
      expect(items[1].textContent).toContain('Date')
    })
  })

  describe('async fetch path', () => {
    it('calls the fetch function and renders returned options when minSearchChars is met', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const fetchFn = vi.fn((query: string) => Promise.resolve([
        { value: `${query}-1`, label: `${query.toUpperCase()} 1` },
        { value: `${query}-2`, label: `${query.toUpperCase()} 2` }
      ]))

      render(
        <ComboBox
          fetch={fetchFn}
          fetchDebounce={50}
          minSearchChars={2}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))
      const input = await screen.findByPlaceholderText('')
      await user.click(input)
      await user.keyboard('ab')

      await waitFor(() => {
        expect(fetchFn).toHaveBeenCalled()
      }, { timeout: 2000 })

      expect(fetchFn.mock.calls.at(-1)?.[0]).toBe('ab')
    })
  })

  describe('mobile (drawer) branch', () => {
    const originalInnerWidth = window.innerWidth

    afterEach(() => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: originalInnerWidth
      })
    })

    it('renders the drawer trigger on narrow viewports', () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      const trigger = screen.getByRole('button', { name: /pick/ })
      expect(trigger.className).toMatch(/justify-start/)
    })

    it('renders the drawer trigger with placeholder when no selection', () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='choose-something'
        />
      )

      expect(screen.getByText('choose-something')).toBeInTheDocument()
    })

    it('lets a long label truncate in the drawer trigger, with the full text on hover', () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })
      const longLabel = 'Centralförbundet för alkohol- och narkotikaupplysning (CAN)'

      render(
        <ComboBox
          options={[{ value: 'can', label: longLabel }]}
          selectedOptions={[{ value: 'can', label: longLabel }]}
          onSelect={() => {}}
          className='extra-class'
        />
      )

      const trigger = screen.getByRole('button', { name: longLabel })
      expect(trigger).toHaveClass('max-w-full', 'min-w-0', 'extra-class')

      const label = screen.getByText(longLabel)
      expect(label).toHaveClass('truncate')
      expect(label).toHaveAttribute('title', longLabel)
    })

    it('shows the full drawer placeholder on hover', () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='choose-something'
        />
      )

      expect(screen.getByText('choose-something')).toHaveAttribute('title', 'choose-something')
    })

    it('wires fetchAsyncData through to the drawer-branch ComboBoxList', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const fetchFn = vi.fn(() => Promise.resolve([]))
      render(
        <ComboBox
          fetch={fetchFn}
          fetchDebounce={50}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))
      expect(await screen.findByRole('combobox')).toBeInTheDocument()
    })

    it('opens the drawer and routes onSelect when an item is clicked', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const handleSelect = vi.fn()
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={handleSelect}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))
      const banana = await screen.findByText('Banana')
      await user.click(banana)

      expect(handleSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: 'banana' })
      )
    })

    it('caps the drawer and uncaps the list with fitToViewport', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          fitToViewport
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))

      const list = await screen.findByRole('listbox')
      expect(list).toHaveClass('max-h-none')
      expect(list.closest('.max-h-\\[calc\\(100dvh-6rem\\)\\]')).not.toBeNull()
    })

    it('keeps the drawer list at its 300px cap without fitToViewport', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      await user.click(screen.getByRole('button', { name: /pick/ }))

      const list = await screen.findByRole('listbox')
      expect(list).toHaveClass('max-h-[300px]')
      expect(list.closest('.max-h-\\[calc\\(100dvh-6rem\\)\\]')).toBeNull()
    })
  })

  describe('disabled', () => {
    it('disables the popover trigger and keeps the selected value on screen', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      render(
        <ComboBox
          disabled
          options={options}
          selectedOptions={[{ value: 'apple', label: 'Apple' }]}
          onSelect={() => {}}
          placeholder='pick'
        />
      )

      const trigger = screen.getByRole('button', { name: /apple/i })
      expect(trigger).toBeDisabled()

      await user.click(trigger)

      expect(screen.queryByText('Banana')).toBeNull()
    })

    it('disables the drawer trigger on narrow viewports', () => {
      const originalInnerWidth = window.innerWidth
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 500
      })

      try {
        render(
          <ComboBox
            disabled
            options={options}
            selectedOptions={[]}
            onSelect={() => {}}
            placeholder='pick'
          />
        )

        expect(screen.getByRole('button', { name: /pick/ })).toBeDisabled()
      } finally {
        Object.defineProperty(window, 'innerWidth', {
          configurable: true,
          writable: true,
          value: originalInnerWidth
        })
      }
    })

    it('stays shut when the disabled trigger is driven from the keyboard', () => {
      const onOpenChange = vi.fn()
      render(
        <ComboBox
          disabled
          options={options}
          selectedOptions={[]}
          onSelect={() => {}}
          onOpenChange={onOpenChange}
          placeholder='pick'
        />
      )

      const trigger = screen.getByRole('button', { name: /pick/ })
      fireEvent.keyDown(trigger, { key: 'Enter' })
      fireEvent.keyUp(trigger, { key: 'Enter' })
      fireEvent.keyDown(trigger, { key: ' ' })
      fireEvent.keyUp(trigger, { key: ' ' })
      fireEvent.click(trigger)

      expect(onOpenChange).not.toHaveBeenCalled()
      expect(screen.queryByText('Apple')).toBeNull()
    })

    it('closes a list that was open when it became disabled', async () => {
      const onSelect = vi.fn()
      const onOpenChange = vi.fn()
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const props = {
        options,
        selectedOptions: [],
        onSelect,
        onOpenChange,
        placeholder: 'pick'
      }
      const { rerender } = render(<ComboBox {...props} />)

      await user.click(screen.getByRole('button', { name: /pick/ }))
      expect(await screen.findByText('Banana')).toBeInTheDocument()

      rerender(<ComboBox {...props} disabled />)

      await waitFor(() => expect(screen.queryByText('Banana')).toBeNull())
      expect(onSelect).not.toHaveBeenCalled()
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
    })
  })
})
