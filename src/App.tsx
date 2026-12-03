import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Header, TabBar } from './components/Header'
import { Footer } from './components/Footer'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Library from './pages/Library'
import StretchDetail from './pages/StretchDetail'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

const Lab = lazy(() => import('./pages/Lab'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function TitleReset() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname === '/') document.title = 'StretchMax — find the stretch for every body part'
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <TitleReset />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/explore/:region" element={<Explore />} />
          <Route path="/library" element={<Library />} />
          <Route path="/stretch/:id" element={<StretchDetail />} />
          <Route path="/me" element={<Profile />} />
          {import.meta.env.DEV ? (
            <Route
              path="/lab"
              element={
                <Suspense fallback={null}>
                  <Lab />
                </Suspense>
              }
            />
          ) : null}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <TabBar />
    </BrowserRouter>
  )
}
