import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Header, TabBar } from './components/Header'
import { Footer } from './components/Footer'
import Home from './pages/Home'
const Explore = lazy(() => import('./pages/Explore'))
const Library = lazy(() => import('./pages/Library'))
const StretchDetail = lazy(() => import('./pages/StretchDetail'))
const Profile = lazy(() => import('./pages/Profile'))
import NotFound from './pages/NotFound'
const Courses = lazy(() => import('./pages/Courses'))
const CourseDetail = lazy(() => import('./pages/CourseDetail'))
const CourseSession = lazy(() => import('./pages/CourseSession'))
const CustomStretch = lazy(() => import('./pages/CustomStretch'))
const MassageGun = lazy(() => import('./pages/MassageGun'))
const RoutineSession = lazy(() => import('./pages/RoutineSession'))
const About = lazy(() => import('./pages/About'))
const Settings = lazy(() => import('./pages/Settings'))
import { cloud } from './lib/auth'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // wait a frame so the target has rendered
      const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 50)
      return () => window.clearTimeout(t)
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])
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
  useEffect(() => {
    void cloud().then((m) => m.start())
  }, [])
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ScrollToTop />
      <TitleReset />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      {/* The footer waits for the route chunk so it can't jump up and down while a lazy page loads (CLS). */}
      <Suspense
        fallback={
          <main id="main">
            <div className="container route-loading" aria-busy="true" />
          </main>
        }
      >
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/explore/:region" element={<Explore />} />
            <Route path="/library" element={<Library />} />
            <Route path="/exercises" element={<Library key="exercises" mode="exercises" />} />
            <Route path="/stretch/:id" element={<StretchDetail />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/courses/:id/day/:day" element={<CourseSession />} />
            <Route path="/routine/:id" element={<RoutineSession />} />
            <Route path="/custom/:id" element={<CustomStretch />} />
            <Route path="/massage-gun" element={<MassageGun />} />
          <Route path="/about" element={<About />} />
            <Route path="/me" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </Suspense>
      <TabBar />
    </BrowserRouter>
  )
}
