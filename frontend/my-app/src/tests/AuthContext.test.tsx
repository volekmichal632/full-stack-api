import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AuthProvider, useAuth } from '../auth/AuthContext'

afterEach(() => {
  cleanup()
})

function AuthStateProbe() {
  const { accessToken, setAccessToken } = useAuth()

  return (
    <>
      <p role="status">{accessToken ?? 'No token'}</p>
      <button onClick={() => setAccessToken('test-token')}>Set token</button>
      <button onClick={() => setAccessToken(null)}>Clear token</button>
    </>
  )
}

describe('AuthProvider', () => {
  it('starts with no access token', () => {
    render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>,
    )

    expect(screen.getByRole('status').textContent).toBe('No token')
  })

  it('stores and clears the access token for consumers', () => {
    render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Set token' }))
    expect(screen.getByRole('status').textContent).toBe('test-token')

    fireEvent.click(screen.getByRole('button', { name: 'Clear token' }))
    expect(screen.getByRole('status').textContent).toBe('No token')
  })
})
