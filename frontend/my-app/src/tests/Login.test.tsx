import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from '../auth/AuthContext'
import Login from '../components/Login'

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))

vi.mock('react-router', () => ({
  useNavigate: () => navigate,
}))

function AuthStateProbe() {
  const { accessToken } = useAuth()
  return <p role="status">{accessToken ?? 'No token'}</p>
}

describe('Login', () => {
  const mockFetch = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    navigate.mockReset()
    mockFetch.mockReset()
  })

  function renderLogin() {
    return render(
      <AuthProvider>
        <Login />
        <AuthStateProbe />
      </AuthProvider>,
    )
  }

  it('sends credentials, saves the returned token, and navigates after successful login', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ access_token: 'access-token-123' }),
    } as Response)

    renderLogin()
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'michal@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'correct-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe('access-token-123')
      expect(navigate).toHaveBeenCalledWith('/')
    })

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'michal@example.com',
        password: 'correct-password',
      }),
    })
  })

  it('does not save a token or navigate when login is rejected', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Invalid email or password' }),
    } as Response)

    renderLogin()
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'michal@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrong-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('status').textContent).toBe('No token')
    expect(navigate).not.toHaveBeenCalled()
  })
})
