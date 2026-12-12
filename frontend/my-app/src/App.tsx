import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import { Routes, Route } from 'react-router'

import Lg from './components/Login.tsx'
import Home from './components/Home.tsx'
import AddUser from './components/AddUser.tsx'
import Articles from './components/Articles.tsx'
import AddArticle from './components/AddArticle.tsx'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Home/>}
      />
      <Route
        path="/articles"
        element={<Articles/>}
      />
      <Route
        path="/login"
        element={<Lg/>}
      />
      <Route
        path="/article/:articleId"
        element={<h1>home</h1>}
      />
      <Route
        path="/addUser"
        element={<AddUser/>}
      />
      <Route
        path="/addArticle"
        element={<AddArticle/>}
      />
      <Route
        path="*"
        element = {<h1>Page not found</h1>}
      />
    </Routes>
  )
}

export default App
