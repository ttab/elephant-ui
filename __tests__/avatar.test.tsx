import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

describe('Avatar', () => {
  it('renders fallback when no image is loaded', () => {
    render(
      <Avatar>
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    )

    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('renders with src, showing image or fallback depending on load state', () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src='https://example.com/x.png' alt='user' />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    )

    expect(container.firstChild).not.toBeNull()
  })

  it('forwards className on root', () => {
    const { container } = render(
      <Avatar className='custom-class'>
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    )

    expect((container.firstChild as HTMLElement).className).toMatch(/custom-class/)
  })
})
