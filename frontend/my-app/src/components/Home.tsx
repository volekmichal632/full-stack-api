import { useEffect, useState } from 'react'

import Navigation from './Navigation.tsx'
import { useAuth } from '../auth/AuthContext.tsx'

interface Profile {
  id: number
  username: string
  email: string
  photo_url: string | null
}

function Home() {
  const [user, setUser] = useState<Profile | null>(null)
  const { accessToken, setAccessToken } = useAuth()

  useEffect(() => {
    if (!accessToken) {
      setUser(null)
      return
    }

    let cancelled = false

    async function loadProfile() {
      try {
        const response = await fetch('http://localhost:5000/api/profile', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })

        if (response.status === 401) {
          setAccessToken(null)
          setUser(null)
          return
        }

        if (!response.ok) {
          throw new Error(`Profile request failed: ${response.status}`)
        }

        const profile: Profile = await response.json()
        if (!cancelled) setUser(profile)
      } catch (error) {
        if (!cancelled) console.error('Could not load profile:', error)
      }
    }

    void loadProfile()
    return () => {
      cancelled = true
    }
  }, [accessToken, setAccessToken])

  return (
    <>
      <Navigation />
      <h1>Hello</h1>
      <div>{user?.username ?? 'No profile loaded'}</div>
      {user?.photo_url && (
        <img
          src={user.photo_url}
          alt={`${user.username}'s profile`}
          style={{
            width: 128,
            height: 128,
            borderRadius: '50%',
            objectFit: 'cover',
          }}
        />
      )}
    </>
  )
}

export default Home
