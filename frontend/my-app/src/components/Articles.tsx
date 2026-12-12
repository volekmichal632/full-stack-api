import { useEffect, useState } from 'react'

import Navigation from './Navigation.tsx'
import { useAuth } from '../auth/AuthContext.tsx'
import './Articles.css'


interface Profile {
  id: number
  username: string
  email: string
  photo_url: string | null
}

function Articles() {
  const [articles, setArticles] = useState([])
  const { accessToken, setAccessToken } = useAuth()

  useEffect(() => {
      async function articles() {
        try {
        const response = await fetch('http://localhost:5000/api/articles', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })

        if (response.status === 401) {
          setAccessToken(null)
          setArticles([])
          return
        }

        if (!response.ok) {
          throw new Error(`Profile request failed: ${response.status}`)
        }

        const articles= await response.json()
         setArticles(articles.articles)
      } catch (error) {
         console.error('Could not load profile:', error)
      }
        
      }
    
    articles() 
  }, [])

  return (
    <>
      <Navigation />
      <ul>
        
          {articles?.map(product => (
          <li className='articles' key={product.id}>
            <h1>{product.title}</h1>
            <div>{product.body}</div>
            <br />
          </li>
        ))}
        
      </ul>
    </>
  )
}

export default Articles
