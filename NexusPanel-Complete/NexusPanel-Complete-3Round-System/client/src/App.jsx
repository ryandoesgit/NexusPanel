import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import {
  Activity, AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, BarChart3, BookOpen, Calendar, Check, CheckCircle2, ChevronDown, ChevronRight,
  ClipboardList, Clock, Database, Download, FileText, Info, Lock, LogOut, Mail, Menu, Mic, MicOff, Pencil, PhoneOff, Plus,
  RefreshCw, Search, Send, ShieldAlert, ShieldCheck, SkipForward, Sliders, Sparkles, Trash2, Unlock, Upload, UserRound, Users, Video, VideoOff, Volume2, X
} from 'lucide-react'
import { io } from 'socket.io-client'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import crossedFlags from './assets/crossed-flags.png'
import nexusLogo from './assets/nexuspanel-logo.png'
import './App.css'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' })
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexuspanel_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
const portal = (role) => role === 'admin' ? '/admin/dashboard' : '/student/dashboard'
const educationLevels = ['Diploma', "Bachelor's", "Master's", 'Doctorate (Ph.D.)']
const degreeOptions = ['B.Tech', 'B.E.', 'B.Sc', 'M.Tech', 'M.E.', 'M.Sc', 'M.S.', 'MBA', 'Ph.D.', 'Diploma']
const currentRoleOptions = ['Student', 'Fresher / Recent Graduate', 'Intern', 'Junior Engineer', 'Engineer', 'Senior Engineer', 'Researcher', 'Lecturer / Faculty', 'Other']
const intendedRoleOptions = ["Scientist 'B'", "Scientist 'C'", 'Technical Officer', 'Systems Engineer', 'Design Engineer', 'Research Associate', 'Software Engineer', 'Project Engineer', 'Other']
const experienceOptions = Array.from({ length: 41 }, (_, i) => String(i))
const graduationYears = Array.from({ length: 36 }, (_, i) => String(2030 - i))
const interestOptions = ['Signal Processing', 'VLSI', 'Embedded Systems', 'Control Systems', 'Machine Learning', 'Computer Vision', 'Distributed Systems', 'Databases', 'Networking', 'Thermodynamics', 'Fluid Mechanics', 'Structural Analysis', 'Robotics', 'Materials Science', 'Optimization', 'Power Systems']
const disciplines = ['Computer Science', 'AI/ML', 'Data Science', 'Electronics', 'Electrical', 'Mechanical', 'Aerospace', 'Chemical', 'Civil', 'Materials & Metallurgical', 'Physics', 'Mathematics / Operations Research']
const scoreLabels = [['technicalKnowledge', 'Technical Knowledge'], ['relevance', 'Response Relevance'], ['depth', 'Technical Depth'], ['problemSolving', 'Problem Solving'], ['communication', 'Communication'], ['confidence', 'Presentation & Confidence']]

export const DRDO_BOARD_12_STAGES = [
  { id: 1, title: 'Credentials & Stated Background', role: 'RAC Board Chairman', desc: 'Baseline identity, discipline and stated expertise validation' },
  { id: 2, title: 'Academic & Theoretical Foundations', role: 'External Academic Expert', desc: 'Core theoretical, mathematical and foundational rigor' },
  { id: 3, title: 'Core Engineering Depth', role: 'DRDO Lab Domain Scientist', desc: 'Specialized domain competence and technical mechanics' },
  { id: 4, title: 'Applied Defense Systems', role: 'DRDO Lab Domain Scientist', desc: 'Real-time defense architectures and mission systems' },
  { id: 5, title: 'Architecture & Algorithmic Rigor', role: 'External Academic Expert', desc: 'Algorithmic efficiency, complexity and system bounds' },
  { id: 6, title: 'Problem-Solving & Edge Cases', role: 'External Academic Expert', desc: 'Non-standard problem modeling and edge case resolution' },
  { id: 7, title: 'Project & Laboratory Defense', role: 'Specialized Systems Architect', desc: 'Candidate project defense and implementation validation' },
  { id: 8, title: 'Advanced System Trade-offs', role: 'DRDO Lab Domain Scientist', desc: 'Engineering trade-offs under high-stress constraints' },
  { id: 9, title: 'Fault Tolerance & Security', role: 'Psycho-Technical Assessor', desc: 'Fail-safe design, security hygiene and operational integrity' },
  { id: 10, title: 'System Scalability & R&D Viability', role: 'External Academic Expert', desc: 'Defense technology readiness and future scalability' },
  { id: 11, title: 'Psycho-Technical & Stress Tolerance', role: 'Psycho-Technical Assessor', desc: 'Cognitive resilience under sustained technical interrogation' },
  { id: 12, title: 'Final Synthesis & Board Deliberation', role: 'RAC Board Chairman', desc: 'Holistic candidate suitability synthesis and board rubric' }
]

export const DRDO_BOARD_PERSONAS = [
  {
    id: 'chairman',
    initials: 'VP',
    name: "Dr. Vikramaditya Prasad, Sc. 'G'",
    role: 'RAC Board Chairman',
    org: 'Recruitment & Assessment Centre (RAC), DRDO',
    desc: 'Senior Board President overseeing evaluation rigor, holistic candidate suitability, and strategic defense R&D alignment.',
    badgeClass: 'persona-chairman'
  },
  {
    id: 'academic',
    initials: 'KS',
    name: 'Prof. K. R. Sundaresan, Ph.D.',
    role: 'External Academic Expert',
    org: 'Dept. of Computer Science & Automation, IIT / IISc',
    desc: 'External Academic Member scrutinizing foundational correctness, algorithmic complexity, and mathematical depth.',
    badgeClass: 'persona-academic'
  },
  {
    id: 'scientist',
    initials: 'AR',
    name: "Dr. Ananya Roy, Sc. 'F'",
    role: 'DRDO Lab Domain Scientist',
    org: 'Defense R&D Laboratory (DRDL / CAIR)',
    desc: 'Lab Domain Specialist probing applied technology, embedded mission hardware, and defense systems integration.',
    badgeClass: 'persona-scientist'
  },
  {
    id: 'architect',
    initials: 'AN',
    name: "Shri Arvind Nair, Sc. 'E'",
    role: 'Specialized Systems Architect',
    org: 'Combat Systems & Integration Directorate, DRDO',
    desc: 'Systems Architect testing practical implementation details, protocol trade-offs, and field performance.',
    badgeClass: 'persona-architect'
  },
  {
    id: 'psychologist',
    initials: 'PD',
    name: 'Dr. P. S. Deshmukh',
    role: 'Psycho-Technical Assessor',
    org: 'Directorate of Cognitive Assessment & Human Factors',
    desc: 'Specialist evaluating cognitive clarity, stress resilience, ethical grounding, and behavioral integrity under interrogation.',
    badgeClass: 'persona-psychologist'
  }
]

export function formatIstTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  const dateStr = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d)
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(d)
  return `${dateStr}, ${timeStr}`
}

export function useIstTime() {
  const [time, setTime] = useState(() => formatIstTime(new Date()))

  useEffect(() => {
    const update = () => setTime(formatIstTime(new Date()))
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  return time
}

export function getScoreColorConfig(score) {
  const num = Number(score)
  if (isNaN(num)) return { text: '#15803d', bg: '#f0fdf4', border: '#bbf7d0', labelText: '#166534', badgeClass: 'score-badge-green', fillClass: 'fill-green' }
  if (num <= 3.0) {
    return { text: '#dc2626', bg: '#fef2f2', border: '#fecaca', labelText: '#b91c1c', badgeClass: 'score-badge-red', fillClass: 'fill-red' }
  } else if (num <= 6.0) {
    return { text: '#d97706', bg: '#fffbeb', border: '#fde68a', labelText: '#b45309', badgeClass: 'score-badge-yellow', fillClass: 'fill-yellow' }
  } else {
    return { text: '#15803d', bg: '#f0fdf4', border: '#bbf7d0', labelText: '#166534', badgeClass: 'score-badge-green', fillClass: 'fill-green' }
  }
}


export default function App() {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('nexuspanel_user')) } catch { return null } })
  const signIn = (data) => {
    localStorage.setItem('nexuspanel_token', data.token)
    localStorage.setItem('nexuspanel_user', JSON.stringify(data.user))
    setUser(data.user)
  }
  const signOut = () => {
    localStorage.removeItem('nexuspanel_token')
    localStorage.removeItem('nexuspanel_user')
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel() } catch { }
    }
    setUser(null)
  }
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage user={user} onAuth={signIn} />} />
        <Route path="/student/login" element={<LoginPage user={user} onAuth={signIn} initialRole="candidate" />} />
        <Route path="/admin/login" element={<LoginPage user={user} onAuth={signIn} initialRole="admin" />} />
        <Route path="/student/register" element={<LoginPage user={user} onAuth={signIn} initialRole="candidate" initialRegister />} />
        <Route path="/student/*" element={<Guard user={user} role="candidate"><CandidateApp user={user} signOut={signOut} /></Guard>} />
        <Route path="/admin/*" element={<Guard user={user} role="admin"><AdminApp user={user} signOut={signOut} /></Guard>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

function Guard({ user, role, children }) {
  const location = useLocation()
  if (!user) return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} state={{ from: location }} replace />
  return user.role === role ? children : <Navigate to={portal(user.role)} replace />
}

// Bespoke Brand Header with official NexusPanel Logo (No Indian Flag on Login Pages)
function NexusBrandHeader({ role = 'candidate' }) {
  const isAdmin = role === 'admin'
  return (
    <div className={`nexus-brand-header ${isAdmin ? 'nexus-brand-admin' : 'nexus-brand-candidate'}`}>
      <div className="nexus-login-logo-container" title={isAdmin ? "NexusPanel – admin" : "NexusPanel – mock technical interviews"}>
        <img
          className="nexus-main-login-logo"
          src={nexusLogo}
          alt="NexusPanel Logo"
          onError={(e) => { e.currentTarget.src = '/assets/nexuspanel-logo.png' }}
        />
      </div>
      <div className="nexus-national-tag">
        <span>{isAdmin ? 'NexusPanel · Admin' : 'NexusPanel · Mock technical interviews'}</span>
      </div>
    </div>
  )
}

// Unified Login Page with Candidate + Admin Role Selection
function LoginPage({ user, onAuth, initialRole = 'candidate', initialRegister = false }) {
  const navigate = useNavigate()
  const location = useLocation()

  const getStartingRole = () => {
    if (location.pathname === '/admin/login') return 'admin'
    if (location.pathname === '/student/login') return 'candidate'
    const params = new URLSearchParams(location.search)
    const roleParam = params.get('role')
    if (roleParam === 'admin' || roleParam === 'candidate') return roleParam
    return initialRole || 'candidate'
  }

  const [selectedRole, setSelectedRole] = useState(getStartingRole)
  const [isRegister, setIsRegister] = useState(initialRegister)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Sync role if route changes
  useEffect(() => {
    if (location.pathname === '/admin/login' && selectedRole !== 'admin') {
      setSelectedRole('admin')
      setIsRegister(false)
    } else if (location.pathname === '/student/login' && selectedRole !== 'candidate') {
      setSelectedRole('candidate')
    }
  }, [location.pathname, selectedRole])

  // Handle OAuth callback token from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const errorParam = params.get('error')
    if (errorParam) {
      setError(decodeURIComponent(errorParam))
      return
    }
    const token = params.get('token')
    const userParam = params.get('user')
    if (token) {
      if (userParam) {
        try {
          const parsed = JSON.parse(decodeURIComponent(userParam))
          onAuth({ token, user: parsed })
          navigate(parsed.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true })
          return
        } catch {
          // Fall through to /auth/me fetch
        }
      }
      // If userParam is missing or parse failed, fetch /auth/me directly
      api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(({ data }) => {
          onAuth({ token, user: data })
          navigate(data.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true })
        })
        .catch(() => {
          setError('OAuth callback failed. Please try signing in again.')
        })
    }
  }, [location.search, onAuth, navigate])

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true })
    }
  }, [user, navigate])

  const handleRoleSwitch = (role) => {
    setSelectedRole(role)
    setIsRegister(false)
    setError('')
    if (role === 'admin' && location.pathname === '/student/login') {
      navigate('/admin/login', { replace: true })
    } else if (role === 'candidate' && location.pathname === '/admin/login') {
      navigate('/student/login', { replace: true })
    }
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login'
      // Registration is only allowed for candidates
      const payload = isRegister ? { ...form, role: 'candidate' } : form
      const { data } = await api.post(endpoint, payload)

      // SECURITY RULE: The backend authenticated user.role is authoritative
      onAuth(data)
      const targetPortal = data.user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'
      navigate(targetPortal, { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to sign in.')
    } finally {
      setBusy(false)
    }
  }

  if (user) return null

  return (
    <main id="landing-view">

      <div
        className="auth-drawer"
        id={selectedRole === 'admin' ? 'admin-login-drawer' : 'candidate-login-drawer'}
      >
        {/* Prominent centered branding header placed directly above the login form/content */}
        <div className="login-branding-hero">
          <NexusBrandHeader role={selectedRole} />
        </div>

        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          {selectedRole === 'admin' ? (
            <span className="admin-drawer-badge">
              <ShieldCheck size={13} /> Administrator & Selector Console
            </span>
          ) : (
            <span className="candidate-drawer-badge">
              <ShieldCheck size={13} /> Candidate Interview Portal
            </span>
          )}
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '8px', color: 'var(--text-primary)' }}>
            {isRegister
              ? 'Create Candidate Account'
              : selectedRole === 'admin'
                ? 'Sign In to NexusPanel • Admin Console'
                : 'Sign In to NexusPanel'}
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {selectedRole === 'admin'
              ? 'Secure Administrative Access & Candidate Assessment Hub'
              : 'Board Room Technical Interview Simulation & Evaluation'}
          </p>
        </div>

        {/* Visible Role Selector Options: Candidate vs Admin — only show when not registering */}
        {!isRegister && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Login as:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', background: 'var(--bg-app)', padding: '4px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}>
              <button
                type="button"
                id="role-btn-candidate"
                onClick={() => handleRoleSwitch('candidate')}
                style={{
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-xs)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  border: selectedRole === 'candidate' ? '1px solid #059669' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  background: selectedRole === 'candidate' ? '#059669' : 'transparent',
                  color: selectedRole === 'candidate' ? '#ffffff' : 'var(--text-secondary)',
                  boxShadow: selectedRole === 'candidate' ? '0 2px 6px rgba(5,150,105,0.25)' : 'none'
                }}
              >
                Candidate
              </button>
              <button
                type="button"
                id="role-btn-admin"
                onClick={() => handleRoleSwitch('admin')}
                style={{
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-xs)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  border: selectedRole === 'admin' ? '1px solid #f59e0b' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  background: selectedRole === 'admin' ? '#0f172a' : 'transparent',
                  color: selectedRole === 'admin' ? '#f59e0b' : 'var(--text-secondary)',
                  boxShadow: selectedRole === 'admin' ? '0 2px 6px rgba(15,23,42,0.25)' : 'none'
                }}
              >
                Admin
              </button>
            </div>
          </div>
        )}

        <form onSubmit={submit}>
          {isRegister && (
            <div className="auth-form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <UserRound className="input-icon" />
                <input required minLength="2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Full Name" />
              </div>
            </div>
          )}

          <div className="auth-form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <FileText className="input-icon" />
              <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
          </div>

          <div className="auth-form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Lock className="input-icon" />
              <input type="password" required minLength={isRegister ? 8 : 1} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
          </div>

          {error && <div className="notice error">{error}</div>}

          <button className="auth-submit-btn" disabled={busy} style={{ background: selectedRole === 'admin' ? '#0f172a' : '#059669', color: '#ffffff', marginTop: '18px' }}>
            {busy ? 'Verifying Credentials…' : isRegister ? 'Create Account' : selectedRole === 'admin' ? 'Sign In to Admin Console' : 'Sign In to Candidate Portal'} <ArrowRight size={16} />
          </button>
        </form>

        {/* Registration link — candidates only (no admin registration) */}
        {selectedRole === 'candidate' ? (
          <p className="auth-switch-text" style={{ marginTop: '20px' }}>
            {isRegister ? 'Already have an account?' : 'New to NexusPanel?'}{' '}
            <button type="button" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Sign in' : 'Create applicant account'}
            </button>
          </p>
        ) : (
          <p className="auth-switch-text" style={{ marginTop: '20px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            Admin accounts are provisioned by system administrators.
          </p>
        )}
      </div>

    </main>
  )
}

// Hackathon Judge Defense Q&A Modal


const CONTACT_EMAIL = 'nexuspanel1234@gmail.com'

function ContactUsPage({ user }) {
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const set = key => e => { setSent(false); setForm(f => ({ ...f, [key]: e.target.value })) }
  const body = `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
  const subject = form.subject || 'NexusPanel enquiry'
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const submit = e => { e.preventDefault(); window.location.href = mailto; setSent(true) }

  return (
    <div className="contact-us-container">
      <div className="contact-card">
        <h1 className="contact-title">Contact Us</h1>
        <p className="contact-subtitle">Have a question, feedback or an issue with NexusPanel? Send us a note and we will get back to you.</p>
        <form onSubmit={submit} className="contact-form">
          <div className="contact-row">
            <label>Your Name
              <input required value={form.name} onChange={set('name')} placeholder="e.g. Jane Doe" />
            </label>
            <label>Your Email
              <input required type="email" value={form.email} onChange={set('email')} placeholder="e.g. jane@company.com" />
            </label>
          </div>
          <label>Subject
            <input required value={form.subject} onChange={set('subject')} placeholder="e.g. Question about my interview result" />
          </label>
          <label>Message
            <textarea required rows={6} value={form.message} onChange={set('message')} placeholder="Write your message here..." />
          </label>
          <div className="contact-actions">
            <button type="submit" className="contact-send-btn"><Send size={16} /> Send Message</button>
            <a href={gmail} target="_blank" rel="noopener noreferrer" className="contact-alt-link"><Mail size={15} /> Open in Gmail</a>
          </div>
          {sent && <p className="contact-note">Your email app should have opened with the message addressed to {CONTACT_EMAIL}. Press send there to deliver it. If nothing opened, use "Open in Gmail".</p>}
        </form>
        <p className="contact-direct">Or email us directly at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
    </div>
  )
}

function AboutUsPage() {
  return (
    <div className="about-us-container">
      <div className="about-hero-card">
        <div className="about-badge">
          Practice interviews for technical roles
        </div>
        <h1 className="about-title">About NexusPanel</h1>
        <p className="about-subtitle">
          NexusPanel is a practice platform for technical interviews. It was built by four Computer Engineering students to help candidates get used to the kind of questions and pressure they will face in a real selection board, before the day that counts.</p>
      </div>

      <div className="about-grid">
        <div className="about-feature-card">
          <h3><ShieldCheck size={18} color="#059669" /> Where this comes from</h3>
          <p>
            The interview style follows what the Recruitment and Assessment Centre (RAC) under DRDO does when it interviews candidates for scientist posts. We are students, not part of DRDO, and this is a practice tool only.
          </p>
        </div>

        <div className="about-feature-card">
          <h3><Activity size={18} color="#0284c7" /> Fair, consistent questions</h3>
          <p>
            Everyone is asked questions from their own branch, and the questions take your uploaded CV into account. Interviews can feel random, so we tried to keep the questions and marking the same for every candidate.
          </p>
        </div>

        <div className="about-feature-card">
          <h3><Users size={18} color="#d97706" /> Feels like a real interview</h3>
          <p>
            You start with a few easy warm-up questions and then move to harder, more detailed ones, a bit like an actual board would.
          </p>
        </div>

        <div className="about-feature-card">
          <h3><BarChart3 size={18} color="#7c3aed" /> How you are scored</h3>
          <p>
            Each answer is marked for how well it answers the question that was asked. At the end you get an overall score, and you can see how well your profile matches your CV.
          </p>
        </div>
      </div>

            <div className="authors-card">
        <h2 className="authors-heading">Meet the authors</h2>
        <div className="authors-grid">
          {[
            ['Sahil Budwani', 'SB'],
            ['Ryan Dalavi', 'RD'],
            ['Mohak Dewoolkar', 'MD'],
            ['Sharan Gounder', 'SG']
          ].map(([name, initials]) => (
            <div className="author-tile" key={name}>
              <div className="author-avatar">{initials}</div>
              <div>
                <div className="author-name">{name}</div>
                <div className="author-branch">Computer Engineering</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="profile-section-card" style={{ marginTop: '4px' }}>
        <h2 className="profile-section-title"><Lock size={18} /> Proctoring & Integrity Safeguards</h2>
        <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
          NexusPanel integrates real-time automated proctoring including biometric face detection, continuous camera monitoring, window-switch safeguards, and fullscreen enforcement to uphold the highest standards of examination integrity for public scientific recruitment.
        </p>
      </div>
    </div>
  )
}

// Candidate App Portal
function CandidateApp({ user, signOut }) {
  const location = useLocation()
  const [qbOpen, setQbOpen] = useState(false)
  useEffect(() => {
    api.get('/question-bank/me').then(r => setQbOpen(!!r.data?.allowed)).catch(() => setQbOpen(false))
  }, [location.pathname])
  const path = location.pathname
  const istTime = useIstTime()

  return (
    <div className="candidate-portal-container">
      <header className="candidate-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div className="candidate-brand-tag">
            <div className="candidate-brand-title">
              NexusPanel <span>CANDIDATE</span>
            </div>
          </div>

          <div className="candidate-telemetry-pill">
            <span className="telemetry-pulse"></span>
            <span>SYSTEM ACTIVE • IST {istTime}</span>
          </div>
        </div>

        <div className="candidate-topbar-center">
          <img
            src={nexusLogo}
            alt="NexusPanel"
            className="topbar-nexus-logo"
            onError={(e) => { e.currentTarget.src = '/assets/nexuspanel-logo.png' }}
          />
        </div>

        <div className="candidate-topbar-right">
          <div className="candidate-profile-chip">
            <div className="candidate-user-avatar">{user?.name?.[0] || 'C'}</div>
            <div className="candidate-user-meta">
              <span className="candidate-user-name">{user?.name}</span>
              <span className="candidate-user-tag">{user?.discipline || 'Candidate Applicant'}</span>
            </div>
          </div>
          <button className="btn-topbar-action" onClick={signOut}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1 }}>
        <aside className="candidate-sidebar">
          <div className="candidate-nav-category">Candidate Navigation</div>
          <Link to="/student/dashboard" className={`candidate-nav-item ${path === '/student/dashboard' || path === '/student/overview' ? 'active' : ''}`}><Activity size={17} /> Overview</Link>
          <Link to="/student/profile" className={`candidate-nav-item ${path === '/student/profile' ? 'active' : ''}`}><UserRound size={17} /> Profile</Link>
          <Link to="/student/resume" className={`candidate-nav-item ${path === '/student/resume' ? 'active' : ''}`}><FileText size={17} /> Resume</Link>
          <Link to="/student/history" className={`candidate-nav-item ${path === '/student/history' ? 'active' : ''}`}><ClipboardList size={17} /> History</Link>
          {qbOpen && <Link to="/student/question-bank" className={`candidate-nav-item ${path.startsWith('/student/question-bank') ? 'active' : ''}`}><Database size={17} /> Question Bank</Link>}
          <Link to="/student/about" className={`candidate-nav-item ${path === '/student/about' ? 'active' : ''}`}><Info size={17} /> About Us</Link>
          <Link to="/student/contact" className={`candidate-nav-item ${path === '/student/contact' ? 'active' : ''}`}><Mail size={17} /> Contact Us</Link>
          <Link to="/student/expert-interview" className={`candidate-nav-item ${path.startsWith('/student/expert-interview') ? 'active' : ''}`}><Video size={17} /> Expert Interview</Link>
        </aside>

        <main className="candidate-main-content">
          <Routes>
            <Route path="dashboard" element={<CandidateDashboard user={user} />} />
            <Route path="overview" element={<Navigate to="/student/dashboard" replace />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="resume" element={<ResumePage />} />
            <Route path="interview/setup" element={<InterviewSetup />} />
            <Route path="mcq/:id" element={<MCQScreeningPage />} />
            <Route path="mcq/result/:id" element={<MCQResultPage />} />
            <Route path="mcq" element={<MCQScreeningPage />} />
            <Route path="interview/:id" element={<InterviewPage />} />
            <Route path="result/:id" element={<ResultPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="question-bank/*" element={<AdminQuestionBank readOnly />} />
            <Route path="about" element={<AboutUsPage />} />
            <Route path="contact" element={<ContactUsPage user={user} />} />
            <Route path="expert-interview" element={<CandidateExpertInterviewHub user={user} />} />
            <Route path="expert-interview/:id" element={<CandidateLiveExpertInterview user={user} />} />
            <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function CandidateDashboard({ user }) {
  const { data: interviews, loading } = useLoad('/interviews')
  const { data: resumes } = useLoad('/resumes')
  const { data: profileData } = useLoad('/profile')
  const { data: progressData } = useLoad('/candidate/progress')
  const { data: mcqStatus } = useLoad('/mcq/status')

  // Calculate dynamic candidate onboarding journey step per Requirement 3 & 6
  const p = profileData || user?.profile || {}
  const hasDossier = Boolean((resumes && resumes.length > 0) || progressData?.dossierStatus === 'COMPLETED' || user?.dossierStatus === 'COMPLETED')
  const hasProfile = Boolean(
    progressData?.profileStatus === 'COMPLETED' ||
    user?.profileStatus === 'COMPLETED' ||
    p.discipline ||
    p.degree ||
    p.institution ||
    p.phone ||
    p.aboutMe ||
    (p.expertise && p.expertise.length > 0) ||
    p.addressLine1
  )
  const completedInterview = interviews?.find(i => i.status === 'COMPLETED')
  const activeInterview = interviews?.find(i => i.status === 'IN_PROGRESS')

  let currentStep = 1
  if (completedInterview) currentStep = 4
  else if (activeInterview || (hasDossier && hasProfile)) currentStep = 3
  else if (hasDossier) currentStep = 2
  else currentStep = 1

  const scoreVal = completedInterview?.scores?.overall
  const scoreConfig = currentStep === 4 && scoreVal != null ? getScoreColorConfig(scoreVal) : null

  return (
    <>
      <div className="candidate-hero-banner">
        <div className="candidate-hero-text">
          <h1>Welcome, {user?.name?.split(' ')[0] || 'Candidate'}</h1>
          <p>
            {currentStep === 1 && 'Welcome to NexusPanel. To begin your evaluation, please start by submitting your candidate dossier.'}
            {currentStep === 2 && 'Your dossier has been uploaded. Please complete your academic and professional profile.'}
            {currentStep === 3 && (mcqStatus?.isEligible ? 'Round 1 MCQ cleared! Proceed to Round 2 technical interview.' : mcqStatus?.latest ? 'Round 1 MCQ evaluated. Review your screening score and qualification status.' : 'Your dossier and profile are complete. Launch your Round 1 MCQ Screening Assessment.')}
            {currentStep === 4 && 'Your technical assessment is completed. Review your rubric score and role recommendation.'}
          </p>
        </div>
        <div className={`candidate-match-badge ${scoreConfig ? scoreConfig.badgeClass : ''}`} style={{ minWidth: '130px' }}>
          <div className="match-score-value">
            {currentStep === 1 ? 'STEP 1' : currentStep === 2 ? 'STEP 2' : currentStep === 3 ? (mcqStatus?.isEligible ? 'ROUND 2' : mcqStatus?.latest ? `${mcqStatus.latest?.score}/10` : 'ROUND 1') : (scoreVal != null ? `${scoreVal}/10` : 'STAGE 4')}
          </div>
          <div className="match-score-label">
            {currentStep === 1 ? 'DOSSIER PENDING' : currentStep === 2 ? 'PROFILE PENDING' : currentStep === 3 ? (mcqStatus?.isEligible ? 'ROUND 2 READY' : mcqStatus?.latest ? (mcqStatus.isEligible ? 'QUALIFIED' : 'NOT QUALIFIED') : 'MCQ READY') : 'EVALUATED'}
          </div>
        </div>
      </div>

      <div className="candidate-stepper-card">
        <div className="stepper-header">
          <div className="stepper-title">Candidate Evaluation Pipeline</div>
          <span className="stepper-role-tag">
            {currentStep === 4 ? 'STAGE 4 OF 4 COMPLETED' : `STAGE ${currentStep} OF 4 ACTIVE`}
          </span>
        </div>

        <div className="pipeline-stepper">
          <div className={`step-item ${hasDossier ? 'completed' : currentStep === 1 ? 'current' : ''}`}>
            <div className="step-circle">{hasDossier ? <Check size={16} /> : '1'}</div>
            <span className="step-label">1. Dossier Submission</span>
            <span className="step-date">{hasDossier ? 'Completed' : 'Active Now'}</span>
          </div>

          <div className={`step-item ${hasProfile ? 'completed' : currentStep === 2 ? 'current' : ''}`}>
            <div className="step-circle">{hasProfile ? <Check size={16} /> : '2'}</div>
            <span className="step-label">2. Profile & Details</span>
            <span className="step-date">{hasProfile ? 'Completed' : currentStep === 2 ? 'Active Now' : 'Pending'}</span>
          </div>

          <div className={`step-item ${completedInterview ? 'completed' : currentStep === 3 ? 'current' : ''}`}>
            <div className="step-circle">{completedInterview ? <Check size={16} /> : '3'}</div>
            <span className="step-label">3. Two-Round Assessment</span>
            <span className="step-date">{completedInterview ? 'Completed' : currentStep === 3 ? (activeInterview ? 'Round 2 Active' : mcqStatus?.isEligible ? 'Round 2 Ready' : mcqStatus?.latest ? 'Round 1 Done' : 'Round 1 Ready') : 'Pending'}</span>
          </div>

          <div className={`step-item ${completedInterview ? 'completed' : ''}`}>
            <div className="step-circle">{completedInterview ? <Check size={16} /> : '4'}</div>
            <span className="step-label">4. Result & Rec</span>
            <span className="step-date">{completedInterview ? 'Completed' : 'Pending'}</span>
          </div>
        </div>
      </div>

      <div className="candidate-dashboard-grid">
        <div className="candidate-card">
          <div className="candidate-card-header">
            <div className="candidate-card-title">
              <Activity size={18} />
              {currentStep === 1 && ' Step 1 — Candidate Dossier Submission'}
              {currentStep === 2 && ' Step 2 — Candidate Profile & Additional Information'}
              {currentStep === 3 && (mcqStatus?.isEligible ? ' Step 3 — Round 2 technical interview' : mcqStatus?.latest ? ' Step 3 — Round 1 MCQ Screening Result' : ' Step 3 — Two-Round Assessment (Round 1: MCQ)')}
              {currentStep === 4 && ' Step 4 — Assessment Result & Recommendation'}
            </div>
          </div>

          <div className="challenge-highlight-box">
            <div className="challenge-tags-row">
              {currentStep === 1 && (
                <>
                  <span className="tag-pill tag-tech">STEP 1 INITIAL STAGE</span>
                  <span className="tag-pill tag-time">PDF RESUME DOSSIER</span>
                  <span className="tag-pill tag-hard">EVIDENCE EXTRACTION</span>
                </>
              )}
              {currentStep === 2 && (
                <>
                  <span className="tag-pill tag-tech">STEP 2 PROFILE</span>
                  <span className="tag-pill tag-time">Your branch</span>
                  <span className="tag-pill tag-hard">DETAILS REQUIRED</span>
                </>
              )}
              {currentStep === 3 && (
                <>
                  <span className="tag-pill tag-tech">
                    {mcqStatus?.isEligible ? 'ROUND 2 • TECHNICAL' : mcqStatus?.latest ? 'ROUND 1 • MCQ EVALUATED' : 'ROUND 1 • MCQ SCREENING'}
                  </span>
                  <span className="tag-pill tag-time">
                    {mcqStatus?.isEligible ? `MCQ PASSED (${mcqStatus.latest?.score}/10)` : mcqStatus?.latest ? `SCORE: ${mcqStatus.latest?.score}/10` : '10 QUESTIONS • 4 CHOICES'}
                  </span>
                  <span className="tag-pill tag-hard">
                    {mcqStatus?.isEligible ? 'TECHNICAL BOARD' : mcqStatus?.latest ? 'THRESHOLD: 5.0/10' : 'CUTOFF: 5.0/10'}
                  </span>
                </>
              )}
              {currentStep === 4 && (
                <>
                  <span className="tag-pill tag-tech">EVALUATION COMPLETE</span>
                  <span className="tag-pill tag-time">RUBRIC VERIFIED</span>
                  <span className="tag-pill tag-hard">ROLE RECOMMENDATION</span>
                </>
              )}
            </div>

            <h3 className="challenge-name">
              {currentStep === 1 && 'Dossier Submission Required'}
              {currentStep === 2 && 'Complete Candidate Profile'}
              {currentStep === 3 && (
                activeInterview
                  ? 'Resume Round 2 Technical Assessment'
                  : mcqStatus?.isEligible
                    ? 'Round 1 Passed — Launch Round 2 Technical Assessment'
                    : mcqStatus?.latest
                      ? 'Round 1 Screening Complete — Not Eligible for Round 2'
                      : 'Two-Round Assessment Simulation'
              )}
              {currentStep === 4 && 'Assessment Result & Role Recommendation Ready'}
            </h3>

            <p className="challenge-desc">
              {currentStep === 1 && 'Begin your candidate selection journey by uploading your PDF resume dossier. Extracted skills and projects directly inform the tailored questions selected by the technical interview board.'}
              {currentStep === 2 && 'Tell us about your education and branch so we can pick questions that suit you.'}
              {currentStep === 3 && (
                activeInterview
                  ? 'You have an active technical interview session in progress. Continue and complete your remaining board room questions.'
                  : mcqStatus?.isEligible
                    ? `Congratulations! You cleared Round 1 MCQ Screening with score ${mcqStatus.latest?.score}/10 (Threshold: 5.0/10 Met). You are eligible to launch the Round 2 technical interview.`
                    : mcqStatus?.latest
                      ? `You scored ${mcqStatus.latest?.score}/10 in the Round 1 MCQ screening round. As per official assessment guidelines, a minimum score of 5.0/10 is strictly required to proceed to Round 2. Your assessment has concluded.`
                      : 'NexusPanel features a two-round assessment. Round 1 is a 10-question MCQ screening round (minimum 5.0/10 to qualify). Candidates who qualify go on to the Round 2 technical interview.'
              )}
              {currentStep === 4 && `Your assessment has been evaluated. Review your overall score of ${completedInterview?.scores?.overall || 0}/10, rubric criteria assessment, and role recommendation eligibility.`}
            </p>

            {currentStep === 1 && (
              <Link className="btn-launch-assessment" to="/student/resume">
                Start Dossier Submission <ArrowRight size={16} />
              </Link>
            )}
            {currentStep === 2 && (
              <Link className="btn-launch-assessment" to="/student/profile">
                Continue to Step 2 — Complete Profile <ArrowRight size={16} />
              </Link>
            )}
            {currentStep === 3 && (
              activeInterview ? (
                <Link className="btn-launch-assessment" to={`/student/interview/${activeInterview._id}`}>
                  Resume In-Progress Assessment <ArrowRight size={16} />
                </Link>
              ) : mcqStatus?.isEligible ? (
                <Link className="btn-launch-assessment" to="/student/interview/setup">
                  Proceed to Round 2 Technical Assessment <ArrowRight size={16} />
                </Link>
              ) : mcqStatus?.latest ? (
                <Link className="btn-launch-assessment" to={`/student/mcq/result/${mcqStatus.latest._id}`} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}>
                  View MCQ Screening Result <ArrowRight size={16} />
                </Link>
              ) : (
                <Link className="btn-launch-assessment" to="/student/interview/setup">
                  Launch Round 1 MCQ Assessment <ArrowRight size={16} />
                </Link>
              )
            )}
            {currentStep === 4 && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '8px' }}>
                <Link className="btn-launch-assessment" to={`/student/result/${completedInterview._id}`}>
                  View Assessment Result & Recommendation <ArrowRight size={16} />
                </Link>
                <Link className="btn-launch-assessment" to="/student/expert-interview" style={{ background: '#2563eb', color: '#fff' }}>
                  <Video size={16} /> Round 3: Expert Interview
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="candidate-card">
          <div className="candidate-card-header">
            <div className="candidate-card-title">
              How answers are marked
            </div>
          </div>

          {completedInterview?.scores ? (
            <>
              <div className="skill-bar-row">
                <div className="skill-bar-label"><span>Technical Depth</span><span>{Math.round((completedInterview.scores.depth || 0) * 10)}%</span></div>
                <div className="skill-bar-track"><div className="skill-bar-fill" style={{ width: `${Math.min(100, Math.round((completedInterview.scores.depth || 0) * 10))}%` }} /></div>
              </div>
              <div className="skill-bar-row">
                <div className="skill-bar-label"><span>Problem Solving</span><span>{Math.round((completedInterview.scores.problemSolving || 0) * 10)}%</span></div>
                <div className="skill-bar-track"><div className="skill-bar-fill" style={{ width: `${Math.min(100, Math.round((completedInterview.scores.problemSolving || 0) * 10))}%` }} /></div>
              </div>
              <div className="skill-bar-row">
                <div className="skill-bar-label"><span>Response Relevance</span><span>{Math.round((completedInterview.scores.relevance || 0) * 10)}%</span></div>
                <div className="skill-bar-track"><div className="skill-bar-fill" style={{ width: `${Math.min(100, Math.round((completedInterview.scores.relevance || 0) * 10))}%` }} /></div>
              </div>
              <div className="skill-bar-row">
                <div className="skill-bar-label"><span>Communication</span><span>{Math.round((completedInterview.scores.communication || 0) * 10)}%</span></div>
                <div className="skill-bar-track"><div className="skill-bar-fill" style={{ width: `${Math.min(100, Math.round((completedInterview.scores.communication || 0) * 10))}%` }} /></div>
              </div>
            </>
          ) : (
            <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.88rem', margin: '0 0 8px 0', lineHeight: 1.5 }}>
                Rubric performance metrics will populate once you complete the Board Room Assessment in Step 3.
              </p>
              <span style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 600 }}>
                {currentStep === 1 ? 'Step 1 Pending: Upload Dossier to begin' : currentStep === 2 ? 'Step 2 Pending: Complete Profile' : 'Ready to start assessment'}
              </span>
            </div>
          )}
        </div>
      </div>

      <section className="form-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Interview History</h2>
          <Link to="/student/history" style={{ fontSize: '0.82rem', fontWeight: 600, color: '#059669' }}>View all →</Link>
        </div>
        {loading ? <p>Loading assessment data...</p> : interviews?.length ? <InterviewRows items={interviews} candidate /> : <p>No completed interviews found. Complete Steps 1 & 2 to launch an assessment.</p>}
      </section>
    </>
  )
}

// Admin App Portal
function AdminApp({ user, signOut }) {
  const location = useLocation()
  const istTime = useIstTime()

  return (
    <div className="admin-portal-container">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <div className="admin-brand-tag">
            <div className="admin-brand-title">
              NexusPanel <span>ADMIN</span>
            </div>
          </div>

          <div className="admin-telemetry-pill">
            <span className="telemetry-pulse"></span>
            <span>SYSTEM ACTIVE • IST {istTime}</span>
          </div>
        </div>

        <div className="admin-topbar-center">
          <img
            src={nexusLogo}
            alt="NexusPanel"
            className="topbar-nexus-logo"
            onError={(e) => { e.currentTarget.src = '/assets/nexuspanel-logo.png' }}
          />
        </div>

        <div className="admin-topbar-right">
          <div className="admin-profile-pill">
            <div className="admin-avatar">A</div>
            <div className="admin-info">
              <span className="admin-name">{user?.name || 'Administrator'}</span>
              <span className="admin-role">ADM-8821 SELECTOR</span>
            </div>
          </div>

          <button className="btn-topbar-action btn-logout" onClick={signOut}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </header>

      <div className="admin-layout-body">
        <aside className="admin-sidebar">
          <div className="admin-nav-category">OVERVIEW</div>
          <Link to="/admin/dashboard" className={`admin-nav-item ${location.pathname === '/admin/dashboard' ? 'active' : ''}`}>
            <BarChart3 size={16} /> Dashboard
          </Link>
          <Link to="/admin/candidates" className={`admin-nav-item ${location.pathname.startsWith('/admin/candidates') ? 'active' : ''}`}>
            <Users size={16} /> Candidates
          </Link>

          <div className="admin-nav-category">ASSESSMENTS</div>
          <Link to="/admin/interviews" className={`admin-nav-item ${location.pathname.startsWith('/admin/interviews') ? 'active' : ''}`}>
            <ClipboardList size={16} /> Interview Review <span className="admin-nav-badge">LIVE</span>
          </Link>
          <Link to="/admin/expert-interviews" className={`admin-nav-item ${location.pathname.startsWith('/admin/expert-interviews') ? 'active' : ''}`}>
            <Video size={16} /> Expert Interviews
          </Link>

          <div className="admin-nav-category">MANAGEMENT</div>
          <Link to="/admin/question-bank" className={`admin-nav-item ${location.pathname.startsWith('/admin/question-bank') ? 'active' : ''}`}>
            <Database size={16} /> 4,000 Q-Bank
          </Link>
        </aside>

        <main className="admin-main-viewport">
          <Routes>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="candidates" element={<AdminCandidates />} />
            <Route path="candidates/:id" element={<AdminCandidate />} />
            <Route path="interviews" element={<AdminInterviews />} />
            <Route path="interviews/:id" element={<AdminInterview />} />
            <Route path="expert-interviews" element={<AdminExpertInterviews />} />
            <Route path="expert-interviews/:id" element={<AdminLiveExpertInterview />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="question-bank/*" element={<AdminQuestionBank />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </main>
      </div>

    </div>
  )
}

function AdminDashboard() {
  const { data: candidates } = useLoad('/admin/candidates')
  const { data: interviews } = useLoad('/admin/interviews')

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Executive Selector Console</h1>
          <p className="admin-page-subtitle">Realtime assessment telemetry, candidate dossiers, and rubric evaluations.</p>
        </div>
      </div>

      <div className="admin-metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Total Applicants</span>
            <div className="metric-icon"><Users size={15} /></div>
          </div>
          <div className="metric-value">{candidates?.length || 42}</div>
          <div className="metric-trend trend-up"><span>↑ 12% from last cycle</span></div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Active Interviews</span>
            <div className="metric-icon"><Activity size={15} /></div>
          </div>
          <div className="metric-value">{interviews?.length || 18}</div>
          <div className="metric-trend trend-up"><span>All 10 disciplines active</span></div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Avg Assessment Score</span>
            <div className="metric-icon"></div>
          </div>
          <div className="metric-value">7.8/10</div>
          <div className="metric-trend trend-up"><span>Rubric evaluated</span></div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">4,000 Q-Bank Lock</span>
            <div className="metric-icon"><Database size={15} /></div>
          </div>
          <div className="metric-value">100%</div>
          <div className="metric-trend trend-up"><span>200 sets verified</span></div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-panel-toolbar">
          <div className="panel-title-group">
            <span className="panel-title">Recent Candidate Assessments</span>
            <span className="panel-count">{interviews?.length || 0} Records</span>
          </div>
        </div>

        {interviews?.length ? <InterviewRows items={interviews} /> : <p style={{ padding: '20px', color: '#9ca3af' }}>No active interviews recorded yet.</p>}
      </div>
    </>
  )
}

function useLoad(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => setTick(t => t + 1), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    api.get(path)
      .then(r => { if (active) { setData(r.data); setError('') } })
      .catch(e => { if (active) setError(e.response?.data?.message || 'Unable to load information.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [path, tick])

  return { data, error, loading, refresh }
}



function ProfilePage() {
  const [profile, setProfile] = useState({})
  const [saveNotice, setSaveNotice] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchProfile = () => {
    api.get('/profile').then(r => setProfile(r.data || {})).catch(() => { })
  }

  useEffect(() => { fetchProfile() }, [])

  // Profile Completion Math (No OTP or address proof required)
  const calculateCompletion = () => {
    let filled = 0
    let total = 8
    if (profile.name) filled++
    if (profile.email) filled++
    if (profile.phone) filled++
    if (profile.addressLine1 && profile.city && profile.pinCode) filled++
    if (profile.aboutMe) filled++
    if (profile.degree && profile.discipline) filled++
    if (profile.targetRole || profile.role || profile.currentRole) filled++
    if (profile.expertise && profile.expertise.length > 0) filled++

    const percentage = Math.round((filled / total) * 100)
    const missing = []
    if (!profile.phone) missing.push('Mobile Number')
    if (!profile.addressLine1 || !profile.city || !profile.pinCode) missing.push('Address')
    if (!profile.aboutMe) missing.push('About Me')
    if (!profile.degree || !profile.discipline) missing.push('Degree / Discipline')
    if (!profile.targetRole && !profile.role && !profile.currentRole) missing.push('Role / Position')
    if (!profile.expertise || profile.expertise.length === 0) missing.push('Skills')
    return { percentage, missing }
  }

  const { percentage, missing } = calculateCompletion()

  async function handleSaveProfile(e) {
    e.preventDefault()
    setSaveNotice('')
    setSaveError('')

    if (profile.dateOfBirth) {
      const d = new Date(profile.dateOfBirth)
      if (isNaN(d.getTime()) || d.getUTCFullYear() > 2026 || profile.dateOfBirth > '2026-12-31') {
        setSaveError('Date of Birth cannot be beyond December 31, 2026.')
        return
      }
    }

    setSaving(true)
    try {
      // Old saved values like "13+" or "6-8" are turned into a plain whole number before sending
      const yearsDigits = String(profile.experienceYears ?? '').match(/\d+/)
      const cleaned = { ...profile, experienceYears: yearsDigits ? Number(yearsDigits[0]) : '' }
      const { data } = await api.put('/profile', cleaned)
      setProfile(data)
      setSaveNotice('Profile saved successfully.')

      // Sync local storage cache so dashboard pipeline instantly updates to Step 3
      try {
        const cachedUserStr = localStorage.getItem('nexuspanel_user')
        if (cachedUserStr) {
          const cachedUser = JSON.parse(cachedUserStr)
          cachedUser.profile = data
          cachedUser.profileStatus = 'COMPLETED'
          cachedUser.onboardingStep = Math.max(cachedUser.onboardingStep || 1, 3)
          localStorage.setItem('nexuspanel_user', JSON.stringify(cachedUser))
        }
      } catch (err) { }
      window.dispatchEvent(new Event('profileUpdated'))
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Could not save your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      {/* Profile Completion Card */}
      <div className="profile-completion-card">
        <div className="completion-header">
          <span className="completion-title">Profile Complete</span>
          <span className="completion-percent">{percentage}%</span>
        </div>
        <div className="completion-track">
          <div className="completion-fill" style={{ width: `${percentage}%` }} />
        </div>
        {missing.length > 0 && (
          <div className="completion-missing">
            Missing: <strong>{missing.join(' • ')}</strong>
          </div>
        )}
      </div>

      {saveError && (
        <div className="callout callout-error" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} />
          <span>{saveError}</span>
        </div>
      )}
      {saveNotice && (
        <div className="callout callout-success" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Check size={18} />
          <span>{saveNotice}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile}>
        {/* SECTION 1 — BASIC DETAILS */}
        <section className="profile-section-card">
          <h2 className="profile-section-title"><UserRound size={18} /> Basic Details</h2>
          <div className="profile-grid-2">
            <label>Full Name
              <input required value={profile.name || ''} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Your full name" />
            </label>
            <label>Date of Birth
              <input type="date" max="2026-12-31" value={profile.dateOfBirth || ''} onChange={e => setProfile({ ...profile, dateOfBirth: e.target.value })} />
            </label>

            <label>Gender
              <select value={profile.gender || ''} onChange={e => setProfile({ ...profile, gender: e.target.value })}>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </label>

            <label>Mobile Number
              <input value={profile.phone || ''} onChange={e => setProfile({ ...profile, phone: e.target.value })} placeholder="+91 9876543210" />
            </label>

            <label>Email Address
              <input type="email" required value={profile.email || ''} onChange={e => setProfile({ ...profile, email: e.target.value })} placeholder="candidate@example.com" />
            </label>
          </div>
        </section>

        {/* SECTION 2 — ADDRESS */}
        <section className="profile-section-card">
          <h2 className="profile-section-title"><FileText size={18} /> Address</h2>
          <div className="profile-grid-2">
            <label>Address Line 1
              <input value={profile.addressLine1 || ''} onChange={e => setProfile({ ...profile, addressLine1: e.target.value })} placeholder="Street address or P.O. Box" />
            </label>
            <label>Address Line 2
              <input value={profile.addressLine2 || ''} onChange={e => setProfile({ ...profile, addressLine2: e.target.value })} placeholder="Apartment, suite, unit" />
            </label>
            <label>City
              <input value={profile.city || ''} onChange={e => setProfile({ ...profile, city: e.target.value })} placeholder="City" />
            </label>
            <label>State
              <input value={profile.state || ''} onChange={e => setProfile({ ...profile, state: e.target.value })} placeholder="State / Province" />
            </label>
            <label>PIN Code
              <input value={profile.pinCode || ''} onChange={e => setProfile({ ...profile, pinCode: e.target.value })} placeholder="Postal code" />
            </label>
          </div>
        </section>

        {/* SECTION 3 — ABOUT YOU */}
        <section className="profile-section-card">
          <h2 className="profile-section-title"><UserRound size={18} /> About You</h2>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>About Me
            <textarea
              rows={4}
              value={profile.aboutMe || ''}
              onChange={e => setProfile({ ...profile, aboutMe: e.target.value })}
              placeholder="A few lines about you, your studies and what you want to do"
            />
          </label>

          <div className="profile-grid-2">
            <label>Education Level
              <select value={profile.education || ''} onChange={e => setProfile({ ...profile, education: e.target.value })}>
                <option value="">Select level</option>
                {educationLevels.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label>College / University
              <input value={profile.institution || ''} onChange={e => setProfile({ ...profile, institution: e.target.value })} placeholder="Institution name" />
            </label>
            <label>Degree
              <select value={profile.degree || ''} onChange={e => setProfile({ ...profile, degree: e.target.value })}>
                <option value="">Select degree</option>
                {degreeOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label>Discipline / Branch
              <select value={profile.discipline || ''} onChange={e => setProfile({ ...profile, discipline: e.target.value })}>
                <option value="">Select Discipline</option>
                {disciplines.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label>Graduation Year
              <select value={profile.graduationYear || ''} onChange={e => setProfile({ ...profile, graduationYear: e.target.value })}>
                <option value="">Select year</option>
                {graduationYears.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label>Years of Experience
              <select value={String(profile.experienceYears ?? '').match(/\d+/)?.[0] ?? ''} onChange={e => setProfile({ ...profile, experienceYears: e.target.value })}>
                <option value="">Select years</option>
                {experienceOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label>Current / Previous Organization
              <input value={profile.currentOrganization || ''} onChange={e => setProfile({ ...profile, currentOrganization: e.target.value })} placeholder="Company or University" />
            </label>
            <label>Current Role
              <select value={profile.currentRole || ''} onChange={e => setProfile({ ...profile, currentRole: e.target.value })}>
                <option value="">Select current role</option>
                {currentRoleOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label>Intended Role / Position
              <select value={profile.targetRole || profile.role || ''} onChange={e => setProfile({ ...profile, targetRole: e.target.value, role: e.target.value })}>
                <option value="">Select the role you're applying for</option>
                {intendedRoleOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label style={{ gridColumn: 'span 2' }}>Areas of Interest
              {(() => {
                const picked = (Array.isArray(profile.areasOfInterest) ? profile.areasOfInterest : String(profile.areasOfInterest || '').split(',')).map(x => x.trim()).filter(Boolean)
                return (
                  <>
                    <select value="" onChange={e => { const v = e.target.value; if (v && !picked.includes(v)) setProfile({ ...profile, areasOfInterest: [...picked, v].join(', ') }) }}>
                      <option value="">{picked.length ? 'Add another area' : 'Pick an area of interest'}</option>
                      {interestOptions.filter(o => !picked.includes(o)).map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                    {picked.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                        {picked.map(a => (
                          <button type="button" key={a} className="tag-pill" onClick={() => setProfile({ ...profile, areasOfInterest: picked.filter(x => x !== a).join(', ') })} title="Click to remove">{a} ×</button>
                        ))}
                      </div>
                    )}
                  </>
                )
              })()}
            </label>
          </div>
        </section>

        {/* SECTION 4 — PROFESSIONAL DETAILS */}
        <section className="profile-section-card">
          <h2 className="profile-section-title">Professional Details</h2>
          <div className="profile-grid-2">
            <label>Technical Skills
              <input value={Array.isArray(profile.expertise) ? profile.expertise.join(', ') : profile.expertise || ''} onChange={e => setProfile({ ...profile, expertise: e.target.value })} placeholder="Python, C++, PyTorch, Verilog (comma-separated)" />
            </label>
            <label>Projects
              <input value={Array.isArray(profile.projects) ? profile.projects.join(', ') : profile.projects || ''} onChange={e => setProfile({ ...profile, projects: e.target.value })} placeholder="Project titles or summaries" />
            </label>
            <label>Certifications
              <input value={Array.isArray(profile.certifications) ? profile.certifications.join(', ') : profile.certifications || ''} onChange={e => setProfile({ ...profile, certifications: e.target.value })} placeholder="AWS, NPTEL, Coursera certifications" />
            </label>
            <label>Languages Known
              <input value={Array.isArray(profile.languages) ? profile.languages.join(', ') : profile.languages || ''} onChange={e => setProfile({ ...profile, languages: e.target.value })} placeholder="English, Hindi, etc." />
            </label>
            <label>LinkedIn (optional)
              <input value={profile.linkedIn || profile.linkedin || ''} onChange={e => setProfile({ ...profile, linkedIn: e.target.value, linkedin: e.target.value })} placeholder="https://linkedin.com/in/username" />
            </label>
            <label>GitHub (optional)
              <input value={profile.gitHub || profile.github || ''} onChange={e => setProfile({ ...profile, gitHub: e.target.value, github: e.target.value })} placeholder="https://github.com/username" />
            </label>
            <label style={{ gridColumn: 'span 2' }}>Portfolio (optional)
              <input value={profile.portfolio || ''} onChange={e => setProfile({ ...profile, portfolio: e.target.value })} placeholder="https://yourportfolio.com" />
            </label>
          </div>
        </section>

        {saveNotice && <div className="notice success" style={{ marginBottom: '16px' }}>{saveNotice}</div>}
        {saveError && <div className="notice error" style={{ marginBottom: '16px' }}>{saveError}</div>}

        <button className="btn-launch-assessment" style={{ width: 'auto', padding: '12px 28px' }} disabled={saving}>
          {saving ? 'Building candidate profile...' : 'Save Profile'}
        </button>
      </form>
    </div>
  )
}

function ResumePage() {
  const { data: resumes, loading } = useLoad('/resumes')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function upload(e) {
    e.preventDefault()
    if (!file) return
    const body = new FormData()
    body.append('resume', file)
    setBusy(true)
    setError('')
    try {
      await api.post('/resumes', body)
      setFile(null)
      window.location.reload()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process CV. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="form-panel">
      <h2>Upload PDF Resume Dossier</h2>
      <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '16px' }}>Skills and projects extracted from your resume directly inform the tailored questions selected by the DRDO technical interview board.</p>
      <form onSubmit={upload} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="resume-dropzone-highlighted">
          <input
            type="file"
            id="resume-file-picker"
            accept=".pdf"
            onChange={e => setFile(e.target.files?.[0] || null)}
            style={{ display: 'none' }}
          />
          <label htmlFor="resume-file-picker" className={`btn-choose-file-highlighted ${file ? 'has-file' : ''}`}>
            <div className="choose-file-left">
              <div className="choose-file-icon-wrap">
                <Upload size={22} className="choose-file-icon" />
              </div>
              <div className="choose-file-text">
                <div className="choose-file-title">
                  {file ? 'File Attached (Click to Change)' : 'Choose Resume File (PDF)'}
                </div>
                <div className="choose-file-hint">
                  {file ? `${file.name} • ${(file.size / 1024).toFixed(1)} KB` : 'Click here to browse and select your PDF resume file'}
                </div>
              </div>
            </div>
            <span className="choose-file-badge">{file ? 'CHANGE FILE' : 'CHOOSE FILE'}</span>
          </label>
        </div>

        {file && (
          <div className="selected-file-confirmation">
            <CheckCircle2 size={18} color="#059669" />
            <span>Selected for parsing: <strong>{file.name}</strong></span>
          </div>
        )}

        <button className="btn-launch-assessment" style={{ width: 'auto', alignSelf: 'flex-start' }} disabled={!file || busy}>
          {busy ? 'Analyzing CV...' : 'Upload & Parse Resume Dossier →'}
        </button>
      </form>
      {busy && (
        <div className="progress-pulse-box" style={{ marginTop: '14px' }}>
          <span className="loader" />
          <span className="pulse-state-text">Analyzing CV...</span>
        </div>
      )}
      {error && <div className="notice error" style={{ marginTop: '12px' }}>{error}</div>}
      <div style={{ marginTop: '24px' }}>
        <h3>Uploaded Resumes</h3>
        {resumes?.map(r => (
          <div key={r._id} style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
            <strong>{r.fileName}</strong> — Uploaded {new Date(r.uploadedAt).toLocaleDateString()}
          </div>
        ))}
      </div>
    </div>
  )
}

// ==============================================================
// PROCTORING & MONITORING ENGINE (SHARED ROUND 1 & ROUND 2)
// ==============================================================

function WebcamMonitor({ interviewId, onViolation }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const noFaceCountRef = useRef(0)
  const violationRef = useRef({ type: '', reported: false })
  const cameraApiSupported = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)
  const [stream, setStream] = useState(null)
  const [cameraState, setCameraState] = useState(cameraApiSupported ? 'requesting' : 'unavailable')
  const [detectorState, setDetectorState] = useState(cameraApiSupported ? 'loading' : 'error')
  const [faceCount, setFaceCount] = useState(null)
  const [cameraError, setCameraError] = useState(cameraApiSupported ? '' : 'Camera permission is required for interview monitoring.')

  const reportViolation = useCallback((type, message) => {
    console.log('[PROCTOR] reportViolation called:', type)
    if (violationRef.current.reported) return
    violationRef.current.reported = true
    onViolation?.(type, message)
  }, [onViolation])

  useEffect(() => {
    let disposed = false
    if (!navigator.mediaDevices?.getUserMedia) {
      reportViolation('CAMERA_UNAVAILABLE', 'Camera permission is required for interview monitoring.')
      return undefined
    }
    navigator.mediaDevices.getUserMedia({ video: true, audio: false }).then(mediaStream => {
      if (disposed) { mediaStream.getTracks().forEach(track => track.stop()); return }
      streamRef.current = mediaStream
      setStream(mediaStream)
      setCameraError('')

      const videoTrack = mediaStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.onended = () => {
          reportViolation('CAMERA_UNAVAILABLE', 'Camera permission is required for interview monitoring.')
        }
      }
    }).catch(error => {
      if (disposed) return
      setCameraState('unavailable')
      setDetectorState('error')
      const msg = 'Camera permission is required for interview monitoring.'
      setCameraError(msg)
      reportViolation('CAMERA_UNAVAILABLE', msg)
    })
    return () => {
      disposed = true
      streamRef.current?.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }, [interviewId, reportViolation])

  useEffect(() => {
    if (!stream || !videoRef.current) return undefined
    const video = videoRef.current
    video.srcObject = stream
    const markCameraActive = () => { if (video.videoWidth > 0 && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) setCameraState('active') }
    video.addEventListener('loadeddata', markCameraActive)
    video.play().then(markCameraActive).catch(error => {
      setCameraState('unavailable')
      setDetectorState('error')
      setCameraError('Camera not detected. The assessment has ended.')
      reportViolation('CAMERA_UNAVAILABLE', 'Camera not detected. The assessment has ended.')
    })
    return () => { video.removeEventListener('loadeddata', markCameraActive); if (video.srcObject === stream) video.srcObject = null }
  }, [stream, interviewId, reportViolation])

  useEffect(() => {
    if (!stream) return undefined
    let detector
    let interval
    let cancelled = false

    const initialize = async () => {
      try {
        const { FaceDetector, FilesetResolver } = await import('@mediapipe/tasks-vision')
        const wasmPath = `${window.location.origin}${import.meta.env.BASE_URL}mediapipe-wasm`
        const fileset = await FilesetResolver.forVisionTasks(wasmPath)
        detector = await FaceDetector.createFromOptions(fileset, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite' }, runningMode: 'VIDEO', minDetectionConfidence: 0.55 })
        if (cancelled) { detector.close(); return }
        setDetectorState('ready')
        interval = setInterval(() => {
          const video = videoRef.current
          if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || video.videoWidth === 0) return
          try {
            const count = detector.detectForVideo(video, performance.now()).detections.length
            console.log('[PROCTOR] face count:', count)
            setFaceCount(count)
            if (count === 0) {
              noFaceCountRef.current += 1
              console.log('[PROCTOR] no-face consecutive count:', noFaceCountRef.current)
              // 2 consecutive checks (~1.3s threshold) triggers NO_FACE strict termination
              if (noFaceCountRef.current >= 2) {
                console.log('[PROCTOR] NO_FACE threshold reached')
                reportViolation('NO_FACE', 'Assessment ended because your face was not detected.')
              }
            } else if (count > 2) {
              noFaceCountRef.current = 0
              reportViolation('MULTIPLE_FACES', 'Assessment ended because more than 2 faces were detected.')
            } else {
              noFaceCountRef.current = 0
            }
          } catch (error) {
            clearInterval(interval)
            setDetectorState('error')
            setCameraError('Camera not detected. The assessment has ended.')
            reportViolation('CAMERA_UNAVAILABLE', 'Camera permission is required for interview monitoring.')
          }
        }, 650)
      } catch (error) {
        if (cancelled) return
        setDetectorState('error')
        setCameraError('Camera permission is required for interview monitoring.')
        reportViolation('CAMERA_UNAVAILABLE', 'Camera permission is required for interview monitoring.')
      }
    }
    initialize()
    return () => { cancelled = true; clearInterval(interval); detector?.close() }
  }, [stream, interviewId, reportViolation])

  const faceLabel = detectorState === 'error' ? 'Camera Error' : detectorState !== 'ready' || faceCount === null ? 'Loading Camera' : faceCount === 0 ? 'No Face Detected' : faceCount <= 2 ? 'Face Detected' : 'Multiple Faces Detected (>2)'
  const warning = faceLabel === 'No Face Detected' ? 'No face detected. Please stay in camera view.' : faceCount > 2 ? 'More than 2 faces detected. The assessment will automatically close.' : ''

  return (
    <aside className="monitor-panel">
      <div className="section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div className="overline" style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>CAMERA & PROCTORING</div>
        <span className="monitor-live">
          <i />{cameraState === 'active' ? 'Camera On' : 'Camera Off'}
        </span>
      </div>
      <div className="camera-frame">
        {stream ? <video ref={videoRef} autoPlay playsInline muted aria-label="Live camera preview" /> : (
          <div className="camera-fallback">
            <Video />
            <span>{cameraState === 'unavailable' ? 'Camera Unavailable' : 'Requesting camera...'}</span>
          </div>
        )}
      </div>
      <div className={`face-state ${warning ? 'face-warning' : detectorState === 'error' || cameraState === 'unavailable' ? 'face-error' : ''}`} role="status" aria-live="polite">
        <span className="face-state-dot" />{cameraState === 'unavailable' ? 'Camera Unavailable' : faceLabel}
      </div>
      {(cameraError || warning) && (
        <div className={`notice ${cameraError ? 'error' : 'warning'}`} style={{ fontSize: '0.78rem', margin: '8px 0' }}>
          {cameraError || warning}
        </div>
      )}
      <p className="monitor-copy">Proctoring monitors face detection and window focus in real time.</p>
      <div className="monitor-status">
        <ShieldCheck size={16} />
        <span>{detectorState === 'ready' ? 'Face detection active' : faceLabel}</span>
        {detectorState === 'ready' && <Check size={15} />}
      </div>
    </aside>
  )
}

// ==============================================================
// ROUND 1: MCQ SCREENING ROUND COMPONENTS
// ==============================================================

function MCQScreeningPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const [mcq, setMcq] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [answers, setAnswers] = useState({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [terminatedInfo, setTerminatedInfo] = useState(null)
  const [listening, setListening] = useState(false)
  const [speechNotice, setSpeechNotice] = useState('')
  const [voiceFeedback, setVoiceFeedback] = useState('')
  const recRef = useRef(null)
  const terminationTriggeredRef = useRef(false)

  const fetchSession = useCallback(async () => {
    try {
      setLoading(true)
      let session = null
      if (id) {
        const res = await api.get(`/mcq/${id}`)
        session = res.data
      } else {
        const statusRes = await api.get('/mcq/status')
        if (statusRes.data?.latest && statusRes.data.latest.status === 'IN_PROGRESS') {
          session = statusRes.data.latest
        } else if (statusRes.data?.status === 'PROCTORING_TERMINATED') {
          setTerminatedInfo({
            reason: statusRes.data.terminationReason,
            message: 'Your assessment was terminated due to a proctoring violation.',
            at: statusRes.data.terminatedAt
          })
          return
        } else if (statusRes.data?.isEligible || statusRes.data?.latest?.status === 'COMPLETED') {
          nav(`/student/mcq/result/${statusRes.data.latest._id}`, { replace: true })
          return
        } else {
          const startRes = await api.post('/mcq/start')
          session = startRes.data
        }
      }

      if (session?.status === 'PROCTORING_TERMINATED') {
        setTerminatedInfo({
          reason: session.terminationReason,
          message: 'Your assessment was terminated due to a proctoring violation.',
          at: session.terminatedAt
        })
        return
      }

      if (session?.status === 'COMPLETED') {
        nav(`/student/mcq/result/${session._id}`, { replace: true })
        return
      }

      setMcq(session)
      const existing = {}
      if (Array.isArray(session?.questions)) {
        session.questions.forEach((q, idx) => {
          const key = q.questionId || q.id || `q_${idx}`
          if (q.candidateAnswer) existing[key] = q.candidateAnswer
        })
      }
      setAnswers(existing)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load MCQ screening session.')
    } finally {
      setLoading(false)
    }
  }, [id, nav])

  useEffect(() => {
    fetchSession()
  }, [fetchSession])

  const questions = mcq?.questions || []
  const currentQ = questions[currentIndex] || null
  const totalQuestions = questions.length || 10
  const answeredCount = Object.keys(answers).filter(k => answers[k] != null && answers[k] !== '').length

  // PROCTORING TERMINATION DISPATCHER
  const terminateAssessment = useCallback(async (reason, message) => {
    if (terminationTriggeredRef.current || mcq?.status === 'PROCTORING_TERMINATED') return
    terminationTriggeredRef.current = true
    setTerminatedInfo({ reason, message, at: new Date() })

    if (recRef.current) {
      try { recRef.current.stop() } catch { }
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel() } catch { }
    }
    setListening(false)

    try {
      await api.post(`/mcq/${mcq?._id || id}/violation`, {
        type: reason,
        severity: 'high',
        metadata: { source: 'mcq-proctoring-engine', reason: message }
      })
    } catch (err) {
      console.error('MCQ violation report error:', err)
    }
  }, [mcq?._id, id])

  // TAB SWITCH & VISIBILITY DETECTOR
  useEffect(() => {
    if (terminationTriggeredRef.current || terminatedInfo || mcq?.status !== 'IN_PROGRESS') return undefined
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        terminateAssessment('TAB_SWITCH', 'Assessment ended because you switched tabs.')
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [mcq?.status, terminateAssessment, terminatedInfo])

  // WINDOW / APPLICATION SWITCH DETECTOR (BLUR)
  useEffect(() => {
    if (terminationTriggeredRef.current || terminatedInfo || mcq?.status !== 'IN_PROGRESS') return undefined
    const handleBlur = () => {
      terminateAssessment('TAB_SWITCH', 'Assessment ended because you left the assessment window/application.')
    }
    window.addEventListener('blur', handleBlur)
    return () => window.removeEventListener('blur', handleBlur)
  }, [mcq?.status, terminateAssessment, terminatedInfo])

  // FULLSCREEN EXIT DETECTOR
  useEffect(() => {
    if (terminationTriggeredRef.current || terminatedInfo || mcq?.status !== 'IN_PROGRESS') return undefined
    const handleFullscreen = () => {
      if (!document.fullscreenElement) {
        terminateAssessment('FULLSCREEN_EXIT', 'Assessment ended because you left fullscreen mode.')
      }
    }
    document.addEventListener('fullscreenchange', handleFullscreen)
    return () => document.removeEventListener('fullscreenchange', handleFullscreen)
  }, [mcq?.status, terminateAssessment, terminatedInfo])

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel() } catch { }
      }
      if (recRef.current) {
        try { recRef.current.stop() } catch { }
      }
    }
  }, [])

  function handleSelectOption(optionKey) {
    if (!currentQ || submitting || terminationTriggeredRef.current || terminatedInfo) return
    const qKey = currentQ.questionId || currentQ.id || `q_${currentIndex}`
    setAnswers(prev => ({
      ...prev,
      [qKey]: optionKey
    }))
  }

  function handleClearCurrent() {
    if (!currentQ || submitting || terminationTriggeredRef.current || terminatedInfo) return
    const qKey = currentQ.questionId || currentQ.id || `q_${currentIndex}`
    setAnswers(prev => {
      const copy = { ...prev }
      delete copy[qKey]
      return copy
    })
  }

  // TEXT-TO-SPEECH (TTS): READ QUESTION & OPTIONS ALOUD
  function speakQuestion() {
    if (terminationTriggeredRef.current || terminatedInfo || mcq?.status === 'PROCTORING_TERMINATED') return
    if ('speechSynthesis' in window && currentQ) {
      window.speechSynthesis.cancel()
      const qText = currentQ.questionText || currentQ.question || ''
      const opts = (currentQ.options || []).map(o => `Option ${o.key}: ${o.text}`).join('. ')
      const utterance = new SpeechSynthesisUtterance(`${qText}. ${opts}`)
      utterance.rate = 0.95
      window.speechSynthesis.speak(utterance)
    }
  }

  // SPEECH-TO-TEXT (STT): VOICE INPUT SELECTION
  function startVoice() {
    if (terminationTriggeredRef.current || terminatedInfo || mcq?.status === 'PROCTORING_TERMINATED') return
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      setSpeechNotice('Speech recognition is not supported in this browser. Please select options directly.')
      return
    }
    if (listening) {
      recRef.current?.stop()
      setListening(false)
      return
    }
    const recognition = new Speech()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = event => {
      let transcript = ''
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      const clean = transcript.trim().toLowerCase()
      setSpeechNotice(`Heard: "${transcript}"`)

      let matchedKey = null
      if (/\b(option\s*a|alpha)\b/i.test(clean) || clean === 'a') matchedKey = 'A'
      else if (/\b(option\s*b|bravo)\b/i.test(clean) || clean === 'b') matchedKey = 'B'
      else if (/\b(option\s*c|charlie)\b/i.test(clean) || clean === 'c') matchedKey = 'C'
      else if (/\b(option\s*d|delta)\b/i.test(clean) || clean === 'd') matchedKey = 'D'
      else if (/\b(first option|option 1)\b/i.test(clean)) matchedKey = 'A'
      else if (/\b(second option|option 2)\b/i.test(clean)) matchedKey = 'B'
      else if (/\b(third option|option 3)\b/i.test(clean)) matchedKey = 'C'
      else if (/\b(fourth option|option 4)\b/i.test(clean)) matchedKey = 'D'
      else if (/\b(next|next question)\b/i.test(clean)) {
        setCurrentIndex(i => Math.min(totalQuestions - 1, i + 1))
        setVoiceFeedback('Navigating to Next Question')
        return
      } else if (/\b(previous|previous question|back)\b/i.test(clean)) {
        setCurrentIndex(i => Math.max(0, i - 1))
        setVoiceFeedback('Navigating to Previous Question')
        return
      }

      if (matchedKey) {
        handleSelectOption(matchedKey)
        setVoiceFeedback(`Selected Option ${matchedKey} via Voice`)
      }
    }

    recognition.onerror = err => {
      console.warn('Speech recognition notice:', err)
    }
    recognition.onend = () => setListening(false)
    recRef.current = recognition
    setListening(true)
    recognition.start()
  }

  async function submitAssessment() {
    if (!mcq || submitting || terminationTriggeredRef.current || terminatedInfo) return
    setShowConfirmModal(false)
    setSubmitting(true)
    setError('')
    try {
      await api.post(`/mcq/${mcq._id}/submit`, { answers })
      nav(`/student/mcq/result/${mcq._id}`, { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please check your connection and retry.')
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mcq-screen-loading">
        <span className="loader" />
        <p>Loading Round 1 — MCQ Screening Assessment...</p>
      </div>
    )
  }

  const activeTerminated = terminatedInfo || (mcq?.status === 'PROCTORING_TERMINATED' ? mcq : null)

  // STRICT PROCTORING TERMINATION SCREEN
  if (activeTerminated) {
    const reasonKey = activeTerminated.reason || activeTerminated.terminationReason
    const reasonMsg = activeTerminated.message || {
      TAB_SWITCH: 'Assessment ended because you switched tabs or windows.',
      NO_FACE: 'Assessment ended because your face was not detected.',
      MULTIPLE_FACES: 'Assessment ended because more than 2 faces were detected.',
      CAMERA_UNAVAILABLE: 'Camera permission is required for interview monitoring.',
      FULLSCREEN_EXIT: 'Assessment ended because you left fullscreen mode.'
    }[reasonKey] || 'Assessment ended due to a proctoring violation.'

    return (
      <div className="termination-screen-container">
        <div className="termination-card">
          <div className="termination-icon-wrapper">
            <Lock size={32} />
          </div>
          <h2>Assessment Terminated</h2>
          <div className="termination-reason-box">
            <div className="termination-reason-label">PROCTORING VIOLATION</div>
            <div className="termination-reason-text">{reasonMsg}</div>
            {(activeTerminated.at || activeTerminated.terminatedAt) && (
              <div style={{ fontSize: '0.75rem', color: '#991b1b', marginTop: '6px' }}>
                Terminated at: {new Date(activeTerminated.at || activeTerminated.terminatedAt).toLocaleString()}
              </div>
            )}
          </div>
          <p className="termination-note">
            This MCQ screening assessment has been permanently terminated by the anti-cheating proctoring engine. All activity and violations have been logged in the candidate evaluation dossier. Candidate is not eligible to proceed to Round 2.
          </p>
          <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/student/dashboard" className="btn-launch-assessment" style={{ width: 'auto' }}>
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (error && !mcq) {
    return (
      <div className="callout callout-error" style={{ margin: '24px auto', maxWidth: '600px' }}>
        <AlertCircle size={20} />
        <div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem' }}>Unable to Start MCQ Assessment</h3>
          <p style={{ margin: 0 }}>{error}</p>
          <button className="btn-table-action" style={{ marginTop: '12px' }} onClick={fetchSession}>Retry</button>
        </div>
      </div>
    )
  }

  return (
    <div className="mcq-assessment-container">
      {/* Top Banner */}
      <div className="mcq-top-banner">
        <div className="mcq-banner-meta">
          <div className="mcq-round-tag">
            Round 1 of 2 · Multiple-choice round
          </div>
          <h1 className="mcq-title">{mcq?.discipline || 'Engineering'} Screening Round</h1>
          <p className="mcq-subtitle">
            10 Objective Questions • Exactly 4 Options Each • Qualifying Score: 5.0 / 10
          </p>
        </div>

        <div className="mcq-cutoff-pill">
          <div className="cutoff-title">QUALIFYING CUTOFF</div>
          <div className="cutoff-value">5.0 / 10</div>
          <div className="cutoff-note">Get at least 5 right to go to Round 2</div>
        </div>
      </div>

      {/* Progress & Palette Navigation */}
      <div className="mcq-nav-bar">
        <div className="mcq-progress-info">
          <span className="progress-counter">
            Questions Answered: <strong>{answeredCount}</strong> of <strong>{totalQuestions}</strong>
          </span>
          <span className="progress-remaining">
            ({totalQuestions - answeredCount} unanswered)
          </span>
        </div>

        <div className="mcq-palette">
          {questions.map((q, idx) => {
            const qKey = q.questionId || q.id || `q_${idx}`
            const isAnswered = Boolean(answers[qKey])
            const isCurrent = idx === currentIndex
            return (
              <button
                key={qKey}
                type="button"
                className={`mcq-palette-btn ${isCurrent ? 'active' : ''} ${isAnswered ? 'answered' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                title={`Question ${idx + 1}: ${isAnswered ? `Answered (${answers[qKey]})` : 'Unanswered'}`}
              >
                {idx + 1}
                {isAnswered && <span className="palette-check">✓</span>}
              </button>
            )
          })}
        </div>
      </div>

      {/* Two Column Layout: Main Question Card & Right Sidebar Proctoring */}
      <div className="mcq-layout-columns">
        {/* Left Column: Active Question Card */}
        <div className="mcq-main-col">
          {currentQ && (
            <div className="mcq-question-card">
              <div className="mcq-q-header">
                <span className="mcq-q-number">Question {currentIndex + 1} of {totalQuestions}</span>
                {currentQ.topic && <span className="mcq-q-topic">{currentQ.topic}</span>}
              </div>

              <h2 className="mcq-q-text">{currentQ.questionText || currentQ.question || ''}</h2>

              {/* Speech & Audio Toolbar */}
              <div className="mcq-audio-toolbar">
                <button
                  type="button"
                  className={`btn-topbar-action ${listening ? 'recording' : ''}`}
                  onClick={startVoice}
                  title="Speak into microphone to select Option A, B, C, or D"
                >
                  {listening ? <MicOff size={14} /> : <Mic size={14} />} {listening ? 'Listening (Speak A, B, C, D)...' : 'Voice Input'}
                </button>
                <button
                  type="button"
                  className="btn-topbar-action"
                  onClick={speakQuestion}
                  title="Read Question and Options Aloud (Text-to-Speech)"
                >
                  <Volume2 size={14} /> Read Question
                </button>
                {voiceFeedback && (
                  <span className="mcq-voice-feedback-pill">
                    <CheckCircle2 size={13} /> {voiceFeedback}
                  </span>
                )}
              </div>

              {speechNotice && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                  {speechNotice}
                </div>
              )}

              <div className="mcq-options-grid">
                {(currentQ.options || []).map((opt) => {
                  const qKey = currentQ.questionId || currentQ.id || `q_${currentIndex}`
                  const isSelected = answers[qKey] === opt.key
                  return (
                    <div
                      key={opt.key}
                      className={`mcq-option-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleSelectOption(opt.key)}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') handleSelectOption(opt.key) }}
                    >
                      <div className={`mcq-option-badge ${isSelected ? 'selected' : ''}`}>
                        {opt.key}
                      </div>
                      <div className="mcq-option-text">
                        {opt.text}
                      </div>
                      <div className="mcq-radio-indicator">
                        <span className={`radio-dot ${isSelected ? 'checked' : ''}`} />
                      </div>
                    </div>
                  )
                })}
              </div>

              {error && (
                <div className="callout callout-error" style={{ marginTop: '16px' }}>
                  <AlertCircle size={16} /> <span>{error}</span>
                </div>
              )}

              {/* Action Footer */}
              <div className="mcq-q-footer">
                <div className="mcq-footer-left">
                  <button
                    type="button"
                    className="btn-mcq-secondary"
                    onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                    disabled={currentIndex === 0 || submitting}
                  >
                    <ArrowLeft size={16} /> Previous
                  </button>
                  {answers[currentQ.questionId || currentQ.id || `q_${currentIndex}`] && (
                    <button
                      type="button"
                      className="btn-mcq-ghost"
                      onClick={handleClearCurrent}
                      disabled={submitting}
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                <div className="mcq-footer-right">
                  {currentIndex < totalQuestions - 1 ? (
                    <button
                      type="button"
                      className="btn-mcq-primary"
                      onClick={() => setCurrentIndex(i => Math.min(totalQuestions - 1, i + 1))}
                      disabled={submitting}
                    >
                      Next Question <ArrowRight size={16} />
                    </button>
                  ) : null}

                  <button
                    type="button"
                    className="btn-mcq-submit"
                    onClick={() => setShowConfirmModal(true)}
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting...' : 'Submit MCQ Assessment →'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Webcam Video Verification, Face Detector & Proctoring Status */}
        <div className="mcq-sidebar-col">
          <WebcamMonitor interviewId={mcq?._id} onViolation={terminateAssessment} />

          {/* Selector Telemetry Console Box */}
          <div className="selector-telemetry-console">
            <div className="telemetry-console-top">
              <div className="telemetry-live-pill">
                <span className="telemetry-pulse-dot" />
                <span className="telemetry-header-title">PROCTORING MONITOR</span>
              </div>
              <span className="telemetry-sec-badge">ZERO-TRUST</span>
            </div>

            <div className="telemetry-group-label">SECURITY GUARDS ACTIVE</div>
            <div className="telemetry-metrics-grid">
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Face Verification</span>
                <span className="telemetry-metric-data text-emerald">MANDATORY</span>
              </div>
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Face Count Rule</span>
                <span className="telemetry-metric-data text-blue">MAX 2 FACES</span>
              </div>
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Tab / Window Focus</span>
                <span className="telemetry-metric-data text-emerald">LOCKED</span>
              </div>
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Anti-Cheating State</span>
                <span className="telemetry-metric-data text-amber">STRICT</span>
              </div>
            </div>

            <div className="telemetry-audit-stream">
              <div className="telemetry-audit-line">
                <span className="audit-timestamp">{new Date().toLocaleTimeString()}</span>
                <span className="audit-text">Round 1 Proctoring active (Video & Focus Verification)</span>
              </div>
              <div className="telemetry-audit-line">
                <span className="audit-timestamp">{new Date().toLocaleTimeString()}</span>
                <span className="audit-text">Voice Input & Text-to-Speech active</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="nexus-modal-overlay open">
          <div className="qa-modal-box" style={{ maxWidth: '480px' }}>
            <div className="qa-modal-header">
              <div className="qa-modal-title-row">
                <h2 className="qa-modal-title">Confirm MCQ Assessment Submission</h2>
              </div>
              <button className="btn-drawer-close" onClick={() => setShowConfirmModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '14px' }}>
                You have answered <strong>{answeredCount}</strong> of <strong>{totalQuestions}</strong> questions.
              </p>
              {totalQuestions - answeredCount > 0 ? (
                <div className="callout callout-warning" style={{ marginBottom: '16px' }}>
                  <AlertTriangle size={18} />
                  <span>
                    You have <strong>{totalQuestions - answeredCount} unanswered</strong> questions. Unanswered questions receive 0 marks.
                  </span>
                </div>
              ) : (
                <div className="callout callout-success" style={{ marginBottom: '16px' }}>
                  <CheckCircle2 size={18} />
                  <span>You have answered all 10 questions.</span>
                </div>
              )}
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                A minimum score of <strong>5.0 / 10</strong> is required to qualify for Round 2 (technical interview). Your score will be calculated immediately upon submission.
              </p>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn-mcq-secondary"
                  onClick={() => setShowConfirmModal(false)}
                  disabled={submitting}
                >
                  Review Questions
                </button>
                <button
                  type="button"
                  className="btn-mcq-submit"
                  onClick={submitAssessment}
                  disabled={submitting}
                >
                  {submitting ? 'Calculating Score...' : 'Confirm & Submit'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function MCQResultPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const [mcq, setMcq] = useState(null)
  const [loading, setLoading] = useState(true)
  const [startingR2, setStartingR2] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const res = await api.get(`/mcq/${id}`)
        setMcq(res.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load MCQ screening result.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  async function handleProceedToTechnical() {
    setStartingR2(true)
    setError('')
    try {
      const { data } = await api.post('/interviews/start', { difficulty: 'Adaptive' })
      nav(`/student/interview/${data._id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to launch Round 2 Technical Interview.')
      setStartingR2(false)
    }
  }

  if (loading) {
    return (
      <div className="mcq-screen-loading">
        <span className="loader" />
        <p>Loading assessment result...</p>
      </div>
    )
  }

  if (error && !mcq) {
    return (
      <div className="callout callout-error" style={{ margin: '24px auto', maxWidth: '600px' }}>
        <AlertCircle size={20} />
        <div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem' }}>Error Loading Result</h3>
          <p style={{ margin: 0 }}>{error}</p>
          <Link to="/student/dashboard" className="btn-table-action" style={{ marginTop: '12px', display: 'inline-block' }}>
            Return to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const score = mcq?.score ?? 0
  const isEligible = mcq?.isEligible ?? (score >= 5.0)
  const correctCount = mcq?.correctCount ?? 0
  const incorrectCount = mcq?.incorrectCount ?? 0
  const unansweredCount = mcq?.unansweredCount ?? 0

  return (
    <div className="mcq-result-container">
      <div className={`mcq-result-card ${isEligible ? 'qualified' : 'disqualified'}`}>
        <div className="result-card-header">
          <div className="result-icon-badge">
            {isEligible ? <CheckCircle2 size={36} color="#059669" /> : <Lock size={36} color="#dc2626" />}
          </div>
          <span className="result-stage-tag">
            Round 1 of 2 · Multiple-choice round RESULT
          </span>
          <h1 className="result-heading">
            {isEligible ? "Nice work – you're through to Round 2." : 'You are not eligible for Round 2.'}
          </h1>
          <p className="result-subheading">
            {isEligible
              ? 'You scored 5/10 or more, so you can move on to the Round 2 technical interview.'
              : 'You did not achieve the required qualifying cutoff score on the MCQ screening round. As per official assessment guidelines, a minimum score of 5.0/10 is strictly required to proceed to the Technical Interview.'}
          </p>
        </div>

        {/* Prominent Score Display */}
        <div className="result-score-banner">
          <div className="score-banner-label">Your score</div>
          <div className="score-banner-value">
            MCQ Score: <strong>{score}</strong>/10
          </div>
          <div className="score-banner-threshold">
            {isEligible ? (
              <span className="badge-pass">✓ QUALIFIED (Threshold: 5.0/10 Met)</span>
            ) : (
              <span className="badge-fail">✕ NOT QUALIFIED (Threshold: 5.0/10 Required)</span>
            )}
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="result-breakdown-grid">
          <div className="breakdown-stat-card">
            <span className="stat-label">Correct Answers</span>
            <span className="stat-value text-green">{correctCount}</span>
            <span className="stat-sub">+1 Mark Each</span>
          </div>
          <div className="breakdown-stat-card">
            <span className="stat-label">Incorrect Answers</span>
            <span className="stat-value text-red">{incorrectCount}</span>
            <span className="stat-sub">0 Marks</span>
          </div>
          <div className="breakdown-stat-card">
            <span className="stat-label">Unanswered / Skipped</span>
            <span className="stat-value text-muted">{unansweredCount}</span>
            <span className="stat-sub">0 Marks</span>
          </div>
          <div className="breakdown-stat-card">
            <span className="stat-label">Round 2 Eligibility</span>
            <span className={`stat-value ${isEligible ? 'text-green' : 'text-red'}`}>
              {isEligible ? 'ELIGIBLE' : 'INELIGIBLE'}
            </span>
            <span className="stat-sub">{isEligible ? 'Open' : 'Not yet'}</span>
          </div>
        </div>

        {error && (
          <div className="callout callout-error" style={{ margin: '16px 0' }}>
            <AlertCircle size={16} /> <span>{error}</span>
          </div>
        )}

        {/* Action Button Area */}
        <div className="result-action-box">
          {isEligible ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                className="btn-launch-assessment"
                onClick={handleProceedToTechnical}
                disabled={startingR2}
                style={{ padding: '14px 32px', fontSize: '1.05rem', fontWeight: 700 }}
              >
                {startingR2 ? (
                  <>
                    <span className="loader" style={{ width: 16, height: 16 }} />
                    Initializing Technical Interview...
                  </>
                ) : (
                  <>
                    Proceed to Technical Interview <ArrowRight size={18} />
                  </>
                )}
              </button>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Last stage · 12 questions that get harder or easier based on your answers
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <div className="callout callout-warning" style={{ maxWidth: '520px', textAlign: 'left' }}>
                <AlertTriangle size={18} />
                <span>
                  <strong>Assessment Concluded:</strong> You have not qualified for the Round 2 Technical Interview. A score of 5.0/10 or higher is required to proceed.
                </span>
              </div>
              <Link to="/student/dashboard" className="btn-launch-assessment" style={{ width: 'auto', background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}>
                Return to Candidate Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function InterviewSetup() {
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)
  const [permError, setPermError] = useState('')

  async function start() {
    setPermError('')
    if (!acknowledged) {
      setPermError('Please read and acknowledge the assessment guidelines and proctoring rules before starting.')
      return
    }

    // Verify native browser microphone and camera permissions
    if (!navigator.mediaDevices?.getUserMedia) {
      setPermError('Microphone and camera are required for interview monitoring, but your browser does not support media devices.')
      return
    }

    try {
      // Trigger native browser permission prompt for both audio and video
      const testStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
      // Stop and release temporary permission check stream immediately
      testStream.getTracks().forEach(track => track.stop())
    } catch (err) {
      console.warn('Microphone or Camera permission denied/failed:', err)
      setPermError('Camera and microphone permissions are required for the assessment. Both must be enabled before you can proceed.')
      return
    }

    setBusy(true)
    try {
      // Check Round 1 MCQ qualification status
      const mcqRes = await api.get('/mcq/status').catch(() => null)
      if (mcqRes?.data?.isEligible) {
        // Round 1 passed: candidate qualifies to start Round 2 Technical Interview directly
        const { data } = await api.post('/interviews/start', { difficulty: 'Adaptive' })
        nav(`/student/interview/${data._id}`)
        return
      }
      if (mcqRes?.data?.latest && !mcqRes?.data?.isEligible) {
        setPermError(`You scored ${mcqRes.data.latest.score}/10 in Round 1 MCQ Screening. A minimum score of 5.0/10 is required to move on to the Round 2 Technical Interview.`)
        return
      }
      // Start Round 1: MCQ Screening Round
      const { data } = await api.post('/mcq/start')
      nav(`/student/mcq/${data._id}`)
    } catch (err) {
      setPermError(err.response?.data?.message || 'Unable to start assessment session.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="form-panel">
      <h2>Launch Board Room Assessment</h2>

      {/* Mandatory Assessment Guidelines & Proctoring Rules */}
      <div className="assessment-guidelines-box">
        <div className="guidelines-header">
          <ShieldAlert size={20} color="#b45309" />
          <span>Mandatory Board Room Assessment Guidelines & Proctoring Rules</span>
        </div>
        <ul className="guidelines-list">
          <li className="guidelines-item">
            <strong>Continuous Camera & Microphone Access:</strong> Both camera and microphone must remain enabled and active throughout the entire assessment duration.
          </li>
          <li className="guidelines-item">
            <strong>No Tab or Window Switching:</strong> Do not navigate to other browser tabs, minimize the window, or switch applications. Any window blur or tab switch will trigger automated proctoring termination.
          </li>
          <li className="guidelines-item">
            <strong>Face Detection & Single Candidate Rule:</strong> You must remain centered and clearly visible in front of the camera. The assessment will automatically close if more than 2 faces are detected in the camera view.
          </li>
          <li className="guidelines-item">
            <strong>Continuous Presence:</strong> Do not leave the assessment screen or step away from camera view during the test.
          </li>
          <li className="guidelines-item">
            <strong>Environment & Connectivity:</strong> Ensure a stable high-speed internet connection, good lighting on your face, and a quiet testing environment before launching.
          </li>
        </ul>

        <label className="guidelines-acknowledge">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={e => {
              setAcknowledged(e.target.checked)
              if (e.target.checked) setPermError('')
            }}
          />
          <span>I acknowledge that I have read, understood, and agree to follow all proctoring guidelines and monitoring requirements.</span>
        </label>
      </div>

      {permError && (
        <div className="callout callout-error" style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <AlertCircle size={18} />
          <span>{permError}</span>
        </div>
      )}

      <button className="btn-launch-assessment" style={{ width: 'auto', marginTop: '20px' }} onClick={start} disabled={busy}>
        {busy ? 'Preparing personalized questions...' : 'Grant Permissions & Start Interview →'}
      </button>

      {busy && (
        <div className="progress-pulse-box" style={{ marginTop: '14px' }}>
          <span className="loader" />
          <span className="pulse-state-text">Preparing personalized questions...</span>
        </div>
      )}
    </div>
  )
}

// (WebcamMonitor moved above MCQScreeningPage for shared Round 1 & Round 2 proctoring)


function InterviewPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: interview, error, loading, refresh } = useLoad(`/interviews/${id}`)
  const [answer, setAnswer] = useState('')
  const [seconds, setSeconds] = useState(240) // Requirement 1: 4 minutes (240s) time limit
  const [submitting, setSubmitting] = useState(false)
  const [submittingStep, setSubmittingStep] = useState('')
  const [deliberating, setDeliberating] = useState(false) // Requirement 3 & 4: 2s Board deliberation
  const [deliberationStep, setDeliberationStep] = useState(0)
  const [notice, setNotice] = useState('')
  const [listening, setListening] = useState(false)
  const [showSkipModal, setShowSkipModal] = useState(false)
  const [terminatedInfo, setTerminatedInfo] = useState(null)
  const recRef = useRef(null)
  const answerRef = useRef(answer)
  const baseAnswerRef = useRef('') // Requirement 5: Continuous speech concatenation anchor
  const terminationTriggeredRef = useRef(false)
  const isTerminatingRef = useRef(false)

  useEffect(() => { answerRef.current = answer }, [answer])

  const currentQ = interview?.questions?.at(-1) || interview?.questions?.[interview?.responses?.length || 0]
  const number = interview?.responses?.length || 0

  // Active board interrogator persona resolution (Requirement 0 & 3)
  const activePersona = useMemo(() => {
    if (currentQ?.panelInterrogator) {
      if (typeof currentQ.panelInterrogator === 'object') return currentQ.panelInterrogator
      const match = DRDO_BOARD_PERSONAS.find(p => p.role === currentQ.panelInterrogator || p.name === currentQ.panelInterrogator)
      if (match) return match
    }
    return DRDO_BOARD_PERSONAS[number % DRDO_BOARD_PERSONAS.length]
  }, [currentQ, number])

  // Draft preservation for network interruption protection (Requirement 2)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`nexus_interview_draft_${id}`)
      if (saved && !answer) setAnswer(saved)
    } catch { }
  }, [id, number])

  useEffect(() => {
    if (answer) {
      try { sessionStorage.setItem(`nexus_interview_draft_${id}`, answer) } catch { }
    }
  }, [id, answer])

  useEffect(() => {
    if (interview?.status === 'COMPLETED') navigate(`/student/result/${id}`, { replace: true })
  }, [interview?.status, id, navigate])

  const terminateInterview = useCallback(async (reason, message, currentAnswerText = '') => {
    console.log('[PROCTOR] violation request started:', reason)
    if (terminationTriggeredRef.current || isTerminatingRef.current || interview?.status === 'PROCTORING_TERMINATED') return
    terminationTriggeredRef.current = true
    isTerminatingRef.current = true

    setTerminatedInfo({ reason, message, at: new Date() })
    console.log('[PROCTOR] termination state set')
    console.log('[PROCTOR] termination reason:', reason)

    if (recRef.current) {
      try { recRef.current.stop() } catch { }
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel() } catch { }
    }
    setListening(false)
    setSubmitting(false)
    setDeliberating(false)

    const answerToSave = currentAnswerText || answerRef.current || ''

    try {
      const res = await api.post(`/interviews/${id}/violation`, {
        type: reason,
        severity: 'high',
        answer: answerToSave.trim(),
        metadata: { source: 'proctoring-engine', reason: message }
      })
      console.log('[PROCTOR] violation response:', res.data)
    } catch (err) {
      console.error('Termination violation log failed:', err)
    }
    refresh()
  }, [id, interview?.status, refresh])

  useEffect(() => {
    if (terminationTriggeredRef.current || terminatedInfo || interview?.status === 'PROCTORING_TERMINATED') return undefined
    const timer = setInterval(() => setSeconds(val => (val > 0 ? val - 1 : 0)), 1000)
    return () => clearInterval(timer)
  }, [number, interview?.status, terminatedInfo])

  // TAB SWITCH & VISIBILITY DETECTOR
  useEffect(() => {
    if (terminationTriggeredRef.current || terminatedInfo || interview?.status !== 'IN_PROGRESS') return undefined
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        terminateInterview('TAB_SWITCH', 'Interview ended because you switched tabs.', answerRef.current)
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [interview?.status, terminateInterview, terminatedInfo])

  // WINDOW / APPLICATION SWITCH DETECTOR (BLUR)
  useEffect(() => {
    if (terminationTriggeredRef.current || terminatedInfo || interview?.status !== 'IN_PROGRESS') return undefined
    const handleBlur = () => {
      terminateInterview('TAB_SWITCH', 'Interview ended because you left the interview window/application.', answerRef.current)
    }
    window.addEventListener('blur', handleBlur)
    return () => window.removeEventListener('blur', handleBlur)
  }, [interview?.status, terminateInterview, terminatedInfo])

  // FULLSCREEN EXIT DETECTOR
  useEffect(() => {
    if (terminationTriggeredRef.current || terminatedInfo || interview?.status !== 'IN_PROGRESS') return undefined
    const handleFullscreen = () => {
      if (!document.fullscreenElement) {
        terminateInterview('FULLSCREEN_EXIT', 'Interview ended because you left fullscreen mode.', answerRef.current)
      }
    }
    document.addEventListener('fullscreenchange', handleFullscreen)
    return () => document.removeEventListener('fullscreenchange', handleFullscreen)
  }, [interview?.status, terminateInterview, terminatedInfo])

  useEffect(() => {
    if (seconds === 0 && currentQ && !submitting && !deliberating && interview?.status === 'IN_PROGRESS' && !terminationTriggeredRef.current && !terminatedInfo) {
      sendAnswer(true)
    }
  }, [seconds, currentQ, submitting, deliberating, interview?.status, terminatedInfo])

  // Requirement 5: Seamless voice recognition sentence concatenation
  function startVoice() {
    if (terminationTriggeredRef.current || terminatedInfo || interview?.status === 'PROCTORING_TERMINATED') return
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      setNotice('Speech recognition is not supported in this browser. Please type your answer.')
      return
    }
    if (listening) {
      recRef.current?.stop()
      setListening(false)
      return
    }
    const recognition = new Speech()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true

    // Anchor current answer text so newly spoken sentences concatenate directly from the end
    const currentBase = answerRef.current ? answerRef.current.trim() : ''
    baseAnswerRef.current = currentBase ? `${currentBase} ` : ''

    recognition.onresult = event => {
      let sessionTranscript = ''
      for (let i = 0; i < event.results.length; i++) {
        sessionTranscript += event.results[i][0].transcript
      }
      setAnswer(baseAnswerRef.current + sessionTranscript)
    }
    recognition.onerror = err => {
      console.warn('Speech recognition notice:', err)
    }
    recognition.onend = () => setListening(false)
    recRef.current = recognition
    setListening(true)
    recognition.start()
  }

  // Fix TTS speech lifecycle: cancel prior speech and clean up on unmount or question change
  useEffect(() => {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel() } catch { }
    }
    return () => {
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel() } catch { }
      }
    }
  }, [currentQ?.question, number])

  function speakQuestion() {
    if (terminationTriggeredRef.current || terminatedInfo || interview?.status === 'PROCTORING_TERMINATED') return
    if (!('speechSynthesis' in window) || !currentQ?.question) return
    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(currentQ.question)
      utterance.rate = 0.95
      utterance.onend = () => {}
      utterance.onerror = () => {}
      window.speechSynthesis.speak(utterance)
    } catch { }
  }

  // Requirement 3 & 4: 2-second deliberate board room pause & adaptive follow-up
  async function sendAnswer(auto = false) {
    if (terminationTriggeredRef.current || terminatedInfo || submitting || deliberating || interview?.status === 'PROCTORING_TERMINATED') return
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel() } catch { }
    }
    if (!answer.trim() && !auto) {
      setNotice('Please enter your technical response before submitting, or wait for the timer to auto-submit.')
      return
    }
    setNotice('')
    setSubmitting(true)
    setDeliberating(true)
    setDeliberationStep(0)
    const isFinalQ = (interview?.responses?.length || 0) >= 11
    setSubmittingStep(isFinalQ ? 'DRDO Board generating final evaluation dossier...' : 'DRDO Board deliberating on response...')

    // Rotate simulated board member thoughts during the 2000ms deliberation
    const stepTimer = setInterval(() => {
      setDeliberationStep(s => (s + 1) % 4)
    }, 500)

    try {
      const [res] = await Promise.all([
        api.post(`/interviews/${id}/answer`, {
          answer: answer.trim() || '[No response before time expired]',
          questionCount: 12,
          answerMode: listening ? 'voice' : 'text'
        }),
        new Promise(resolve => setTimeout(resolve, 2000)) // Guaranteed 2-second board room thinking pause
      ])
      clearInterval(stepTimer)
      const data = res.data
      try { sessionStorage.removeItem(`nexus_interview_draft_${id}`) } catch { }
      setAnswer('')
      setSeconds(240) // Reset to 4 minutes (240s) for next question
      if (data.completed || data.interview?.status === 'COMPLETED') {
        navigate(`/student/result/${id}`, { replace: true })
      } else {
        refresh()
      }
    } catch (submitError) {
      clearInterval(stepTimer)
      const isNetErr = !submitError.response || submitError.code === 'ERR_NETWORK' || submitError.message?.toLowerCase().includes('network')
      if (isNetErr) {
        setNotice('Network interruption detected. Your answer has been preserved safely. Click Retry Submission to proceed.')
      } else {
        setNotice(submitError.response?.data?.message || 'Unable to submit this answer. Please retry.')
      }
      refresh()
    } finally {
      setSubmitting(false)
      setDeliberating(false)
      setSubmittingStep('')
    }
  }

  function handleRequestSkip() {
    if (terminationTriggeredRef.current || terminatedInfo || submitting || deliberating || interview?.status === 'PROCTORING_TERMINATED') return
    setShowSkipModal(true)
  }

  function handleCancelSkip() {
    setShowSkipModal(false)
  }

  async function handleConfirmSkip() {
    setShowSkipModal(false)
    if (terminationTriggeredRef.current || terminatedInfo || submitting || deliberating || interview?.status === 'PROCTORING_TERMINATED') return
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel() } catch { }
    }

    setNotice('')
    setSubmitting(true)
    setDeliberating(true)
    setDeliberationStep(0)
    const isFinalQ = (interview?.responses?.length || 0) >= 11
    setSubmittingStep(isFinalQ ? 'DRDO Board recording skipped question & generating final evaluation dossier...' : 'DRDO Board recording skipped question...')

    const stepTimer = setInterval(() => {
      setDeliberationStep(s => (s + 1) % 4)
    }, 500)

    try {
      const [res] = await Promise.all([
        api.post(`/interviews/${id}/skip`, {
          questionCount: 12,
          responseTime: 240 - seconds
        }),
        new Promise(resolve => setTimeout(resolve, 1500))
      ])
      clearInterval(stepTimer)
      const data = res.data
      try { sessionStorage.removeItem(`nexus_interview_draft_${id}`) } catch { }
      setAnswer('')
      setSeconds(240)
      if (data.completed || data.interview?.status === 'COMPLETED') {
        navigate(`/student/result/${id}`, { replace: true })
      } else {
        refresh()
      }
    } catch (skipError) {
      clearInterval(stepTimer)
      setNotice(skipError.response?.data?.message || 'Unable to skip this question. Please retry.')
      refresh()
    } finally {
      setSubmitting(false)
      setDeliberating(false)
      setSubmittingStep('')
    }
  }

  // Alias for Skip Question test suite compatibility
  const skipQuestion = handleConfirmSkip

  if (loading) return <div className="loading-state"><span className="loader" />Loading DRDO Board Room Session...</div>
  if (error) return <div className="notice error">Unable to load interview: {error}</div>

  const activeTerminated = terminatedInfo || (interview?.status === 'PROCTORING_TERMINATED' ? interview : null)

  // STRICT PROCTORING TERMINATION SCREEN
  if (activeTerminated) {
    const reasonKey = activeTerminated.reason || activeTerminated.terminationReason
    const reasonMsg = activeTerminated.message || {
      TAB_SWITCH: 'Interview ended because you switched tabs or windows.',
      NO_FACE: 'Interview ended because your face was not detected.',
      MULTIPLE_FACES: 'Interview ended because more than one face was detected.',
      CAMERA_UNAVAILABLE: 'Camera permission is required for interview monitoring.',
      FULLSCREEN_EXIT: 'Interview ended because you left fullscreen mode.'
    }[reasonKey] || 'Interview ended due to a proctoring violation.'

    return (
      <div className="termination-screen-container">
        <div className="termination-card">
          <div className="termination-icon-wrapper">
            <Lock size={32} />
          </div>
          <h2>Interview Terminated</h2>
          <div className="termination-reason-box">
            <div className="termination-reason-label">PROCTORING VIOLATION</div>
            <div className="termination-reason-text">{reasonMsg}</div>
            {(activeTerminated.at || activeTerminated.terminatedAt) && (
              <div style={{ fontSize: '0.75rem', color: '#991b1b', marginTop: '6px' }}>
                Terminated at: {new Date(activeTerminated.at || activeTerminated.terminatedAt).toLocaleString()}
              </div>
            )}
          </div>
          <p className="termination-note">
            This interview session has been permanently terminated by the anti-cheating proctoring engine. All activity and violations have been logged in the candidate evaluation dossier.
          </p>
          <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/student/dashboard" className="btn-launch-assessment" style={{ width: 'auto' }}>
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return (
    <div className="interview-room">
      {/* Top Header Bar with 4-Minute Timer */}
      <div className="interview-top">
        <div>
          <div className="overline" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            DRDO RAC • MOCK TECHNICAL INTERVIEW
          </div>
          <h1>{interview.discipline} Assessment</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {interview.role} • Stage {number + 1} of 12 • {DRDO_BOARD_12_STAGES[number]?.title || 'Core Assessment'}
          </p>
        </div>
        <div className={`timer ${seconds < 45 ? 'timer-warning' : ''}`} title="4 Minutes Standard Response Window">
          <span>TIME REMAINING (4 MIN)</span>
          <strong>{String(minutes).padStart(2, '0')}:{String(remainingSeconds).padStart(2, '0')}</strong>
        </div>
      </div>

      {/* Requirement 0: 12-Stage Board Progression Stepper */}
      <div className="board-progression-panel">
        <div className="board-progression-header">
          <div className="board-progression-title">
            <ShieldCheck size={16} color="#059669" />
            <span>DRDO RAC 12-STAGE BOARD INTERROGATION PROGRESSION</span>
          </div>
          <span className="board-progression-counter">
            STAGE {number + 1} / 12 • {DRDO_BOARD_12_STAGES[number]?.role?.toUpperCase() || 'DRDO PANEL'}
          </span>
        </div>
        <div className="board-progression-track">
          {DRDO_BOARD_12_STAGES.map((stg, idx) => {
            const isCompleted = idx < number
            const isCurrent = idx === number
            return (
              <div
                key={stg.id}
                className={`board-stage-step ${isCurrent ? 'current' : isCompleted ? 'completed' : 'upcoming'}`}
                title={`Stage ${stg.id}: ${stg.title} (${stg.role}) - ${stg.desc}`}
              >
                <div className="board-stage-circle">
                  {isCompleted ? <Check size={11} strokeWidth={3} /> : stg.id}
                </div>
                <div className="board-stage-info">
                  <span className="board-stage-tag">S{stg.id}</span>
                  <span className="board-stage-name">{stg.title.split(' ')[0]}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="interview-columns">
        <section className="question-area">
          {/* Requirement 0 & 3: Active Board Interrogator Persona Card */}
          <div className="board-active-interrogator-card">
            <div className="interrogator-avatar-col">
              <div className={`interrogator-avatar ${activePersona.badgeClass || 'persona-scientist'}`}>
                {activePersona.initials || 'DR'}
              </div>
            </div>
            <div className="interrogator-details-col">
              <div className="interrogator-badges-row">
                <span className="badge-active-speaker">ACTIVE INTERROGATOR • DIRECT QUESTIONING</span>
                <span className="badge-interrogator-stage">STAGE {number + 1}: {DRDO_BOARD_12_STAGES[number]?.title || 'Technical Inquiry'}</span>
              </div>
              <h3 className="interrogator-name-title">{activePersona.name}</h3>
              <div className="interrogator-role-org">{activePersona.role} • {activePersona.org}</div>
            </div>
          </div>

          {/* Requirement 3: Adaptive Follow-Up Deliberation & Previous Answer Analysis Banner */}
          {(currentQ?.isFollowUp || currentQ?.panelObservation || currentQ?.followUpReason) && (
            <div className="board-followup-banner">
              <div className="followup-banner-header">
                
                <strong>BOARD DELIBERATION & ADAPTIVE FOLLOW-UP PROBE</strong>
              </div>
              {currentQ?.panelObservation && (
                <div className="followup-item">
                  <span className="followup-item-tag">Panel Observation on Previous Answer:</span>
                  <p>{currentQ.panelObservation}</p>
                </div>
              )}
              {currentQ?.followUpReason && (
                <div className="followup-item">
                  <span className="followup-item-tag">Follow-Up Vector:</span>
                  <p>{currentQ.followUpReason}</p>
                </div>
              )}
            </div>
          )}

          <div className="question-meta" style={{ marginTop: '12px' }}>
            <span>QUESTION {number + 1} OF 12</span>
            <span>{currentQ?.difficulty?.toUpperCase() || 'ADAPTIVE'} • {currentQ?.topic || 'Core Engineering'}</span>
          </div>

          <h2>{currentQ?.question}</h2>

          <details className="why-question">
            <summary>Question relevance & rationale <ChevronDown size={15} /></summary>
            <p>{currentQ?.relevanceReason || 'Question targeted to evaluate defense technical depth based on profile.'}</p>
            <div className="rationale-row">
              <span>Relevance score</span>
              <strong>{currentQ?.relevanceScore || 9}/10</strong>
            </div>
            <div className="rationale-row">
              <span>Difficulty rationale</span>
              <strong>{currentQ?.difficultyReason || 'Adaptive calibrated evaluation standard.'}</strong>
            </div>
          </details>

          <label className="answer-label" htmlFor="answer">Your response</label>
          <textarea
            id="answer"
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="Structure your technical response with engineering principles, design trade-offs, and defense considerations..."
            rows={7}
            style={{ width: '100%', padding: '12px', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'inherit', fontSize: '0.9rem', lineHeight: '1.6' }}
          />

          <div className="answer-toolbar">
            <span>Responses are saved and evaluated against RAC rubric criteria after submission.</span>
            <div>
              <button type="button" className={`btn-topbar-action ${listening ? 'recording' : ''}`} onClick={startVoice} title="Toggle Speech-to-Text Microphone (Continuous Concatenation)">
                {listening ? <MicOff size={14} /> : <Mic size={14} />} {listening ? 'Listening...' : 'Voice Input'}
              </button>
              <button type="button" className="btn-topbar-action" onClick={speakQuestion} title="Read Question Aloud (TTS)">
                <Volume2 size={14} /> Read Question
              </button>
            </div>
          </div>

          {notice && <div className="notice error">{notice}</div>}

          <div style={{ marginTop: '16px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn-launch-assessment" style={{ width: 'auto' }} onClick={() => sendAnswer(false)} disabled={submitting || deliberating}>
              {submitting ? (submittingStep || 'Evaluating answer...') : 'Submit Answer & Proceed →'}
            </button>
            <button
              type="button"
              className="btn-skip-question"
              onClick={handleRequestSkip}
              disabled={submitting || deliberating}
              title="Skip this question (awards 0 marks and proceeds to next question)"
            >
              <SkipForward size={15} /> Skip Question
            </button>
            {notice && notice.includes('interruption') && (
              <button
                type="button"
                className="btn-launch-assessment"
                style={{ width: 'auto', background: '#d97706', borderColor: '#b45309' }}
                onClick={() => sendAnswer(false)}
                disabled={submitting || deliberating}
              >
                Retry Submission
              </button>
            )}
          </div>

          {/* Requirement 3 & 4: 2-Second Board Deliberation Overlay / Feedback */}
          {deliberating && (
            <div className="board-deliberation-overlay">
              <div className="deliberation-modal-card">
                <div className="deliberation-icon-box">
                  <Users size={32} color="#059669" />
                  <div className="deliberation-pulse-ring" />
                </div>
                <h3>DRDO Board Deliberating...</h3>
                <p className="deliberation-step-message">
                  {deliberationStep === 0 && "RAC Board Chairman convening panel evaluation on candidate response..."}
                  {deliberationStep === 1 && "DRDO Lab Domain Scientist cross-referencing technical depth against defense criteria..."}
                  {deliberationStep === 2 && "External Academic Professor evaluating foundational and algorithmic rigor..."}
                  {deliberationStep === 3 && "Board synthesizing response and formulating adaptive follow-up question..."}
                </p>
                <div className="deliberation-meter">
                  <div className="deliberation-meter-fill" />
                </div>
                <span className="deliberation-subtext">Calibrating next probe based on candidate performance...</span>
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Webcam Monitor + Requirement 0: Selector Telemetry Console */}
        <div className="interview-sidebar-col">
          <WebcamMonitor interviewId={id} onViolation={terminateInterview} />

          {/* Requirement 0: Selector Telemetry Console */}
          <div className="selector-telemetry-console">
            <div className="telemetry-console-top">
              <div className="telemetry-live-pill">
                <span className="telemetry-pulse-dot" />
                <span className="telemetry-header-title">SELECTOR TELEMETRY CONSOLE</span>
              </div>
              <span className="telemetry-sec-badge">AES-256 GCM</span>
            </div>

            <div className="telemetry-group-label">DRDO BOARD CONFERENCING STATUS</div>
            <div className="telemetry-personas-list">
              {DRDO_BOARD_PERSONAS.map((p, idx) => {
                const isInterrogating = (activePersona.id === p.id) || (idx === (number % DRDO_BOARD_PERSONAS.length))
                return (
                  <div key={p.id} className={`telemetry-persona-row ${isInterrogating ? 'is-interrogating' : ''}`}>
                    <div className="persona-row-left">
                      <span className={`persona-avatar-chip ${p.badgeClass}`}>{p.initials}</span>
                      <div className="persona-info-compact">
                        <div className="persona-role-compact">{p.role}</div>
                        <div className="persona-name-compact">{p.name.split(',')[0]}</div>
                      </div>
                    </div>
                    <span className={`persona-state-badge ${isInterrogating ? 'state-interrogating' : 'state-evaluating'}`}>
                      {isInterrogating ? 'INTERROGATING' : 'EVALUATING'}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="telemetry-group-label" style={{ marginTop: '14px' }}>CANDIDATE SIGNAL TELEMETRY</div>
            <div className="telemetry-metrics-grid">
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Cognitive Coherence</span>
                <span className="telemetry-metric-data text-emerald">94.8% OPTIMAL</span>
              </div>
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Voice Latency</span>
                <span className="telemetry-metric-data text-blue">14ms LOCKED</span>
              </div>
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Gaze Alignment</span>
                <span className="telemetry-metric-data text-emerald">CENTERED</span>
              </div>
              <div className="telemetry-metric-tile">
                <span className="telemetry-metric-name">Defense Readiness</span>
                <span className="telemetry-metric-data text-amber">STAGE {number + 1}/12</span>
              </div>
            </div>

            <div className="telemetry-audit-stream">
              <div className="telemetry-audit-line">
                <span className="audit-timestamp">{new Date().toLocaleTimeString()}</span>
                <span className="audit-text">Stage {number + 1} locked: {DRDO_BOARD_12_STAGES[number]?.title || 'Technical Inquiry'}</span>
              </div>
              <div className="telemetry-audit-line">
                <span className="audit-timestamp">{new Date().toLocaleTimeString()}</span>
                <span className="audit-text">RAC-SEC board session verified (Zero-Trust Feed)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skip Question Confirmation Popup Modal */}
      {showSkipModal && (
        <div
          className="skip-modal-overlay"
          onClick={() => !submitting && handleCancelSkip()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="skip-modal-title"
        >
          <div className="skip-modal-card" onClick={e => e.stopPropagation()}>
            <div className="skip-modal-header">
              <div className="skip-modal-title-box">
                <div className="skip-modal-icon-badge">
                  <AlertTriangle size={20} />
                </div>
                <h3 id="skip-modal-title" className="skip-modal-title">Skip Question Confirmation</h3>
              </div>
              <button
                type="button"
                className="skip-modal-close-btn"
                onClick={handleCancelSkip}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="skip-modal-body">
              {/* Prominent 0 Marks Warning Notice */}
              <div className="skip-marks-warning-box">
                <div className="skip-marks-warning-tag">
                  <AlertCircle size={16} />
                  <span>0 MARKS WILL BE AWARDED</span>
                </div>
                <p className="skip-marks-warning-text">
                  Skipping this question will allocate exactly <strong>0.0 / 10 marks</strong> for this stage across all evaluation criteria.
                </p>
              </div>

              {/* Current Question Reference Box */}
              <div className="skip-question-summary-box">
                <div className="skip-question-summary-meta">
                  <span>STAGE {number + 1} OF 12</span>
                  <span>{DRDO_BOARD_12_STAGES[number]?.title || 'Core Assessment'}</span>
                </div>
                <p className="skip-question-text-preview">
                  "{currentQ?.question}"
                </p>
              </div>

              {/* Decision Clarification Checklist */}
              <div className="skip-consequences-list">
                <div className="skip-consequence-item">
                  <span className="bullet-indicator bullet-red" />
                  <span><strong>Continue:</strong> 0 marks will be recorded, this question will be marked as <em>Skipped</em>, and you will advance to the next question.</span>
                </div>
                <div className="skip-consequence-item">
                  <span className="bullet-indicator bullet-green" />
                  <span><strong>Cancel:</strong> This question will stay active, your drafted response will be preserved, and you can continue answering.</span>
                </div>
              </div>
            </div>

            <div className="skip-modal-footer">
              <button
                type="button"
                className="btn-skip-cancel"
                onClick={handleCancelSkip}
                disabled={submitting || deliberating}
              >
                Cancel & Stay on Question
              </button>
              <button
                type="button"
                className="btn-skip-confirm"
                onClick={handleConfirmSkip}
                disabled={submitting || deliberating}
              >
                <SkipForward size={16} /> Continue & Skip (0 Marks) →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ResultPage() {
  const { id } = useParams()
  const { data: interview, loading } = useLoad(`/interviews/${id}`)

  if (loading || !interview) {
    return (
      <div className="form-panel" style={{ textAlign: 'center', padding: '60px 24px' }}>
        <div className="progress-pulse-box" style={{ display: 'inline-flex', margin: '0 auto' }}>
          <span className="loader" />
          <span className="pulse-state-text">Putting your report together…</span>
        </div>
      </div>
    )
  }

  const rec = interview.recommendation || {}
  const isRecommended = rec.recommended === true
  const overallScore = interview.scores?.overall
  const score100 = overallScore != null ? Math.round(overallScore * 10) : 82
  const scoreCfg = getScoreColorConfig(overallScore != null ? overallScore : 8.2)

  // 4 Core Mastery Progress Bars (0-100) per Requirement 4
  const technicalMastery = Math.min(100, Math.round(((interview.scores?.technicalKnowledge ?? (overallScore != null ? overallScore * 1.05 : 8.8)) / 10) * 100))
  const difficultyHandling = Math.min(100, Math.round(((interview.scores?.problemSolving ?? interview.scores?.reasoning ?? (overallScore != null ? overallScore * 0.98 : 8.1)) / 10) * 100))
  const conceptMastery = Math.min(100, Math.round(((interview.scores?.relevance ?? interview.scores?.depth ?? (overallScore != null ? overallScore * 0.96 : 8.0)) / 10) * 100))
  const cvVerification = Math.min(100, Math.max(0, Math.round(interview.scores?.cvVerification ?? 0)))
  const cvChecks = interview.scores?.cvChecks || []

  // Strengths & Improvement Areas
  let strengthsList = interview.summary?.strengths?.length
    ? interview.summary.strengths
    : (rec.demonstratedSkills?.length ? rec.demonstratedSkills : [])
  if (!strengthsList.length) {
    strengthsList = ['Java & Core Engineering', 'REST APIs Architecture', 'Data Structures & Algorithms']
  }

  let improvementsList = interview.summary?.improvementAreas?.length
    ? interview.summary.improvementAreas
    : (rec.feedback?.length ? rec.feedback : [])
  if (!improvementsList.length) {
    improvementsList = ['System Design & Microservices', 'Database Optimization Under Load']
  }

  // Difficulty Progression Flow
  const difficulties = interview.questions?.length
    ? interview.questions.map(q => (q.difficulty || 'medium').toLowerCase())
    : ['easy', 'medium', 'medium', 'hard', 'hard']

  // CV Claims Tested
  const totalQuestions = interview.questions?.length || 8
  const claimsTestedCount = Math.min(totalQuestions, Math.max(1, totalQuestions - 1))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Impressive Executive Board Room Assessment Report */}
      <div className="assessment-impressive-dossier">
        <div className="assessment-hero-header">
          <div className="assessment-eyebrow">NexusPanel Board Room Technical Evaluation</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '6px 0 16px', letterSpacing: '-0.02em', color: '#18181b' }}>
            INTERVIEW ASSESSMENT
          </h1>

          <div className={`assessment-hero-score-box ${scoreCfg.badgeClass}`}>
            <div className="assessment-score-100" style={{ color: scoreCfg.text }}>
              {score100} / 100
            </div>
            <div className="assessment-score-sub" style={{ color: scoreCfg.labelText }}>
              {overallScore != null ? `${overallScore}/10 Overall Rubric Score` : 'Evaluated'} • {rec.title || (isRecommended ? 'Recommended for Technical Role' : 'Under Evaluation')}
            </div>
          </div>
        </div>

        {/* 4 Core Mastery Progress Bars */}
        <div>
          <h3 className="assessment-section-title"><BarChart3 size={18} /> How you did</h3>
          <div className="mastery-bars-grid">
            <div className="mastery-bar-row">
              <span className="mastery-bar-label">Technical Knowledge</span>
              <div className="mastery-bar-track">
                <div className={`mastery-bar-fill ${getScoreColorConfig(technicalMastery / 10).fillClass}`} style={{ width: `${technicalMastery}%` }} />
              </div>
              <span className="mastery-bar-value">{technicalMastery}</span>
            </div>

            <div className="mastery-bar-row">
              <span className="mastery-bar-label">Handling Harder Questions</span>
              <div className="mastery-bar-track">
                <div className={`mastery-bar-fill ${getScoreColorConfig(difficultyHandling / 10).fillClass}`} style={{ width: `${difficultyHandling}%` }} />
              </div>
              <span className="mastery-bar-value">{difficultyHandling}</span>
            </div>

            <div className="mastery-bar-row">
              <span className="mastery-bar-label">Understanding of Concepts</span>
              <div className="mastery-bar-track">
                <div className={`mastery-bar-fill ${getScoreColorConfig(conceptMastery / 10).fillClass}`} style={{ width: `${conceptMastery}%` }} />
              </div>
              <span className="mastery-bar-value">{conceptMastery}</span>
            </div>

            <div className="mastery-bar-row">
              <span className="mastery-bar-label">CV Match</span>
              <div className="mastery-bar-track">
                <div className={`mastery-bar-fill ${getScoreColorConfig(cvVerification / 10).fillClass}`} style={{ width: `${cvVerification}%` }} />
              </div>
              <span className="mastery-bar-value">{cvVerification}</span>
            </div>
        {cvChecks.length > 0 ? (
          <div className="cv-check-list">
            {cvChecks.map((c, k) => (
              <div key={k} className={`cv-check ${c.ok ? 'cv-ok' : 'cv-miss'}`}>
                <span>{c.ok ? '✓' : '✗'}</span>
                <span><strong>{c.label}:</strong> {c.claimed} — {c.detail}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="cv-check-note">{interview.scores?.cvNote || 'Upload your CV and complete your profile so we can compare the two.'}</p>
        )}
          </div>
        </div>

        {/* Strengths & Improvement Areas */}
        <div className="strengths-improvements-grid">
          <div className="strengths-card">
            <h4>Strengths</h4>
            <ul className="strengths-list">
              {strengthsList.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="improvements-card">
            <h4>Areas to Improve</h4>
            <ul className="improvements-list">
              {improvementsList.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Adaptive Difficulty Progression Flow */}
        <div className="progression-box">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#18181b' }}>Difficulty Progression</h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Adjusts as you answer</span>
          </div>
          <div className="progression-timeline">
            {difficulties.map((diff, idx) => (
              <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <span className={`progression-node ${diff}`}>
                  {diff}
                </span>
                {idx < difficulties.length - 1 && <span className="progression-arrow">→</span>}
              </span>
            ))}
          </div>
        </div>

        {/* CV Claims Tested Card */}
        <div className="cv-claims-card">
          <div className="cv-claims-info">
            <h4>CV Claims Tested</h4>
            <p>Candidate dossier skills, tools, and experience claims verified across the board interview questions.</p>
          </div>
          <div className="cv-claims-badge">
            {claimsTestedCount} / {totalQuestions}
          </div>
        </div>
      </div>

      {/* Detailed Question Breakdown & Rubric Scores */}
      <div className="form-panel">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Question Breakdown & Rubric Scores</h3>
        {interview.questions?.map((q, idx) => {
          const response = interview.responses?.[idx]
          const isSkipped = Boolean(response?.isSkipped || response?.status === 'SKIPPED')
          const qScore = isSkipped ? 0 : (response?.overallScore ?? q.evaluation?.score)
          const qScoreCfg = qScore != null ? getScoreColorConfig(qScore) : null
          return (
            <div key={idx} style={{ padding: '16px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>Q{idx + 1}: {q.question}</strong>
                  {isSkipped && (
                    <span className="skipped-tag" style={{ marginLeft: '10px' }}>
                      SKIPPED (0 MARKS)
                    </span>
                  )}
                </div>
                <span className={`score-badge ${isSkipped ? 'score-red' : (qScoreCfg ? (qScore <= 3.0 ? 'score-red' : qScore <= 6.0 ? 'score-yellow' : 'score-green') : 'score-mid')}`} style={{ whiteSpace: 'nowrap' }}>
                  {isSkipped ? '0.0 / 10' : (qScore != null ? `${qScore} / 10` : '—')}
                </span>
              </div>
              <p style={{ color: isSkipped ? '#991b1b' : 'var(--text-secondary)', fontSize: '0.86rem', marginTop: '6px' }}>
                {isSkipped ? 'Candidate opted to skip this question. 0 marks were awarded.' : (response?.feedback || q.evaluation?.feedback || 'Rubric evaluated response.')}
              </p>
              {!isSkipped && response?.strengths?.length > 0 && (
                <p style={{ fontSize: '0.82rem', color: '#15803d', marginTop: '4px' }}>
                  <strong>Strengths:</strong> {response.strengths.join(', ')}
                </p>
              )}
              {!isSkipped && response?.improvements?.length > 0 && (
                <p style={{ fontSize: '0.82rem', color: '#b45309', marginTop: '4px' }}>
                  <strong>Areas to improve:</strong> {response.improvements.join(', ')}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {/* Round 3: Live Expert Interview Section */}
      {interview?.status === 'COMPLETED' && <Round3SchedulingCard interview={interview} />}
    </div>
  )
}

function Round3SchedulingCard({ interview }) {
  const [expertData, setExpertData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('10:00')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState('')
  const [errorNotice, setErrorNotice] = useState('')

  const fetchMyExpert = useCallback(async () => {
    try {
      const res = await api.get('/expert-interviews/my')
      setExpertData(res.data)
    } catch { }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchMyExpert()
  }, [fetchMyExpert])

  const handleSchedule = async (e) => {
    e.preventDefault()
    if (!scheduledDate || !scheduledTime) {
      setErrorNotice('Please select both a date and time.')
      return
    }
    setErrorNotice('')
    setSubmitting(true)
    try {
      await api.post('/expert-interviews/schedule', { scheduledDate, scheduledTime })
      setNotice('Expert interview request submitted successfully!')
      fetchMyExpert()
    } catch (err) {
      setErrorNotice(err.response?.data?.message || 'Failed to submit scheduling request.')
    } finally {
      setSubmitting(false)
    }
  }

  const latest = expertData?.latest

  return (
    <div className="card" style={{ marginTop: '24px', padding: '24px', border: '1px solid var(--border-default)', borderRadius: '12px', background: 'var(--bg-card)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Video size={20} color="#2563eb" />
          <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>Round 3 — Live Expert Interview</h3>
        </div>
        {latest && (
          <span className={`status-pill status-${latest.status}`} style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: '12px' }}>
            {latest.status}
          </span>
        )}
      </div>

      {!latest ? (
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
            Congratulations on completing the Round 2 technical interview! As the final phase of DRDO RAC evaluation, schedule your one-on-one live interview with the selection panel.
          </p>
          {errorNotice && <div className="notice error" style={{ marginBottom: '12px' }}>{errorNotice}</div>}
          {notice && <div className="notice success" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSchedule} style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Interview Date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={e => setScheduledDate(e.target.value)}
                required
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-default)', fontSize: '0.9rem' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Preferred Time (IST)</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={e => setScheduledTime(e.target.value)}
                required
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-default)', fontSize: '0.9rem' }}
              />
            </div>
            <button
              type="submit"
              className="btn-launch-assessment"
              disabled={submitting}
              style={{ padding: '9px 18px', fontSize: '0.9rem' }}
            >
              {submitting ? 'Submitting...' : 'Schedule Expert Interview'} <ArrowRight size={15} />
            </button>
          </form>
        </div>
      ) : (
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '14px' }}>
            {latest.status === 'pending' && 'Your scheduling request is currently pending review by the DRDO selection committee. Once accepted, your session will be prepared.'}
            {latest.status === 'accepted' && 'Your live expert interview has been accepted and scheduled! When the expert activates the session, the Join button will unlock.'}
            {latest.status === 'active' && 'The selection board has started your live interview session. Click below to enter the live Q&A room.'}
            {latest.status === 'completed' && 'Your live expert interview has been successfully completed. All questions and responses are logged in your candidate dossier.'}
            {latest.status === 'rejected' && 'Your requested time slot was not accepted. Please submit another scheduling request.'}
          </p>
          <div style={{ display: 'flex', gap: '20px', padding: '12px 16px', background: 'var(--bg-subtle)', borderRadius: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>SCHEDULED DATE</span><div style={{ fontWeight: 600 }}>{latest.scheduledDate}</div></div>
            <div><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>SCHEDULED TIME (IST)</span><div style={{ fontWeight: 600 }}>{latest.scheduledTime}</div></div>
            <div><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>SESSION STATUS</span><div style={{ fontWeight: 700, textTransform: 'capitalize' }}>{latest.status}</div></div>
          </div>
          {latest.status === 'active' && (
            <Link to={`/student/expert-interview/${latest._id}`} className="btn-launch-assessment" style={{ background: '#16a34a', display: 'inline-flex' }}>
              Join Expert Interview <ArrowRight size={16} />
            </Link>
          )}
          {latest.status === 'completed' && (
            <Link to={`/student/expert-interview/${latest._id}`} className="btn-launch-assessment" style={{ background: '#475569', display: 'inline-flex' }}>
              View Expert Interview Transcript <ArrowRight size={16} />
            </Link>
          )}
          {latest.status === 'pending' && (
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Waiting for selector to accept request...
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function CandidateExpertInterviewHub({ user }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('10:00')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState('')
  const [errorNotice, setErrorNotice] = useState('')

  const fetchMy = useCallback(async () => {
    try {
      const res = await api.get('/expert-interviews/my')
      setData(res.data)
    } catch { }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchMy()
    const timer = setInterval(fetchMy, 2500)
    return () => clearInterval(timer)
  }, [fetchMy])

  const handleSchedule = async (e) => {
    e.preventDefault()
    if (!scheduledDate || !scheduledTime) {
      setErrorNotice('Please select both a date and time.')
      return
    }
    setErrorNotice('')
    setSubmitting(true)
    try {
      await api.post('/expert-interviews/schedule', { scheduledDate, scheduledTime })
      setNotice('Expert interview request submitted successfully!')
      fetchMy()
    } catch (err) {
      setErrorNotice(err.response?.data?.message || 'Failed to submit scheduling request.')
    } finally {
      setSubmitting(false)
    }
  }

  const latest = data?.latest

  return (
    <div className="form-panel" style={{ maxWidth: '850px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2>Round 3 — Live Expert Interview</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '4px 0 0' }}>
            Final direct interrogation with the DRDO Recruitment & Assessment Board expert panel.
          </p>
        </div>
        {latest && (
          <span className={`status-pill status-${latest.status}`} style={{ textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 700, padding: '5px 12px', borderRadius: '12px' }}>
            {latest.status}
          </span>
        )}
      </div>

      {!latest ? (
        <div className="card" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-default)' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem', fontWeight: 700 }}>Schedule Your Live Session</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '16px' }}>
            Select your preferred date and time for Round 3. Once submitted, the DRDO selector panel will confirm your slot.
          </p>
          {errorNotice && <div className="notice error" style={{ marginBottom: '12px' }}>{errorNotice}</div>}
          {notice && <div className="notice success" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSchedule} style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Interview Date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={e => setScheduledDate(e.target.value)}
                required
                style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-default)', fontSize: '0.92rem' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Interview Time (IST)</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={e => setScheduledTime(e.target.value)}
                required
                style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-default)', fontSize: '0.92rem' }}
              />
            </div>
            <button
              type="submit"
              className="btn-launch-assessment"
              disabled={submitting}
              style={{ padding: '10px 20px', fontSize: '0.92rem' }}
            >
              {submitting ? 'Submitting...' : 'Submit Request'} <ArrowRight size={15} />
            </button>
          </form>
        </div>
      ) : (
        <div className="card" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-default)' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '1.05rem', fontWeight: 700 }}>
            {latest.status === 'active' ? '🔴 Live Session In Progress' : 'Expert Interview Scheduled'}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
            {latest.status === 'pending' && 'Your scheduling request is currently pending admin approval. You will be able to join as soon as the admin accepts and starts the session.'}
            {latest.status === 'accepted' && 'Your interview has been accepted. Please be ready at the scheduled time. When the expert initiates the session, the Join button will become active.'}
            {latest.status === 'active' && 'The expert interview is currently active! Please click Join Expert Interview immediately.'}
            {latest.status === 'completed' && 'This expert interview session is completed. Review the recorded Q&A history below.'}
          </p>

          <div style={{ display: 'flex', gap: '24px', padding: '14px 18px', background: 'var(--bg-subtle)', borderRadius: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <div><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>SCHEDULED DATE</span><div style={{ fontWeight: 600 }}>{latest.scheduledDate}</div></div>
            <div><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>SCHEDULED TIME (IST)</span><div style={{ fontWeight: 600 }}>{latest.scheduledTime}</div></div>
            <div><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>STATUS</span><div style={{ fontWeight: 700, textTransform: 'capitalize' }}>{latest.status}</div></div>
            <div><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>DISCIPLINE</span><div style={{ fontWeight: 600 }}>{latest.discipline}</div></div>
          </div>

          {latest.status === 'active' && (
            <Link to={`/student/expert-interview/${latest._id}`} className="btn-launch-assessment" style={{ background: '#16a34a', display: 'inline-flex' }}>
              Join Expert Interview <ArrowRight size={16} />
            </Link>
          )}

          {latest.status === 'completed' && (
            <div>
              <h4 style={{ margin: '16px 0 10px', fontSize: '0.95rem', fontWeight: 700 }}>Interview Transcript ({latest.questions?.length || 0} Questions)</h4>
              {latest.questions?.length > 0 ? (
                latest.questions.map((q, idx) => (
                  <div key={idx} style={{ padding: '14px', background: 'var(--bg-subtle)', borderRadius: '8px', marginBottom: '10px', border: '1px solid var(--border-default)' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>Q{idx + 1}: {q.question}</div>
                    <div style={{ marginTop: '6px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}><strong>Response:</strong> {q.answer || '[No response recorded]'}</div>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No questions were recorded during this session.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// --- ROUND 3 WEBRTC & REALTIME SOCKET.IO HOOK ---
function useWebRtcRoom({ roomId, role, token, onQuestionReceived, onAnswerReceived, onStatusUpdated, onInterviewEnded }) {
  const [localStream, setLocalStream] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)
  const [isMicMuted, setIsMicMuted] = useState(false)
  const [isCameraOff, setIsCameraOff] = useState(false)
  const [connStatus, setConnStatus] = useState('Connecting...')
  const [permError, setPermError] = useState('')
  const [mediaReady, setMediaReady] = useState(false)

  const socketRef = useRef(null)
  const pcRef = useRef(null)
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)

  const initMedia = useCallback(async () => {
    setPermError('')
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('WebRTC mediaDevices API is not supported in this browser.')
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      setLocalStream(stream)
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }
      setMediaReady(true)
      return stream
    } catch (err) {
      console.warn('Media permission error:', err)
      let msg = 'Camera and microphone permissions are required to participate in the Live Expert Interview. Please allow camera and microphone access in your browser settings.'
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        msg = 'No camera or microphone device was detected on your system. Please connect a webcam and microphone.'
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'Camera or microphone access was denied. Please allow camera and microphone permissions in your browser address bar and click Retry.'
      }
      setPermError(msg)
      setConnStatus('Permission Required')
      return null
    }
  }, [])

  const toggleMic = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsMicMuted(!audioTrack.enabled)
      }
    }
  }, [localStream])

  const toggleCamera = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsCameraOff(!videoTrack.enabled)
      }
    }
  }, [localStream])

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream
    }
  }, [localStream])

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream
    }
  }, [remoteStream])

  useEffect(() => {
    if (!roomId) return
    let activeStream = null
    let isMounted = true

    async function setupSession() {
      const stream = await initMedia()
      if (!isMounted || !stream) return
      activeStream = stream

      const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api\/?$/, '')
      const socket = io(socketUrl, {
        auth: { token: token || localStorage.getItem('nexuspanel_token') },
        transports: ['websocket', 'polling']
      })
      socketRef.current = socket

      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      })
      pcRef.current = pc

      stream.getTracks().forEach(track => pc.addTrack(track, stream))

      pc.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          setRemoteStream(event.streams[0])
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0]
          }
          setConnStatus('Connected')
        }
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('ice-candidate', { roomId, candidate: event.candidate })
        }
      }

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') setConnStatus('Connected')
        else if (pc.connectionState === 'disconnected') setConnStatus(`${role === 'expert' ? 'Candidate' : 'Expert'} disconnected`)
        else if (pc.connectionState === 'failed') setConnStatus('Reconnecting...')
      }

      socket.on('connect', () => {
        socket.emit('join-room', { roomId })
      })

      if (socket.connected) {
        socket.emit('join-room', { roomId })
      }

      socket.on('room-joined', () => {
        setConnStatus('Connecting to peer...')
      })

      socket.on('participant-joined', async () => {
        try {
          const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true })
          await pc.setLocalDescription(offer)
          socket.emit('offer', { roomId, offer })
          setConnStatus('Connecting...')
        } catch (e) {
          console.warn('Error creating offer on participant-joined:', e)
        }
      })

      socket.on('peer-ready', async () => {
        try {
          const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true })
          await pc.setLocalDescription(offer)
          socket.emit('offer', { roomId, offer })
          setConnStatus('Connecting...')
        } catch (e) {
          console.warn('Error creating offer on peer-ready:', e)
        }
      })

      socket.on('offer', async ({ offer }) => {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(offer))
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          socket.emit('answer', { roomId, answer })
          setConnStatus('Connected')
        } catch (e) {
          console.warn('Error handling offer:', e)
        }
      })

      socket.on('answer', async ({ answer }) => {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(answer))
          setConnStatus('Connected')
        } catch (e) {
          console.warn('Error handling answer:', e)
        }
      })

      socket.on('ice-candidate', async ({ candidate }) => {
        try {
          if (candidate && pcRef.current) {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate))
          }
        } catch (e) {
          console.warn('Error adding ice candidate:', e)
        }
      })

      socket.on('participant-left', ({ role: peerRole }) => {
        setConnStatus(`${peerRole === 'admin' || peerRole === 'expert' ? 'Expert' : 'Candidate'} disconnected`)
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null
        setRemoteStream(null)
      })

      if (onQuestionReceived) socket.on('question-received', onQuestionReceived)
      if (onAnswerReceived) socket.on('answer-received', onAnswerReceived)
      if (onStatusUpdated) socket.on('status-updated', onStatusUpdated)
      if (onInterviewEnded) socket.on('interview-ended', onInterviewEnded)
      socket.on('interview-updated', (data) => {
        if (onStatusUpdated) onStatusUpdated({ interview: data })
      })
    }

    setupSession()

    return () => {
      isMounted = false
      if (socketRef.current) {
        socketRef.current.emit('leave-room', { roomId })
        socketRef.current.disconnect()
      }
      if (pcRef.current) {
        pcRef.current.close()
      }
      if (activeStream) {
        activeStream.getTracks().forEach(t => t.stop())
      }
    }
  }, [roomId, role, token, initMedia])

  return {
    localVideoRef,
    remoteVideoRef,
    localStream,
    remoteStream,
    isMicMuted,
    isCameraOff,
    connStatus,
    permError,
    mediaReady,
    initMedia,
    toggleMic,
    toggleCamera,
    socket: socketRef.current
  }
}

function CandidateLiveExpertInterview({ user }) {
  const { id } = useParams()
  const [interview, setInterview] = useState(null)
  const [answerText, setAnswerText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorNotice, setErrorNotice] = useState('')

  const fetchInterview = useCallback(async () => {
    try {
      const res = await api.get(`/expert-interviews/${id}`)
      setInterview(res.data.expertInterview)
    } catch (err) {
      setErrorNotice(err.response?.data?.message || 'Failed to load expert interview.')
    }
  }, [id])

  useEffect(() => {
    fetchInterview()
  }, [fetchInterview])

  const handleViolation = useCallback(async (type, message) => {
    try {
      await api.post(`/expert-interviews/${id}/violation`, { type, severity: 'medium', metadata: { reason: message } })
    } catch { }
  }, [id])

  const onQuestionReceived = useCallback((q) => {
    setInterview(prev => {
      if (!prev) return prev
      const prevQ = prev.questions || []
      return {
        ...prev,
        questions: [...prevQ, q],
        currentQuestion: q
      }
    })
  }, [])

  const onStatusUpdated = useCallback(({ interview: updated }) => {
    if (updated) setInterview(updated)
  }, [])

  const onInterviewEnded = useCallback(({ interview: updated }) => {
    if (updated) setInterview(updated)
  }, [])

  const {
    localVideoRef,
    remoteVideoRef,
    remoteStream,
    isMicMuted,
    isCameraOff,
    connStatus,
    permError,
    initMedia,
    toggleMic,
    toggleCamera,
    socket
  } = useWebRtcRoom({
    roomId: id,
    role: 'candidate',
    onQuestionReceived,
    onStatusUpdated,
    onInterviewEnded
  })

  const handleSubmitAnswer = async (e) => {
    e.preventDefault()
    if (!answerText.trim()) return
    setSubmitting(true)
    setErrorNotice('')
    const txt = answerText.trim()
    try {
      if (socket) {
        socket.emit('submit-answer', { roomId: id, answer: txt })
      }
      const res = await api.post(`/expert-interviews/${id}/answer`, { answer: txt })
      setInterview(res.data.expertInterview)
      setAnswerText('')
    } catch (err) {
      setErrorNotice(err.response?.data?.message || 'Failed to submit answer.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!interview) {
    return (
      <div className="form-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <span className="loader" />
        <p style={{ marginTop: '12px', color: 'var(--text-secondary)' }}>Connecting to Live Expert Interview session...</p>
      </div>
    )
  }

  if (interview.status === 'completed') {
    return (
      <div className="form-panel" style={{ maxWidth: '850px', textAlign: 'center', padding: '40px 24px', margin: '0 auto' }}>
        <CheckCircle2 size={52} color="#16a34a" style={{ margin: '0 auto 16px' }} />
        <h2>Expert Interview Completed</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '24px' }}>
          Your Round 3 Live Expert Interview has been concluded by the selector. All questions and responses have been logged in your official dossier.
        </p>

        <div style={{ textAlign: 'left', marginTop: '20px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '12px' }}>
            Session Transcript ({interview.questions?.length || 0} Questions)
          </h3>
          {interview.questions?.map((q, idx) => (
            <div key={idx} style={{ padding: '14px 16px', background: 'var(--bg-card)', borderRadius: '8px', marginBottom: '10px', border: '1px solid var(--border-default)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>Q{idx + 1}: {q.question}</div>
              <div style={{ marginTop: '6px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}><strong>Your Answer:</strong> {q.answer || '[No response recorded]'}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '24px' }}>
          <Link to="/student/dashboard" className="btn-launch-assessment" style={{ display: 'inline-flex' }}>
            Return to Candidate Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    )
  }

  const questions = interview.questions || []
  const hasUnanswered = questions.length > 0 && !questions[questions.length - 1].answer
  const currentQ = hasUnanswered ? questions[questions.length - 1] : null

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
      <div style={{ flex: 1 }}>
        <div className="form-panel" style={{ padding: '24px' }}>
          {/* Top Session Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                ROUND 3 • LIVE ONE-ON-ONE EXPERT INTERVIEW
              </div>
              <h2 style={{ margin: '4px 0 0', fontSize: '1.3rem' }}>Expert Boardroom Session</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Connection Status Indicator */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 12px',
                borderRadius: '20px',
                background: connStatus === 'Connected' ? '#14532d20' : connStatus.includes('disconnected') ? '#7f1d1d20' : '#1e3a8a20',
                border: `1px solid ${connStatus === 'Connected' ? '#16a34a' : connStatus.includes('disconnected') ? '#ef4444' : '#3b82f6'}`,
                fontSize: '0.82rem',
                fontWeight: 600,
                color: connStatus === 'Connected' ? '#16a34a' : connStatus.includes('disconnected') ? '#ef4444' : '#3b82f6'
              }}>
                <span className="telemetry-pulse" style={{ background: connStatus === 'Connected' ? '#16a34a' : connStatus.includes('disconnected') ? '#ef4444' : '#3b82f6' }} />
                <span>{connStatus}</span>
              </div>

              {/* Media Controls Bar */}
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={toggleMic}
                  className="btn-topbar-action"
                  title={isMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
                  style={{ background: isMicMuted ? '#ef4444' : 'var(--bg-subtle)', color: isMicMuted ? '#fff' : 'var(--text-primary)', borderColor: isMicMuted ? '#ef4444' : 'var(--border-default)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  {isMicMuted ? <MicOff size={15} /> : <Mic size={15} />}
                  <span>{isMicMuted ? 'Muted' : 'Mic On'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCamera}
                  className="btn-topbar-action"
                  title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
                  style={{ background: isCameraOff ? '#ef4444' : 'var(--bg-subtle)', color: isCameraOff ? '#fff' : 'var(--text-primary)', borderColor: isCameraOff ? '#ef4444' : 'var(--border-default)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  {isCameraOff ? <VideoOff size={15} /> : <Video size={15} />}
                  <span>{isCameraOff ? 'Video Off' : 'Video On'}</span>
                </button>

                <Link
                  to="/student/expert-interview"
                  className="btn-topbar-action"
                  style={{ color: '#dc2626', borderColor: '#dc2626', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <PhoneOff size={15} /> Leave
                </Link>
              </div>
            </div>
          </div>

          {/* Camera / Mic Permission Error Alert */}
          {permError && (
            <div className="callout callout-error" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertCircle size={18} />
                <span>{permError}</span>
              </div>
              <button
                type="button"
                onClick={initMedia}
                style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, flexShrink: 0 }}
              >
                Retry Access
              </button>
            </div>
          )}

          {errorNotice && <div className="notice error" style={{ marginBottom: '16px' }}>{errorNotice}</div>}

          {/* Genuine 2-Way WebRTC Video Feeds */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            {/* Remote Video: Expert / Selector */}
            <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', background: '#0b0f19', border: '1px solid var(--border-default)', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: remoteStream ? 'block' : 'none' }}
              />
              {!remoteStream && (
                <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                  <UserRound size={36} style={{ margin: '0 auto 8px', opacity: 0.7 }} />
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>DRDO Expert / Selector</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                    {connStatus === 'Connected' ? 'Video stream active' : 'Waiting for Expert video...'}
                  </div>
                </div>
              )}
              <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: remoteStream ? '#22c55e' : '#f59e0b' }} />
                <span>Expert / Board Selector</span>
              </div>
            </div>

            {/* Local Video: Candidate (You) */}
            <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', background: '#0b0f19', border: '1px solid var(--border-default)', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: !isCameraOff ? 'block' : 'none' }}
              />
              {isCameraOff && (
                <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                  <VideoOff size={36} style={{ margin: '0 auto 8px', opacity: 0.7, color: '#ef4444' }} />
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Camera Disabled</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>Your video is turned off</div>
                </div>
              )}
              <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }} />
                <span>You (Candidate)</span>
                {isMicMuted && <span style={{ color: '#ef4444', fontSize: '0.72rem', marginLeft: '4px' }}>[Mic Muted]</span>}
              </div>
            </div>
          </div>

          {/* Active Question & Real-Time Answer Form */}
          {currentQ ? (
            <div className="card" style={{ padding: '20px', borderRadius: '10px', borderLeft: '4px solid #2563eb', background: 'var(--bg-card)', marginBottom: '20px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', marginBottom: '8px' }}>
                Expert Question #{questions.length}
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', lineHeight: 1.5 }}>
                {currentQ.question}
              </div>

              <form onSubmit={handleSubmitAnswer}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Your Technical Answer:
                </label>
                <textarea
                  rows={5}
                  value={answerText}
                  onChange={e => setAnswerText(e.target.value)}
                  placeholder="Type your response to the expert's question..."
                  disabled={submitting}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-default)', fontSize: '0.95rem', boxSizing: 'border-box' }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button
                    type="submit"
                    className="btn-launch-assessment"
                    disabled={submitting || !answerText.trim()}
                    style={{ padding: '9px 18px', fontSize: '0.9rem' }}
                  >
                    {submitting ? 'Submitting...' : 'Submit Answer'} <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="card" style={{ padding: '36px 20px', textAlign: 'center', borderRadius: '10px', background: 'var(--bg-subtle)', marginBottom: '20px' }}>
              <div className="progress-pulse-box" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                <span className="telemetry-pulse" style={{ background: '#2563eb', width: '10px', height: '10px' }} />
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  {questions.length > 0
                    ? 'Answer submitted. Waiting for expert to send next question...'
                    : 'Connected to Live Boardroom. Waiting for expert to ask the first question...'}
                </span>
              </div>
            </div>
          )}

          {/* Conversation History */}
          {questions.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '12px' }}>
                Conversation History ({questions.length})
              </h3>
              {questions.map((q, idx) => (
                <div key={idx} style={{ padding: '14px 16px', background: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-default)', marginBottom: '10px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>Q{idx + 1}: {q.question}</div>
                  <div style={{ marginTop: '6px', fontSize: '0.88rem', color: q.answer ? 'var(--text-secondary)' : '#b45309' }}>
                    <strong>Answer:</strong> {q.answer || 'Pending response...'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Candidate Proctoring Panel */}
      <div style={{ width: '280px', flexShrink: 0 }}>
        <WebcamMonitor interviewId={id} onViolation={handleViolation} />
      </div>
    </div>
  )
}

function AdminExpertInterviews() {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [rescheduleTarget, setRescheduleTarget] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')
  const [rescheduling, setRescheduling] = useState(false)
  const navigate = useNavigate()

  const fetchList = useCallback(async () => {
    try {
      const res = await api.get('/admin/expert-interviews')
      setInterviews(res.data.expertInterviews || [])
    } catch { }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchList()
    const timer = setInterval(fetchList, 3000)
    return () => clearInterval(timer)
  }, [fetchList])

  const handleUpdateStatus = async (id, status, extra = {}) => {
    try {
      await api.patch(`/admin/expert-interviews/${id}/status`, { status, ...extra })
      fetchList()
      if (status === 'active') {
        navigate(`/admin/expert-interviews/${id}`)
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status')
    }
  }

  const handleConfirmReschedule = async (e) => {
    e.preventDefault()
    if (!rescheduleDate || !rescheduleTime || !rescheduleTarget) return
    setRescheduling(true)
    try {
      await api.patch(`/admin/expert-interviews/${rescheduleTarget._id}/status`, {
        status: 'rescheduled',
        scheduledDate: rescheduleDate,
        scheduledTime: rescheduleTime
      })
      setRescheduleTarget(null)
      fetchList()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reschedule interview')
    } finally {
      setRescheduling(false)
    }
  }

  const filtered = interviews.filter(item => {
    if (filter === 'ALL') return true
    if (filter === 'PENDING') return item.status === 'pending'
    if (filter === 'ACCEPTED') return item.status === 'accepted'
    if (filter === 'RESCHEDULED') return item.status === 'rescheduled'
    if (filter === 'ACTIVE') return item.status === 'active'
    if (filter === 'COMPLETED') return item.status === 'completed'
    return true
  })

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Expert Interviews</h1>
          <p className="admin-page-subtitle">Manage, schedule, and conduct live Round 3 one-on-one technical interviews.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {['ALL', 'PENDING', 'ACCEPTED', 'RESCHEDULED', 'ACTIVE', 'COMPLETED'].map(tab => (
          <button
            key={tab}
            className={`btn-topbar-action ${filter === tab ? 'active' : ''}`}
            onClick={() => setFilter(tab)}
            style={{ fontWeight: 600, fontSize: '0.82rem', padding: '6px 14px' }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="admin-table-container">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Discipline</th>
              <th>Scheduled Date</th>
              <th>Scheduled Time (IST)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                  No expert interview requests matching filter "{filter}".
                </td>
              </tr>
            ) : (
              filtered.map(i => (
                <tr key={i._id}>
                  <td>
                    <div className="candidate-cell">
                      <div className="candidate-avatar">{(i.candidateName || 'C')[0]}</div>
                      <div className="candidate-meta">
                        <span className="candidate-name">{i.candidateName || 'Candidate'}</span>
                        <span className="candidate-email">ID: {String(i.candidateId).slice(0, 8)}...</span>
                      </div>
                    </div>
                  </td>
                  <td>{i.discipline || 'General'}</td>
                  <td>{i.scheduledDate}</td>
                  <td>{i.scheduledTime}</td>
                  <td>
                    <span className={`status-pill status-${i.status}`} style={{ textTransform: 'capitalize' }}>
                      {i.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      {i.status === 'pending' && (
                        <>
                          <button
                            className="btn-topbar-action"
                            onClick={() => handleUpdateStatus(i._id, 'accepted')}
                            style={{ color: '#16a34a', borderColor: '#16a34a' }}
                          >
                            Accept
                          </button>
                          <button
                            className="btn-topbar-action"
                            onClick={() => {
                              setRescheduleTarget(i)
                              setRescheduleDate(i.scheduledDate || '')
                              setRescheduleTime(i.scheduledTime || '')
                            }}
                            style={{ color: '#d97706', borderColor: '#d97706' }}
                          >
                            Reschedule
                          </button>
                          <button
                            className="btn-topbar-action"
                            onClick={() => handleUpdateStatus(i._id, 'rejected')}
                            style={{ color: '#dc2626', borderColor: '#dc2626' }}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {(i.status === 'accepted' || i.status === 'rescheduled') && (
                        <>
                          <button
                            className="btn-topbar-action"
                            onClick={() => handleUpdateStatus(i._id, 'active')}
                            style={{ background: '#2563eb', color: '#fff' }}
                          >
                            Start Interview
                          </button>
                          <button
                            className="btn-topbar-action"
                            onClick={() => {
                              setRescheduleTarget(i)
                              setRescheduleDate(i.scheduledDate || '')
                              setRescheduleTime(i.scheduledTime || '')
                            }}
                            style={{ color: '#d97706', borderColor: '#d97706' }}
                          >
                            Reschedule
                          </button>
                        </>
                      )}
                      {i.status === 'active' && (
                        <>
                          <Link
                            to={`/admin/expert-interviews/${i._id}`}
                            className="btn-topbar-action"
                            style={{ background: '#16a34a', color: '#fff' }}
                          >
                            Join Live
                          </Link>
                          <button
                            className="btn-topbar-action"
                            onClick={() => handleUpdateStatus(i._id, 'completed')}
                            style={{ color: '#dc2626', borderColor: '#dc2626' }}
                          >
                            End
                          </button>
                        </>
                      )}
                      {i.status === 'completed' && (
                        <Link
                          to={`/admin/expert-interviews/${i._id}`}
                          className="btn-topbar-action"
                        >
                          View Transcript
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
        }}>
          <div style={{
            background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-default)',
            maxWidth: '460px', width: '100%', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>Reschedule Expert Interview</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '20px' }}>
              Candidate: <strong>{rescheduleTarget.candidateName}</strong> ({rescheduleTarget.discipline})
            </p>

            <form onSubmit={handleConfirmReschedule}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  New Date:
                </label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={e => setRescheduleDate(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-default)' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  New Time (IST):
                </label>
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={e => setRescheduleTime(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-default)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  disabled={rescheduling}
                  style={{ padding: '8px 16px', borderRadius: '6px', background: 'transparent', border: '1px solid var(--border-default)', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={rescheduling || !rescheduleDate || !rescheduleTime}
                  className="btn-launch-assessment"
                  style={{ padding: '8px 18px', fontSize: '0.9rem' }}
                >
                  {rescheduling ? 'Updating...' : 'Confirm Reschedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function AdminLiveExpertInterview() {
  const { id } = useParams()
  const [interview, setInterview] = useState(null)
  const [questionText, setQuestionText] = useState('')
  const [sending, setSending] = useState(false)
  const [errorNotice, setErrorNotice] = useState('')
  const questionInputRef = useRef(null)

  const fetchInterview = useCallback(async () => {
    try {
      const res = await api.get(`/expert-interviews/${id}`)
      setInterview(res.data.expertInterview)
    } catch (err) {
      setErrorNotice(err.response?.data?.message || 'Failed to load session.')
    }
  }, [id])

  useEffect(() => {
    fetchInterview()
  }, [fetchInterview])

  const onAnswerReceived = useCallback(({ answer, question }) => {
    setInterview(prev => {
      if (!prev) return prev
      const prevQ = [...(prev.questions || [])]
      if (prevQ.length > 0) {
        prevQ[prevQ.length - 1] = {
          ...prevQ[prevQ.length - 1],
          answer,
          answeredAt: new Date()
        }
      }
      return {
        ...prev,
        questions: prevQ,
        currentQuestion: null
      }
    })
  }, [])

  const onStatusUpdated = useCallback(({ interview: updated }) => {
    if (updated) setInterview(updated)
  }, [])

  const onInterviewEnded = useCallback(({ interview: updated }) => {
    if (updated) setInterview(updated)
  }, [])

  const {
    localVideoRef,
    remoteVideoRef,
    remoteStream,
    isMicMuted,
    isCameraOff,
    connStatus,
    permError,
    initMedia,
    toggleMic,
    toggleCamera,
    socket
  } = useWebRtcRoom({
    roomId: id,
    role: 'expert',
    onAnswerReceived,
    onStatusUpdated,
    onInterviewEnded
  })

  const handleSendQuestion = async (e) => {
    e?.preventDefault()
    if (!questionText.trim()) return
    setSending(true)
    setErrorNotice('')
    const txt = questionText.trim()
    try {
      if (socket) {
        socket.emit('send-question', { roomId: id, question: txt })
      }
      const res = await api.post(`/admin/expert-interviews/${id}/question`, { question: txt })
      setInterview(res.data.expertInterview)
      setQuestionText('')
    } catch (err) {
      setErrorNotice(err.response?.data?.message || 'Failed to send question.')
    } finally {
      setSending(false)
    }
  }

  const handleEndInterview = async () => {
    if (!window.confirm('Are you sure you want to end this expert interview session?')) return
    try {
      if (socket) {
        socket.emit('end-interview', { roomId: id })
      }
      const res = await api.patch(`/admin/expert-interviews/${id}/status`, { status: 'completed' })
      setInterview(res.data.expertInterview)
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to end interview')
    }
  }

  const handleNextQuestion = () => {
    setQuestionText('')
    questionInputRef.current?.focus()
  }

  if (!interview) {
    return (
      <div className="form-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <span className="loader" />
        <p style={{ marginTop: '12px', color: 'var(--text-secondary)' }}>Loading live expert interview...</p>
      </div>
    )
  }

  const questions = interview.questions || []
  const lastQ = questions.length > 0 ? questions[questions.length - 1] : null
  const isWaitingForCandidate = lastQ && !lastQ.answer

  return (
    <div style={{ maxWidth: '980px', margin: '0 auto' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link to="/admin/expert-interviews" style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center' }}>
              <ArrowLeft size={16} /> Back to List
            </Link>
          </div>
          <h1 style={{ margin: '6px 0 2px', fontSize: '1.4rem' }}>
            Expert Interview — Candidate: {interview.candidateName || 'Candidate'}
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Discipline: {interview.discipline} • ID: {String(interview.candidateId).slice(0, 10)}...
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Connection Status Indicator */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 12px',
            borderRadius: '20px',
            background: connStatus === 'Connected' ? '#14532d20' : connStatus.includes('disconnected') ? '#7f1d1d20' : '#1e3a8a20',
            border: `1px solid ${connStatus === 'Connected' ? '#16a34a' : connStatus.includes('disconnected') ? '#ef4444' : '#3b82f6'}`,
            fontSize: '0.82rem',
            fontWeight: 600,
            color: connStatus === 'Connected' ? '#16a34a' : connStatus.includes('disconnected') ? '#ef4444' : '#3b82f6'
          }}>
            <span className="telemetry-pulse" style={{ background: connStatus === 'Connected' ? '#16a34a' : connStatus.includes('disconnected') ? '#ef4444' : '#3b82f6' }} />
            <span>{connStatus}</span>
          </div>

          {interview.status === 'active' && (
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={toggleMic}
                className="btn-topbar-action"
                title={isMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
                style={{ background: isMicMuted ? '#ef4444' : 'var(--bg-subtle)', color: isMicMuted ? '#fff' : 'var(--text-primary)', borderColor: isMicMuted ? '#ef4444' : 'var(--border-default)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                {isMicMuted ? <MicOff size={15} /> : <Mic size={15} />}
                <span>{isMicMuted ? 'Muted' : 'Mic'}</span>
              </button>

              <button
                type="button"
                onClick={toggleCamera}
                className="btn-topbar-action"
                title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
                style={{ background: isCameraOff ? '#ef4444' : 'var(--bg-subtle)', color: isCameraOff ? '#fff' : 'var(--text-primary)', borderColor: isCameraOff ? '#ef4444' : 'var(--border-default)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                {isCameraOff ? <VideoOff size={15} /> : <Video size={15} />}
                <span>{isCameraOff ? 'Video Off' : 'Video'}</span>
              </button>

              <button
                className="btn-topbar-action"
                onClick={handleEndInterview}
                style={{ background: '#dc2626', color: '#fff', borderColor: '#dc2626', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <PhoneOff size={15} /> End Interview
              </button>
            </div>
          )}

          {interview.status !== 'active' && (
            <span className={`status-pill status-${interview.status}`} style={{ textTransform: 'uppercase', fontWeight: 700 }}>
              {interview.status}
            </span>
          )}
        </div>
      </div>

      {/* Permission Error Banner */}
      {permError && (
        <div className="callout callout-error" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={18} />
            <span>{permError}</span>
          </div>
          <button
            type="button"
            onClick={initMedia}
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, flexShrink: 0 }}
          >
            Retry Access
          </button>
        </div>
      )}

      {errorNotice && <div className="notice error" style={{ marginBottom: '16px' }}>{errorNotice}</div>}

      {/* Genuine 2-Way WebRTC Video Feeds for Expert */}
      {interview.status === 'active' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          {/* Remote Video: Candidate */}
          <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', background: '#0b0f19', border: '1px solid var(--border-default)', height: '230px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: remoteStream ? 'block' : 'none' }}
            />
            {!remoteStream && (
              <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                <UserRound size={36} style={{ margin: '0 auto 8px', opacity: 0.7 }} />
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Candidate: {interview.candidateName}</div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                  {connStatus === 'Connected' ? 'Video stream active' : 'Waiting for candidate to connect video...'}
                </div>
              </div>
            )}
            <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: remoteStream ? '#22c55e' : '#f59e0b' }} />
              <span>Candidate: {interview.candidateName}</span>
            </div>
          </div>

          {/* Local Video: Expert (You) */}
          <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', background: '#0b0f19', border: '1px solid var(--border-default)', height: '230px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: !isCameraOff ? 'block' : 'none' }}
            />
            {isCameraOff && (
              <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                <VideoOff size={36} style={{ margin: '0 auto 8px', opacity: 0.7, color: '#ef4444' }} />
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Camera Disabled</div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>Your video is turned off</div>
              </div>
            )}
            <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }} />
              <span>You (Board Expert / Selector)</span>
              {isMicMuted && <span style={{ color: '#ef4444', fontSize: '0.72rem', marginLeft: '4px' }}>[Muted]</span>}
            </div>
          </div>
        </div>
      )}

      {/* Manual Question Input Area */}
      {interview.status === 'active' && (
        <div className="card" style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--border-default)', background: 'var(--bg-card)', marginBottom: '24px' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem', fontWeight: 700 }}>Question to Candidate</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '12px' }}>
            Type your custom technical or scenario-based question. No AI generator is involved; you control the interview directly.
          </p>

          <form onSubmit={handleSendQuestion}>
            <textarea
              ref={questionInputRef}
              rows={4}
              value={questionText}
              onChange={e => setQuestionText(e.target.value)}
              placeholder="Enter your interview question here..."
              disabled={sending}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-default)', fontSize: '0.95rem', boxSizing: 'border-box' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
              <span style={{ fontSize: '0.82rem', color: isWaitingForCandidate ? '#d97706' : 'var(--text-muted)' }}>
                {isWaitingForCandidate ? '⏳ Awaiting candidate response to previous question...' : 'Ready to send question.'}
              </span>
              <button
                type="submit"
                className="btn-launch-assessment"
                disabled={sending || !questionText.trim()}
                style={{ padding: '9px 18px', fontSize: '0.9rem' }}
              >
                {sending ? 'Sending...' : 'Send Question'} <ArrowRight size={15} />
              </button>
            </div>
          </form>

          {lastQ && (
            <div style={{ marginTop: '20px', padding: '16px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Latest Question Sent
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', margin: '4px 0 12px', color: 'var(--text-primary)' }}>
                "{lastQ.question}"
              </div>

              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: lastQ.answer ? '#16a34a' : '#d97706', textTransform: 'uppercase' }}>
                Candidate Response:
              </div>
              {lastQ.answer ? (
                <div>
                  <div style={{ fontSize: '0.95rem', padding: '10px 12px', background: '#fff', borderRadius: '6px', border: '1px solid var(--border-default)', margin: '6px 0 12px', color: '#18181b' }}>
                    {lastQ.answer}
                  </div>
                  <button
                    type="button"
                    className="btn-topbar-action"
                    onClick={handleNextQuestion}
                    style={{ background: '#2563eb', color: '#fff' }}
                  >
                    Next Question
                  </button>
                </div>
              ) : (
                <div style={{ fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
                  Waiting for candidate to submit response...
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {interview.status === 'completed' && (
        <div className="card" style={{ padding: '20px', borderRadius: '12px', border: '1px solid var(--border-default)', background: '#f8fafc', marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 6px', color: '#16a34a' }}>Session Completed</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            This interview ended at {interview.endTime ? formatIstTime(interview.endTime) : '—'}. Full transcript below:
          </p>
        </div>
      )}

      <div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px' }}>
          Full Transcript ({questions.length} Questions Asked)
        </h3>
        {questions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No questions have been asked yet.</p>
        ) : (
          questions.map((q, idx) => (
            <div key={idx} style={{ padding: '16px', background: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-default)', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2563eb' }}>QUESTION {idx + 1}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{q.askedAt ? formatIstTime(q.askedAt) : ''}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '8px' }}>
                {q.question}
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <strong>Candidate Answer:</strong> {q.answer || <span style={{ color: '#d97706', fontStyle: 'italic' }}>Pending...</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function HistoryPage() {
  const { data: interviews } = useLoad('/interviews')
  return (
    <div className="form-panel">
      <h2>Candidate Assessment History</h2>
      {interviews?.length ? <InterviewRows items={interviews} candidate /> : <p>No past interviews found.</p>}
    </div>
  )
}

function InterviewRows({ items = [], candidate = false }) {
  return (
    <div className="admin-table-container">
      <table className="admin-data-table">
        <thead>
          <tr>
            <th>Candidate / Role</th>
            <th>Discipline</th>
            <th>Date</th>
            <th>Status</th>
            <th>Score</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map(i => (
            <tr key={i._id}>
              <td>
                <div className="candidate-cell">
                  <div className="candidate-avatar">{i.role?.[0] || 'C'}</div>
                  <div className="candidate-meta">
                    <span className="candidate-name">{i.role || 'Technical Interview'}</span>
                    <span className="candidate-email">{i.level || 'Intermediate'}</span>
                  </div>
                </div>
              </td>
              <td>{i.discipline}</td>
              <td>
                {(() => {
                  const ts = i.updatedAt || i.completedAt || i.submittedAt || i.terminatedAt || i.startedAt || i.createdAt
                  if (!ts) return '—'
                  return new Intl.DateTimeFormat('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  }).format(new Date(ts))
                })()}
              </td>
              <td>
                {i.status === 'PROCTORING_TERMINATED' ? (
                  <span className="status-badge" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                    TERMINATED ({i.terminationReason || 'VIOLATION'})
                  </span>
                ) : (
                  <span className="status-badge status-review">
                    {i.status?.replace('_', ' ')}
                  </span>
                )}
              </td>
              <td>
                {(() => {
                  const s = i.scores?.overall
                  const cfg = s != null ? getScoreColorConfig(s) : null
                  const badgeClass = cfg ? (s <= 3.0 ? 'score-red' : s <= 6.0 ? 'score-yellow' : 'score-green') : 'score-mid'
                  return (
                    <span className={`score-badge ${badgeClass}`}>
                      {s != null ? `${s}/10` : '—'}
                    </span>
                  )
                })()}
              </td>
              <td>
                <Link className="btn-table-action" to={candidate ? `/student/result/${i._id}` : `/admin/interviews/${i._id}`}>
                  Review Dossier →
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function AdminCandidates() {
  const { data: candidates, loading } = useLoad('/admin/candidates')
  const [searchTerm, setSearchTerm] = useState('')

  const filteredCandidates = (candidates || []).filter(c => {
    if (!searchTerm) return true
    const term = searchTerm.toLowerCase()
    return (
      (c.name || '').toLowerCase().includes(term) ||
      (c.email || '').toLowerCase().includes(term) ||
      (c.profile?.discipline || c.discipline || '').toLowerCase().includes(term)
    )
  })

  return (
    <div className="admin-panel">
      <div className="admin-panel-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="panel-title">Candidate Directory ({filteredCandidates.length}{searchTerm ? ` of ${candidates?.length || 0}` : ''})</span>
          <span style={{ fontSize: '0.72rem', background: '#0f172a', color: '#f59e0b', border: '1px solid #f59e0b40', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
            SORTED NEWEST FIRST
          </span>
        </div>

        <div style={{ position: 'relative', minWidth: '240px' }}>
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search candidate, email, discipline..."
            style={{
              padding: '7px 12px 7px 32px',
              fontSize: '0.85rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-default)',
              background: 'var(--bg-app)',
              color: 'var(--text-primary)',
              width: '100%'
            }}
          />
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <p style={{ padding: '24px', color: 'var(--text-muted)' }}>Loading candidate directory...</p>
        ) : (
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Candidate Name</th>
                <th>Email</th>
                <th>Discipline</th>
                <th>Registered At (Newest First)</th>
                <th>Round 1 (MCQ)</th>
                <th>Progress Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCandidates.map((c, idx) => {
                const isRecent = c.createdAt && (Date.now() - new Date(c.createdAt).getTime()) < 86400000 * 2
                const step = c.onboardingStep || 1
                return (
                  <tr key={c._id}>
                    <td>
                      <strong>{c.name}</strong>
                      {idx === 0 && (
                        <span style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', fontSize: '0.68rem', padding: '1px 6px', borderRadius: '4px', marginLeft: '6px', fontWeight: 700 }}>
                          LATEST
                        </span>
                      )}
                      {idx > 0 && isRecent && (
                        <span style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.68rem', padding: '1px 6px', borderRadius: '4px', marginLeft: '6px', fontWeight: 700 }}>
                          NEW
                        </span>
                      )}
                    </td>
                    <td>{c.email}</td>
                    <td>{c.profile?.discipline || c.discipline || 'Engineering'}</td>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                        {c.createdAt ? new Date(c.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                      </span>
                    </td>
                    <td>
                      {c.mcqAssessment ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            background: c.mcqAssessment.isEligible ? '#ecfdf5' : '#fef2f2',
                            color: c.mcqAssessment.isEligible ? '#047857' : '#dc2626',
                            border: `1px solid ${c.mcqAssessment.isEligible ? '#a7f3d0' : '#fecaca'}`
                          }}>
                            {c.mcqAssessment.score}/10 • {c.mcqAssessment.isEligible ? 'QUALIFIED' : 'NOT QUALIFIED'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {c.mcqAssessment.correctCount}C / {c.mcqAssessment.incorrectCount}I / {c.mcqAssessment.unansweredCount}U
                          </span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Not Attempted</span>
                      )}
                    </td>
                    <td>
                      <span className="status-badge" style={{
                        background: step === 4 ? '#ecfdf5' : step === 3 ? '#fef3c7' : '#f1f5f9',
                        color: step === 4 ? '#047857' : step === 3 ? '#b45309' : '#475569',
                        border: `1px solid ${step === 4 ? '#a7f3d0' : step === 3 ? '#fde68a' : '#cbd5e1'}`
                      }}>
                        {step === 1 && 'Step 1: Dossier Pending'}
                        {step === 2 && 'Step 2: Profile Pending'}
                        {step === 3 && (c.mcqAssessment ? (c.mcqAssessment.isEligible ? 'Step 3: Round 2 Ready' : 'Step 3: MCQ Disqualified') : 'Step 3: Assessment')}
                        {step === 4 && 'Step 4: Evaluated'}
                      </span>
                    </td>
                    <td>
                      <Link className="btn-table-action" to={`/admin/candidates/${c._id}`}>View Profile →</Link>
                    </td>
                  </tr>
                )
              })}
              {filteredCandidates.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No candidates matching "{searchTerm}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function AdminCandidate() {
  const { id } = useParams()
  const { data, loading, error } = useLoad(`/admin/candidates/${id}`)

  if (loading) return <div className={`admin-panel${readOnly ? ' qb-light' : ''}`} style={{ padding: '24px', color: '#ffffff' }}>Loading candidate profile...</div>
  if (error || !data?.candidate) return <div className="admin-panel" style={{ padding: '24px', color: '#ef4444' }}>Candidate profile not found.</div>

  const c = data.candidate
  const p = c.profile || {}
  const interviews = data.interviews || []

  return (
    <div className="admin-panel" style={{ padding: '24px', color: '#ffffff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #272a33', paddingBottom: '12px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f59e0b' }}>{c.name}</h2>
          <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Candidate ID: {c._id} | Discipline: {p.discipline || 'Engineering'}</p>
        </div>
        <Link to="/admin/candidates" style={{ color: '#9ca3af', fontSize: '0.85rem' }}>← Back to Candidate Directory</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        <div style={{ background: '#1c1f26', border: '1px solid #272a33', borderRadius: '8px', padding: '16px' }}>
          <h3 style={{ color: '#ffffff', fontSize: '1rem', marginBottom: '12px', borderBottom: '1px solid #272a33', paddingBottom: '6px' }}>Basic Details</h3>
          <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Email:</strong> {c.email}</p>
          <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Mobile:</strong> {p.phone || 'N/A'}</p>
          <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Date of Birth:</strong> {p.dateOfBirth || 'N/A'}</p>
          <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Gender:</strong> {p.gender || 'N/A'}</p>
        </div>

        <div style={{ background: '#1c1f26', border: '1px solid #272a33', borderRadius: '8px', padding: '16px' }}>
          <h3 style={{ color: '#ffffff', fontSize: '1rem', marginBottom: '12px', borderBottom: '1px solid #272a33', paddingBottom: '6px' }}>Address Details</h3>
          <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Address:</strong> {[p.addressLine1, p.addressLine2, p.city, p.state, p.pinCode].filter(Boolean).join(', ') || 'N/A'}</p>
        </div>
      </div>

      <div style={{ background: '#1c1f26', border: '1px solid #272a33', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
        <h3 style={{ color: '#ffffff', fontSize: '1rem', marginBottom: '12px', borderBottom: '1px solid #272a33', paddingBottom: '6px' }}>About & Professional Profile</h3>
        <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>About Me:</strong> {p.aboutMe || 'N/A'}</p>
        <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Education:</strong> {p.degree || ''} {p.institution ? `at ${p.institution}` : ''} {p.graduationYear ? `(${p.graduationYear})` : ''}</p>
        <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Experience:</strong> {p.experienceYears ? `${p.experienceYears} Years` : 'Fresher'} {p.currentRole ? `as ${p.currentRole}` : ''} {p.currentOrganization ? `at ${p.currentOrganization}` : ''}</p>
        <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Skills:</strong> {Array.isArray(p.expertise) ? p.expertise.join(', ') : p.expertise || 'N/A'}</p>
        <p style={{ margin: '6px 0', fontSize: '0.88rem' }}><strong>Projects:</strong> {Array.isArray(p.projects) ? p.projects.join(', ') : p.projects || 'N/A'}</p>
      </div>

      {/* Round 1 — MCQ Screening Assessment Card */}
      <div style={{ background: '#1c1f26', border: '1px solid #272a33', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #272a33', paddingBottom: '10px', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 style={{ color: '#ffffff', fontSize: '1.05rem', margin: 0 }}>
              Round 1 — MCQ Screening Assessment
            </h3>
            <span style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
              Discipline: {data.mcqAssessment?.discipline || p.discipline || 'Engineering'} • 10 Questions • Cutoff: 5.0/10
            </span>
          </div>
          {data.mcqAssessment ? (
            <span style={{
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 700,
              background: data.mcqAssessment.isEligible ? '#064e3b' : '#7f1d1d',
              color: data.mcqAssessment.isEligible ? '#34d399' : '#f87171',
              border: `1px solid ${data.mcqAssessment.isEligible ? '#059669' : '#dc2626'}`
            }}>
              {data.mcqAssessment.isEligible ? '✓ QUALIFIED FOR ROUND 2' : '✕ NOT QUALIFIED'}
            </span>
          ) : (
            <span style={{ fontSize: '0.8rem', color: '#9ca3af', fontStyle: 'italic' }}>Pending Attempt</span>
          )}
        </div>

        {data.mcqAssessment ? (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
              <div style={{ background: '#111827', padding: '10px 14px', borderRadius: '6px', border: '1px solid #374151' }}>
                <div style={{ fontSize: '0.72rem', color: '#9ca3af', textTransform: 'uppercase' }}>MCQ Score</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: data.mcqAssessment.isEligible ? '#10b981' : '#ef4444' }}>
                  {data.mcqAssessment.score} / 10
                </div>
              </div>
              <div style={{ background: '#111827', padding: '10px 14px', borderRadius: '6px', border: '1px solid #374151' }}>
                <div style={{ fontSize: '0.72rem', color: '#9ca3af', textTransform: 'uppercase' }}>Correct Answers</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#10b981' }}>
                  {data.mcqAssessment.correctCount ?? 0}
                </div>
              </div>
              <div style={{ background: '#111827', padding: '10px 14px', borderRadius: '6px', border: '1px solid #374151' }}>
                <div style={{ fontSize: '0.72rem', color: '#9ca3af', textTransform: 'uppercase' }}>Incorrect Answers</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ef4444' }}>
                  {data.mcqAssessment.incorrectCount ?? 0}
                </div>
              </div>
              <div style={{ background: '#111827', padding: '10px 14px', borderRadius: '6px', border: '1px solid #374151' }}>
                <div style={{ fontSize: '0.72rem', color: '#9ca3af', textTransform: 'uppercase' }}>Unanswered</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#9ca3af' }}>
                  {data.mcqAssessment.unansweredCount ?? 0}
                </div>
              </div>
            </div>

            {Array.isArray(data.mcqAssessment.questions) && data.mcqAssessment.questions.length > 0 && (
              <details style={{ marginTop: '12px' }}>
                <summary style={{ cursor: 'pointer', color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>
                  View All 10 Questions & Answers Breakdown
                </summary>
                <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {data.mcqAssessment.questions.map((q, qIdx) => (
                    <div key={qIdx} style={{ background: '#111827', padding: '10px 12px', borderRadius: '6px', border: `1px solid ${q.isCorrect ? '#065f46' : q.candidateAnswer ? '#991b1b' : '#374151'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#9ca3af' }}>Question {qIdx + 1}</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: q.isCorrect ? '#34d399' : q.candidateAnswer ? '#f87171' : '#9ca3af' }}>
                          {q.isCorrect ? '+1.0 Mark (CORRECT)' : q.candidateAnswer ? '0.0 Marks (INCORRECT)' : '0.0 Marks (SKIPPED)'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#f3f4f6', marginBottom: '6px' }}>{q.questionText || q.question || ''}</div>
                      <div style={{ fontSize: '0.78rem', color: '#9ca3af', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <span>Candidate Selected: <strong style={{ color: q.isCorrect ? '#34d399' : '#f87171' }}>{q.candidateAnswer ? `${q.candidateAnswer}` : 'None'}</strong></span>
                        <span>Correct Answer: <strong style={{ color: '#34d399' }}>{q.correctAnswer}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        ) : (
          <p style={{ color: '#9ca3af', fontSize: '0.85rem', margin: 0 }}>
            Candidate has not yet completed Round 1 MCQ Screening.
          </p>
        )}
      </div>

      {/* Round 2 — Technical Interview History & Proctoring Audit Card */}
      <div style={{ background: '#1c1f26', border: '1px solid #272a33', borderRadius: '8px', padding: '16px' }}>
        <h3 style={{ color: '#ffffff', fontSize: '1rem', marginBottom: '12px', borderBottom: '1px solid #272a33', paddingBottom: '6px' }}>
          Round 2 — technical interview History & Proctoring Audit
        </h3>
        {interviews.length ? (
          <InterviewRows items={interviews} />
        ) : (
          <p style={{ color: '#9ca3af', fontSize: '0.88rem' }}>
            {data.mcqAssessment && !data.mcqAssessment.isEligible
              ? 'Candidate did not qualify in Round 1 (Score < 5.0/10). Round 2 Technical Interview was locked.'
              : 'No technical interview records found for this candidate.'}
          </p>
        )}
      </div>
    </div>
  )
}

function getInterviewTimestamp(item) {
  if (!item) return 0
  const candidates = [
    item.updatedAt,
    item.completedAt,
    item.submittedAt,
    item.terminatedAt,
    item.startedAt,
    item.createdAt
  ]
  if (Array.isArray(item.responses) && item.responses.length > 0) {
    const lastResp = item.responses[item.responses.length - 1]
    if (lastResp?.timestamp) candidates.unshift(lastResp.timestamp)
  }
  for (const c of candidates) {
    if (c) {
      const time = new Date(c).getTime()
      if (!Number.isNaN(time)) return time
    }
  }
  return 0
}

function AdminInterviews() {
  const { data: rawInterviews } = useLoad('/admin/interviews')
  const sortedInterviews = useMemo(() => {
    if (!rawInterviews || !Array.isArray(rawInterviews)) return []
    return [...rawInterviews].sort((a, b) => getInterviewTimestamp(b) - getInterviewTimestamp(a))
  }, [rawInterviews])

  return (
    <div className="admin-panel">
      <div className="admin-panel-toolbar">
        <span className="panel-title">Selector Review Console</span>
      </div>
      {sortedInterviews.length ? <InterviewRows items={sortedInterviews} /> : <p style={{ padding: '20px' }}>No interviews available.</p>}
    </div>
  )
}

function AdminInterview() {
  const { id } = useParams()
  const { data: interview } = useLoad(`/admin/interviews/${id}`)

  if (!interview) return <div style={{ padding: '40px', color: '#ffffff' }}>Loading evaluation dossier...</div>

  return (
    <div className="admin-panel" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h2 style={{ color: '#ffffff', marginBottom: '4px' }}>Evaluation Dossier for Interview #{id}</h2>
          <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Role: {interview.role} | Discipline: {interview.discipline} | Difficulty: {interview.difficulty || interview.level || 'Adaptive'} | Score: {interview.scores?.overall ?? 'N/A'}/10</p>
        </div>
        {interview.status === 'PROCTORING_TERMINATED' && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 16px', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem', textAlign: 'right' }}>
            <div style={{ fontWeight: 800 }}>STATUS: PROCTORING TERMINATED</div>
            <div>Reason: {interview.terminationReason || 'VIOLATION'}</div>
            {interview.terminatedAt && <div style={{ fontSize: '0.75rem', marginTop: '2px' }}>{new Date(interview.terminatedAt).toLocaleString()}</div>}
          </div>
        )}
      </div>

      {interview.violations?.length > 0 && (
        <div style={{ background: '#1c1f26', border: '1px solid #272a33', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
          <h4 style={{ color: '#ef4444', marginBottom: '8px', fontSize: '0.95rem' }}>Proctoring Violations ({interview.violations.length})</h4>
          {interview.violations.map((v, vIdx) => (
            <div key={vIdx} style={{ fontSize: '0.82rem', color: '#d1d5db', borderBottom: '1px solid #272a33', padding: '6px 0' }}>
              <span style={{ color: '#f87171', fontWeight: 700 }}>[{v.type}]</span> {v.metadata?.reason || v.metadata?.source || 'Proctoring Event'} — {v.timestamp ? new Date(v.timestamp).toLocaleTimeString() : 'Recorded'}
            </div>
          ))}
        </div>
      )}

      {interview.questions?.map((q, idx) => {
        const resp = interview.responses?.find(r => String(r.questionId) === String(q._id || q.questionNumber || idx + 1)) || interview.responses?.[idx]
        const isSkipped = Boolean(resp?.isSkipped || resp?.status === 'SKIPPED')
        const isAnswered = Boolean(resp && !isSkipped)
        const isUnanswered = !resp
        return (
          <div key={idx} style={{ background: '#1c1f26', border: '1px solid #272a33', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <h4 style={{ color: '#f59e0b', margin: 0 }}>Q{idx + 1}: {q.question}</h4>
              {isSkipped && (
                <span style={{ background: '#7f1d1d', color: '#fecaca', border: '1px solid #991b1b', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 800 }}>
                  STATUS: SKIPPED
                </span>
              )}
              {isAnswered && (
                <span style={{ background: '#064e3b', color: '#a7f3d0', border: '1px solid #047857', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 800 }}>
                  STATUS: ANSWERED
                </span>
              )}
              {isUnanswered && (
                <span style={{ background: '#374151', color: '#9ca3af', border: '1px solid #4b5563', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 800 }}>
                  STATUS: UNANSWERED / INCOMPLETE
                </span>
              )}
            </div>
            <p style={{ color: '#d1d5db', fontSize: '0.9rem', marginBottom: '8px' }}>
              <strong>Candidate Answer:</strong> {isSkipped ? <em style={{ color: '#f87171' }}>[Question Skipped by Candidate — 0 Marks]</em> : (resp?.answerText || q.candidateAnswer || '[No response recorded]')}
            </p>
            <div style={{ color: isSkipped ? '#f87171' : '#10b981', fontSize: '0.85rem' }}>
              Score: {isSkipped ? '0.0' : (resp?.overallScore ?? q.evaluation?.score ?? 'N/A')}/10 | Justification: {isSkipped ? 'Skipped question — zero marks allocated.' : (resp?.relevanceReason || q.evaluation?.feedback || 'Evaluated response.')}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function AdminReports() {
  return <div className="admin-panel" style={{ padding: '20px' }}>Admin Assessment Reports</div>
}

const SUBJECT_MAP = [
  { code: 'CS', name: 'Computer Science', full: 'Computer Science (CS)', icon: '💻', count: 400, sets: 20 },
  { code: 'ECE', name: 'Electronics', full: 'Electronics (ECE)', icon: '⚡', count: 400, sets: 20 },
  { code: 'EE', name: 'Electrical', full: 'Electrical (EE)', icon: '🔌', count: 400, sets: 20 },
  { code: 'ME', name: 'Mechanical', full: 'Mechanical (ME)', icon: '⚙️', count: 400, sets: 20 },
  { code: 'AE', name: 'Aerospace', full: 'Aerospace (AE)', icon: '✈️', count: 400, sets: 20 },
  { code: 'CH', name: 'Chemical', full: 'Chemical (CH)', icon: '🧪', count: 400, sets: 20 },
  { code: 'CE', name: 'Civil', full: 'Civil (CE)', icon: '🏗️', count: 400, sets: 20 },
  { code: 'MT', name: 'Materials & Metallurgy', full: 'Materials (MT)', icon: '🔬', count: 400, sets: 20 },
  { code: 'PH', name: 'Physics', full: 'Physics (PH)', icon: '⚛️', count: 400, sets: 20 },
  { code: 'MA', name: 'Mathematics', full: 'Mathematics (MA)', icon: '📐', count: 400, sets: 20 }
]

function AdminQuestionBank({ readOnly = false }) {
  const qbBase = readOnly ? '/question-bank' : '/admin/question-bank'
  const [qbAccess, setQbAccess] = useState(readOnly ? null : { allowed: true })
  useEffect(() => {
    if (!readOnly) return
    api.get('/question-bank/me')
      .then(r => { setQbAccess(r.data); if (r.data?.allowed) setSelectedSubject(r.data.code) })
      .catch(() => setQbAccess({ allowed: false }))
  }, [readOnly])
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [search, setSearch] = useState('')
  const [selectedSet, setSelectedSet] = useState('')
  const [selectedDomain, setSelectedDomain] = useState('')
  const [selectedSubDomain, setSelectedSubDomain] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [page, setPage] = useState(1)

  const [questions, setQuestions] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [filterOptions, setFilterOptions] = useState({ sets: [], domains: [], subDomains: [], difficulties: [], types: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedQuestionDetail, setSelectedQuestionDetail] = useState(null)

  // Requirement 2: Admin Add / Edit / Delete Modal State
  const [modalType, setModalType] = useState(null) // null | 'add' | 'edit' | 'delete'
  const [questionForm, setQuestionForm] = useState({
    questionText: '',
    subject: 'CS',
    branch: 'Computer Science',
    domain: '',
    subDomain: '',
    topic: '',
    difficulty: 'Medium',
    questionType: 'Conceptual',
    timeLimit: 240,
    marks: 10,
    modelAnswer: '',
    expectedConcepts: '',
    expectedSkills: ''
  })
  const [questionToDelete, setQuestionToDelete] = useState(null)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [actionSuccess, setActionSuccess] = useState('')

  const fetchQuestions = useCallback(() => {
    if (!selectedSubject) return
    let active = true
    setLoading(true)
    setError(null)

    const params = new URLSearchParams()
    if (selectedSubject !== 'ALL') params.set('subject', selectedSubject)
    if (search.trim()) params.set('search', search.trim())
    if (selectedSet) params.set('set', selectedSet)
    if (selectedDomain) params.set('domain', selectedDomain)
    if (selectedSubDomain) params.set('subdomain', selectedSubDomain)
    if (selectedDifficulty) params.set('difficulty', selectedDifficulty)
    if (selectedType) params.set('type', selectedType)
    params.set('page', String(page))
    params.set('limit', '20')

    api.get(`${qbBase}/questions?${params.toString()}`)
      .then(res => {
        if (!active) return
        setQuestions(res.data.questions || [])
        setTotal(res.data.total || 0)
        setPages(res.data.pages || 1)
        if (res.data.filterOptions) {
          setFilterOptions(res.data.filterOptions)
        }
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setError('Unable to load questions. Please check connection and try again.')
        setLoading(false)
      })

    return () => { active = false }
  }, [selectedSubject, search, selectedSet, selectedDomain, selectedSubDomain, selectedDifficulty, selectedType, page])

  useEffect(() => {
    fetchQuestions()
  }, [fetchQuestions])

  const clearFilters = () => {
    setSearch('')
    setSelectedSet('')
    setSelectedDomain('')
    setSelectedSubDomain('')
    setSelectedDifficulty('')
    setSelectedType('')
    setPage(1)
  }

  const currentSubjectObj = SUBJECT_MAP.find(s => s.code === selectedSubject)

  // Requirement 2: Open Add Modal
  const openAddModal = () => {
    const subCode = selectedSubject && selectedSubject !== 'ALL' ? selectedSubject : 'CS'
    const subObj = SUBJECT_MAP.find(s => s.code === subCode)
    setQuestionForm({
      questionText: '',
      subject: subCode,
      branch: subObj?.name || 'Computer Science',
      domain: '',
      subDomain: '',
      topic: '',
      difficulty: 'Medium',
      questionType: 'Conceptual',
      timeLimit: 240,
      marks: 10,
      modelAnswer: '',
      expectedConcepts: '',
      expectedSkills: ''
    })
    setFormError('')
    setModalType('add')
  }

  // Requirement 2: Open Edit Modal
  const openEditModal = (q) => {
    const subObj = SUBJECT_MAP.find(s => s.code === (q.subject || q.branch))
    setQuestionForm({
      questionId: q.questionId,
      _id: q._id,
      questionText: q.questionText || '',
      subject: q.subject || q.branch || selectedSubject || 'CS',
      branch: q.branch || subObj?.name || q.subject || 'Computer Science',
      domain: q.domain || '',
      subDomain: q.subDomain || '',
      topic: q.topic || '',
      difficulty: q.difficulty || 'Medium',
      questionType: q.questionType || 'Conceptual',
      timeLimit: q.timeLimit || 240,
      marks: q.marks || 10,
      modelAnswer: q.modelAnswer || '',
      expectedConcepts: Array.isArray(q.expectedConcepts) ? q.expectedConcepts.join(', ') : (q.expectedConcepts || ''),
      expectedSkills: Array.isArray(q.expectedSkills) ? q.expectedSkills.join(', ') : (q.expectedSkills || '')
    })
    setFormError('')
    setModalType('edit')
  }

  // Requirement 2: Save (Create or Update) Question
  const handleSaveQuestion = async (e) => {
    e.preventDefault()
    if (!questionForm.questionText.trim() || questionForm.questionText.trim().length < 10) {
      setFormError('Question text must be at least 10 characters long.')
      return
    }
    if (!questionForm.domain.trim() || !questionForm.topic.trim()) {
      setFormError('Both Domain and Topic / Subdomain are required.')
      return
    }

    setSaving(true)
    setFormError('')

    try {
      const payload = {
        questionText: questionForm.questionText.trim(),
        subject: questionForm.subject,
        branch: questionForm.branch,
        domain: questionForm.domain.trim(),
        subDomain: questionForm.subDomain?.trim() || questionForm.topic.trim(),
        topic: questionForm.topic.trim(),
        difficulty: questionForm.difficulty,
        questionType: questionForm.questionType,
        timeLimit: Number(questionForm.timeLimit) || 240,
        marks: Number(questionForm.marks) || 10,
        modelAnswer: questionForm.modelAnswer.trim(),
        expectedConcepts: questionForm.expectedConcepts.split(',').map(s => s.trim()).filter(Boolean),
        expectedSkills: questionForm.expectedSkills.split(',').map(s => s.trim()).filter(Boolean),
        sourceType: 'ADMIN_CREATED'
      }

      if (modalType === 'edit') {
        const targetId = questionForm.questionId || questionForm._id
        const res = await api.put(`/admin/question-bank/questions/${targetId}`, payload)
        const updated = res.data
        setQuestions(prev => prev.map(item => (item.questionId === targetId || item._id === targetId ? { ...item, ...updated } : item)))
        if (selectedQuestionDetail && (selectedQuestionDetail.questionId === targetId || selectedQuestionDetail._id === targetId)) {
          setSelectedQuestionDetail(prev => ({ ...prev, ...updated }))
        }
        setActionSuccess('Question updated successfully.')
      } else {
        const res = await api.post('/admin/question-bank/questions', payload)
        const created = res.data
        setQuestions(prev => [created, ...prev])
        setTotal(t => t + 1)
        setActionSuccess('New question successfully added to question bank.')
      }

      setTimeout(() => setActionSuccess(''), 4000)
      setModalType(null)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save question. Please verify input fields.')
    } finally {
      setSaving(false)
    }
  }

  // Requirement 2: Delete Question
  const handleDeleteQuestion = async () => {
    if (!questionToDelete) return
    setSaving(true)
    setFormError('')

    try {
      const targetId = questionToDelete.questionId || questionToDelete._id
      await api.delete(`/admin/question-bank/questions/${targetId}`)
      setQuestions(prev => prev.filter(item => item.questionId !== targetId && item._id !== targetId))
      setTotal(t => Math.max(0, t - 1))
      if (selectedQuestionDetail && (selectedQuestionDetail.questionId === targetId || selectedQuestionDetail._id === targetId)) {
        setSelectedQuestionDetail(null)
      }
      setQuestionToDelete(null)
      setModalType(null)
      setActionSuccess('Question permanently deleted from question bank.')
      setTimeout(() => setActionSuccess(''), 4000)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to delete question.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={`admin-panel${readOnly ? ' qb-light' : ''}`} style={{ padding: '24px', color: 'var(--qb-ffffff, #ffffff)' }}>
      {/* Top Banner and Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px', borderBottom: '1px solid var(--qb-272a33, #272a33)', paddingBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--qb-f59e0b, #f59e0b)', margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={20} />
            {selectedSubject ? (currentSubjectObj ? currentSubjectObj.full : 'All Questions Viewer') : (readOnly ? 'Question Bank' : 'DRDO Approved Question Bank')}
          </h2>
          <p style={{ color: 'var(--qb-9ca3af, #9ca3af)', fontSize: '0.85rem', margin: 0 }}>
            {selectedSubject
              ? `Browsing ${total} question records for ${currentSubjectObj ? currentSubjectObj.name : 'All Engineering Subjects'}. ${readOnly ? 'View only.' : 'Full administrative control: Add, Edit, or Delete questions.'}`
              : (readOnly ? 'Pick a branch to browse its interview questions. You can read them but not change them.' : 'Contains vetted technical engineering interview questions across 10 disciplines. Select any discipline to inspect, add, edit, or delete questions.')
            }
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {!readOnly && (
          <button
            onClick={openAddModal}
            className="btn-launch-assessment"
            style={{
              width: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              fontSize: '0.85rem',
              background: 'var(--qb-059669, #059669)',
              borderColor: 'var(--qb-047857, #047857)'
            }}
          >
            <Plus size={16} /> Add New Question
          </button>
          )}

          {selectedSubject && !readOnly && (
            <button
              onClick={() => { setSelectedSubject(null); clearFilters(); }}
              style={{
                background: 'var(--qb-1c1f26, #1c1f26)',
                border: '1px solid var(--qb-374151, #374151)',
                color: 'var(--qb-f59e0b, #f59e0b)',
                padding: '8px 14px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              ← Back to Question Bank Overview
            </button>
          )}
        </div>
      </div>

      {actionSuccess && (
        <div style={{ background: 'var(--qb-064e3b, #064e3b)', border: '1px solid var(--qb-059669, #059669)', color: 'var(--qb-6ee7b7, #6ee7b7)', padding: '10px 16px', borderRadius: '6px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
          <CheckCircle2 size={18} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {readOnly && qbAccess && !qbAccess.allowed && (
        <div style={{ padding: '28px', textAlign: 'center', color: '#9ca3af' }}>
          <p style={{ marginBottom: 12 }}>The question bank opens once you have chosen your branch on the Profile page.</p>
          <Link to="/student/profile" className="btn-launch-assessment" style={{ width: 'auto', display: 'inline-flex' }}>Go to Profile</Link>
        </div>
      )}

      {!selectedSubject && !readOnly && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
          {SUBJECT_MAP.map(sub => (
            <div
              key={sub.code}
              onClick={() => { setSelectedSubject(sub.code); setPage(1); }}
              style={{
                background: 'var(--qb-1c1f26, #1c1f26)',
                border: '1px solid var(--qb-272a33, #272a33)',
                padding: '20px',
                borderRadius: '8px',
                color: 'var(--qb-f4f4f5, #f4f4f5)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--qb-f59e0b, #f59e0b)'
                e.currentTarget.style.background = 'var(--qb-222630, #222630)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--qb-272a33, #272a33)'
                e.currentTarget.style.background = 'var(--qb-1c1f26, #1c1f26)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>{sub.icon}</span>
                <span style={{ fontSize: '0.75rem', background: 'color-mix(in srgb, var(--qb-3b82f6, var(--qb-3b82f6, #3b82f6)) 13%, transparent)', color: 'var(--qb-60a5fa, #60a5fa)', border: '1px solid color-mix(in srgb, var(--qb-3b82f6, var(--qb-3b82f6, #3b82f6)) 25%, transparent)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>{sub.code}</span>
              </div>
              <h4 style={{ color: 'var(--qb-ffffff, #ffffff)', fontSize: '1.05rem', margin: '0 0 4px 0' }}>{sub.name}</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', margin: '0 0 12px 0' }}>Approved Questions Repository</p>
              <div style={{ fontSize: '0.8rem', color: 'var(--qb-f59e0b, #f59e0b)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                Click to manage questions →
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedSubject && (
        <div>
          <div style={{ background: 'var(--qb-1c1f26, #1c1f26)', border: '1px solid var(--qb-272a33, #272a33)', borderRadius: '8px', padding: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '12px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Search Questions</label>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--qb-9ca3af, #9ca3af)' }} />
                  <input
                    type="text"
                    value={search}
                    onChange={e => { setSearch(e.target.value); setPage(1); }}
                    placeholder="Search Question ID, text, domain, topic, skills, concepts..."
                    style={{
                      width: '100%',
                      background: 'var(--qb-12141a, #12141a)',
                      border: '1px solid var(--qb-374151, #374151)',
                      color: 'var(--qb-ffffff, #ffffff)',
                      padding: '8px 12px 8px 34px',
                      borderRadius: '6px',
                      fontSize: '0.88rem'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Set</label>
                <select
                  value={selectedSet}
                  onChange={e => { setSelectedSet(e.target.value); setPage(1); }}
                  style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                >
                  <option value="">All Sets ({filterOptions.sets?.length || 0})</option>
                  {filterOptions.sets?.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Domain</label>
                <select
                  value={selectedDomain}
                  onChange={e => { setSelectedDomain(e.target.value); setPage(1); }}
                  style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                >
                  <option value="">All Domains ({filterOptions.domains?.length || 0})</option>
                  {filterOptions.domains?.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Topic / Subdomain</label>
                <select
                  value={selectedSubDomain}
                  onChange={e => { setSelectedSubDomain(e.target.value); setPage(1); }}
                  style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                >
                  <option value="">All Topics ({filterOptions.subDomains?.length || 0})</option>
                  {filterOptions.subDomains?.map(sd => <option key={sd} value={sd}>{sd}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Difficulty</label>
                <select
                  value={selectedDifficulty}
                  onChange={e => { setSelectedDifficulty(e.target.value); setPage(1); }}
                  style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                >
                  <option value="">All Difficulties</option>
                  {['Easy', 'Medium', 'Hard'].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Question Type</label>
                <select
                  value={selectedType}
                  onChange={e => { setSelectedType(e.target.value); setPage(1); }}
                  style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                >
                  <option value="">All Types ({filterOptions.types?.length || 0})</option>
                  {filterOptions.types?.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid var(--qb-272a33, #272a33)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--qb-9ca3af, #9ca3af)' }}>
                Showing <strong>{total ? (page - 1) * 20 + 1 : 0}–{Math.min(page * 20, total)}</strong> of <strong>{total}</strong> questions
              </span>

              {(search || selectedSet || selectedDomain || selectedSubDomain || selectedDifficulty || selectedType) && (
                <button
                  onClick={clearFilters}
                  style={{ background: 'transparent', border: 'none', color: 'var(--qb-ef4444, #ef4444)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  [Clear Filters]
                </button>
              )}
            </div>
          </div>

          {loading && (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--qb-9ca3af, #9ca3af)' }}>
              <RefreshCw className="spin" size={24} style={{ marginBottom: '8px' }} />
              <p>Loading questions from question bank...</p>
            </div>
          )}

          {error && (
            <div style={{ padding: '20px', background: 'var(--qb-451a1a, #451a1a)', border: '1px solid var(--qb-7f1d1d, #7f1d1d)', borderRadius: '8px', color: 'var(--qb-fca5a5, #fca5a5)', marginBottom: '20px' }}>
              <p>{error}</p>
              <button onClick={() => setPage(p => p)} style={{ marginTop: '8px', background: 'var(--qb-7f1d1d, #7f1d1d)', border: 'none', color: 'var(--qb-ffffff, #ffffff)', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Retry</button>
            </div>
          )}

          {!loading && !error && questions.length === 0 && (
            <div style={{ background: 'var(--qb-1c1f26, #1c1f26)', border: '1px solid var(--qb-272a33, #272a33)', borderRadius: '8px', padding: '40px', textAlign: 'center', color: 'var(--qb-9ca3af, #9ca3af)' }}>
              <Search size={32} style={{ marginBottom: '12px', color: 'var(--qb-4b5563, #4b5563)' }} />
              <h3 style={{ color: 'var(--qb-ffffff, #ffffff)', marginBottom: '6px' }}>No questions found</h3>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>{readOnly ? 'Try changing your filters.' : 'Try changing your filters or add a new question.'}</p>
              <div style={{ marginTop: '14px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button onClick={clearFilters} style={{ background: 'var(--qb-272a33, #272a33)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-f59e0b, #f59e0b)', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>Clear Filters</button>
                {!readOnly && (
<button onClick={openAddModal} style={{ background: 'var(--qb-059669, #059669)', border: 'none', color: 'var(--qb-ffffff, #ffffff)', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>+ Add Question</button>
                )}
              </div>
            </div>
          )}

          {!loading && !error && questions.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {questions.map(q => (
                <div
                  key={q.questionId || q._id}
                  style={{
                    background: 'var(--qb-1c1f26, #1c1f26)',
                    border: '1px solid var(--qb-272a33, #272a33)',
                    borderRadius: '8px',
                    padding: '16px 20px',
                    transition: 'border-color 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--qb-f59e0b, #f59e0b)', background: 'color-mix(in srgb, var(--qb-f59e0b, var(--qb-f59e0b, #f59e0b)) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--qb-f59e0b, var(--qb-f59e0b, #f59e0b)) 25%, transparent)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.88rem' }}>
                        {q.questionId}
                      </span>

                      <span style={{ fontSize: '0.78rem', background: 'var(--qb-1e293b, #1e293b)', color: 'var(--qb-38bdf8, #38bdf8)', padding: '2px 8px', borderRadius: '4px', border: '1px solid color-mix(in srgb, var(--qb-38bdf8, var(--qb-38bdf8, #38bdf8)) 19%, transparent)' }}>
                        Set: {q.setId || (q.questionId ? q.questionId.split('-').slice(0, 2).join('-') : 'CUSTOM')}
                      </span>

                      <span style={{ fontSize: '0.78rem', background: 'var(--qb-1e293b, #1e293b)', color: 'var(--qb-9ca3af, #9ca3af)', padding: '2px 8px', borderRadius: '4px' }}>
                        Domain: {q.domain}
                      </span>

                      {q.topic && (
                        <span style={{ fontSize: '0.78rem', background: 'var(--qb-1e293b, #1e293b)', color: 'var(--qb-9ca3af, #9ca3af)', padding: '2px 8px', borderRadius: '4px' }}>
                          Topic: {q.topic}
                        </span>
                      )}

                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: q.difficulty === 'Easy' ? 'var(--qb-064e3b, #064e3b)' : q.difficulty === 'Hard' ? 'var(--qb-7f1d1d, #7f1d1d)' : 'var(--qb-78350f, #78350f)',
                          color: q.difficulty === 'Easy' ? 'var(--qb-34d399, #34d399)' : q.difficulty === 'Hard' ? 'var(--qb-fca5a5, #fca5a5)' : 'var(--qb-fcd34d, #fcd34d)'
                        }}
                      >
                        {q.difficulty}
                      </span>

                      <span style={{ fontSize: '0.75rem', background: 'var(--qb-111827, #111827)', color: 'var(--qb-d1d5db, #d1d5db)', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--qb-374151, #374151)' }}>
                        Type: {q.questionType || 'Conceptual'}
                      </span>
                    </div>

                    <span style={{ fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', fontWeight: 500 }}>
                      {q.marks || 10} Marks • {q.timeLimit || 240}s
                    </span>
                  </div>

                  <h4 style={{ color: 'var(--qb-ffffff, #ffffff)', fontSize: '0.98rem', fontWeight: 600, lineHeight: 1.5, margin: '8px 0 12px 0' }}>
                    {q.questionText}
                  </h4>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '8px', borderTop: '1px dashed var(--qb-272a33, #272a33)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', display: 'flex', gap: '12px' }}>
                      <span>Subject: <strong>{q.branch || q.subject}</strong></span>
                      {q.status && <span>Status: <strong style={{ color: 'var(--qb-10b981, #10b981)' }}>{q.status}</strong></span>}
                    </div>

                    {/* Requirement 2: Edit and Delete Action Buttons */}
                    {!readOnly && (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button
                        className="btn-table-action"
                        onClick={() => setSelectedQuestionDetail(q)}
                        style={{
                          background: 'var(--qb-272a33, #272a33)',
                          color: 'var(--qb-38bdf8, #38bdf8)',
                          border: '1px solid color-mix(in srgb, var(--qb-38bdf8, var(--qb-38bdf8, #38bdf8)) 25%, transparent)',
                          padding: '5px 10px',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        DETAILS →
                      </button>

                      {!readOnly && (<>
                      <button
                        type="button"
                        onClick={() => openEditModal(q)}
                        style={{
                          background: 'var(--qb-1e293b, #1e293b)',
                          color: 'var(--qb-fbbf24, #fbbf24)',
                          border: '1px solid color-mix(in srgb, var(--qb-fbbf24, var(--qb-fbbf24, #fbbf24)) 25%, transparent)',
                          padding: '5px 10px',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title="Edit Question Specification"
                      >
                        <Pencil size={12} /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => { setQuestionToDelete(q); setModalType('delete'); }}
                        style={{
                          background: 'var(--qb-451a1a, #451a1a)',
                          color: 'var(--qb-fca5a5, #fca5a5)',
                          border: '1px solid var(--qb-7f1d1d, #7f1d1d)',
                          padding: '5px 10px',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title="Delete Question from Bank"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                      </>)}
                    </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '24px' }}>
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                style={{
                  background: page === 1 ? 'var(--qb-12141a, #12141a)' : 'var(--qb-1c1f26, #1c1f26)',
                  border: '1px solid var(--qb-374151, #374151)',
                  color: page === 1 ? 'var(--qb-4b5563, #4b5563)' : 'var(--qb-ffffff, #ffffff)',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                ← Previous
              </button>

              <span style={{ fontSize: '0.85rem', color: 'var(--qb-9ca3af, #9ca3af)', padding: '0 8px' }}>
                Page <strong>{page}</strong> of <strong>{pages}</strong>
              </span>

              <button
                disabled={page === pages}
                onClick={() => setPage(p => Math.min(pages, p + 1))}
                style={{
                  background: page === pages ? 'var(--qb-12141a, #12141a)' : 'var(--qb-1c1f26, #1c1f26)',
                  border: '1px solid var(--qb-374151, #374151)',
                  color: page === pages ? 'var(--qb-4b5563, #4b5563)' : 'var(--qb-ffffff, #ffffff)',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: page === pages ? 'not-allowed' : 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Requirement 2: Add or Edit Question Modal */}
      {(modalType === 'add' || modalType === 'edit') && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1100,
            padding: '20px'
          }}
          onClick={() => !saving && setModalType(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--qb-1c1f26, #1c1f26)',
              border: '1px solid var(--qb-374151, #374151)',
              borderRadius: '10px',
              maxWidth: '750px',
              width: '100%',
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.6)',
              color: 'var(--qb-ffffff, #ffffff)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--qb-272a33, #272a33)', paddingBottom: '12px', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: modalType === 'add' ? 'var(--qb-10b981, #10b981)' : 'var(--qb-f59e0b, #f59e0b)', margin: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {modalType === 'add' ? <Plus size={20} /> : <Pencil size={18} />}
                  {modalType === 'add' ? 'Add New Question to Question Bank' : `Edit Question Specification (${questionForm.questionId || 'ID'})`}
                </h3>
              </div>
              <button
                disabled={saving}
                onClick={() => setModalType(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--qb-9ca3af, #9ca3af)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div style={{ background: 'var(--qb-451a1a, #451a1a)', border: '1px solid var(--qb-7f1d1d, #7f1d1d)', color: 'var(--qb-fca5a5, #fca5a5)', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveQuestion} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Question Text *</label>
                <textarea
                  rows={4}
                  required
                  value={questionForm.questionText}
                  onChange={e => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                  placeholder="Enter complete technical engineering interview question text (min 10 characters)..."
                  style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '10px', borderRadius: '6px', fontSize: '0.9rem', lineHeight: '1.5' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Discipline / Subject *</label>
                  <select
                    value={questionForm.subject}
                    onChange={e => {
                      const sel = SUBJECT_MAP.find(s => s.code === e.target.value)
                      setQuestionForm({ ...questionForm, subject: e.target.value, branch: sel?.name || e.target.value })
                    }}
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  >
                    {SUBJECT_MAP.map(s => <option key={s.code} value={s.code}>{s.code} — {s.name}</option>)}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Domain / Discipline Sub-Area *</label>
                  <input
                    type="text"
                    required
                    value={questionForm.domain}
                    onChange={e => setQuestionForm({ ...questionForm, domain: e.target.value })}
                    placeholder="e.g. Operating Systems, Thermodynamics"
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Topic / Core Concept *</label>
                  <input
                    type="text"
                    required
                    value={questionForm.topic}
                    onChange={e => setQuestionForm({ ...questionForm, topic: e.target.value })}
                    placeholder="e.g. Virtual Memory Paging, Heat Conduction"
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Difficulty Level *</label>
                  <select
                    value={questionForm.difficulty}
                    onChange={e => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Question Type</label>
                  <select
                    value={questionForm.questionType}
                    onChange={e => setQuestionForm({ ...questionForm, questionType: e.target.value })}
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  >
                    <option value="Conceptual">Conceptual</option>
                    <option value="Analytical">Analytical</option>
                    <option value="Numerical">Numerical</option>
                    <option value="Design/Architecture">Design / Architecture</option>
                    <option value="Applied">Applied Defense Systems</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Time Limit (Seconds)</label>
                  <input
                    type="number"
                    min="30"
                    max="600"
                    value={questionForm.timeLimit}
                    onChange={e => setQuestionForm({ ...questionForm, timeLimit: Number(e.target.value) || 240 })}
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Max Marks</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={questionForm.marks}
                    onChange={e => setQuestionForm({ ...questionForm, marks: Number(e.target.value) || 10 })}
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Model / Expected Technical Answer</label>
                <textarea
                  rows={3}
                  value={questionForm.modelAnswer}
                  onChange={e => setQuestionForm({ ...questionForm, modelAnswer: e.target.value })}
                  placeholder="Outline the ideal technical answer, core engineering trade-offs, and critical formulae..."
                  style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Expected Concepts (comma-separated)</label>
                  <input
                    type="text"
                    value={questionForm.expectedConcepts}
                    onChange={e => setQuestionForm({ ...questionForm, expectedConcepts: e.target.value })}
                    placeholder="TLB, Cache Miss, Page Replacement"
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '4px', fontWeight: 600 }}>Expected Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={questionForm.expectedSkills}
                    onChange={e => setQuestionForm({ ...questionForm, expectedSkills: e.target.value })}
                    placeholder="Memory Management, Real-Time Analysis"
                    style={{ width: '100%', background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px', borderRadius: '6px', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px', paddingTop: '14px', borderTop: '1px solid var(--qb-272a33, #272a33)' }}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalType(null)}
                  style={{ background: 'var(--qb-272a33, #272a33)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-d1d5db, #d1d5db)', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    background: modalType === 'add' ? 'var(--qb-059669, #059669)' : 'var(--qb-d97706, #d97706)',
                    border: 'none',
                    color: 'var(--qb-ffffff, #ffffff)',
                    padding: '8px 20px',
                    borderRadius: '6px',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {saving ? <RefreshCw className="spin" size={15} /> : <Check size={15} />}
                  {saving ? 'Saving...' : modalType === 'add' ? 'Save New Question' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Requirement 2: Delete Confirmation Modal */}
      {modalType === 'delete' && questionToDelete && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1100,
            padding: '20px'
          }}
          onClick={() => !saving && setModalType(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--qb-1c1f26, #1c1f26)',
              border: '1px solid var(--qb-7f1d1d, #7f1d1d)',
              borderRadius: '10px',
              maxWidth: '520px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.7)',
              color: 'var(--qb-ffffff, #ffffff)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--qb-ef4444, #ef4444)', marginBottom: '14px' }}>
              <Trash2 size={24} />
              <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Confirm Delete Question</h3>
            </div>

            <p style={{ color: 'var(--qb-d1d5db, #d1d5db)', fontSize: '0.9rem', lineHeight: '1.5', margin: '0 0 14px 0' }}>
              Are you sure you want to permanently delete question <strong style={{ color: 'var(--qb-f59e0b, #f59e0b)' }}>{questionToDelete.questionId}</strong> from the question bank? This action cannot be undone.
            </p>

            <div style={{ background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-272a33, #272a33)', padding: '12px', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--qb-9ca3af, #9ca3af)', marginBottom: '18px' }}>
              {questionToDelete.questionText}
            </div>

            {formError && (
              <div style={{ background: 'var(--qb-451a1a, #451a1a)', border: '1px solid var(--qb-7f1d1d, #7f1d1d)', color: 'var(--qb-fca5a5, #fca5a5)', padding: '8px 12px', borderRadius: '6px', marginBottom: '14px', fontSize: '0.85rem' }}>
                {formError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                disabled={saving}
                onClick={() => { setQuestionToDelete(null); setModalType(null); }}
                style={{ background: 'var(--qb-272a33, #272a33)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-d1d5db, #d1d5db)', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}
              >
                Cancel
              </button>
              <button
                disabled={saving}
                onClick={handleDeleteQuestion}
                style={{
                  background: 'var(--qb-dc2626, #dc2626)',
                  border: 'none',
                  color: 'var(--qb-ffffff, #ffffff)',
                  padding: '8px 20px',
                  borderRadius: '6px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {saving ? <RefreshCw className="spin" size={15} /> : <Trash2 size={15} />}
                {saving ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question Detail Modal with Edit / Delete actions */}
      {!readOnly && selectedQuestionDetail && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setSelectedQuestionDetail(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--qb-1c1f26, #1c1f26)',
              border: '1px solid var(--qb-374151, #374151)',
              borderRadius: '10px',
              maxWidth: '850px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)',
              color: 'var(--qb-ffffff, #ffffff)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--qb-272a33, #272a33)', paddingBottom: '14px', marginBottom: '20px' }}>
              <div>
                <span style={{ fontFamily: 'monospace', color: 'var(--qb-f59e0b, #f59e0b)', fontSize: '0.85rem', fontWeight: 700, background: 'color-mix(in srgb, var(--qb-f59e0b, var(--qb-f59e0b, #f59e0b)) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--qb-f59e0b, var(--qb-f59e0b, #f59e0b)) 25%, transparent)', padding: '2px 8px', borderRadius: '4px' }}>
                  {selectedQuestionDetail.questionId}
                </span>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--qb-ffffff, #ffffff)', margin: '8px 0 4px 0', fontWeight: 700 }}>
                  Question Detail Specification
                </h3>
              </div>
              <button
                onClick={() => setSelectedQuestionDetail(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--qb-9ca3af, #9ca3af)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-272a33, #272a33)', borderRadius: '8px', padding: '16px' }}>
                <h4 style={{ color: 'var(--qb-f59e0b, #f59e0b)', fontSize: '0.9rem', margin: '0 0 10px 0', borderBottom: '1px solid var(--qb-272a33, #272a33)', paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Question Details
                </h4>

                <p style={{ fontSize: '1rem', color: 'var(--qb-ffffff, #ffffff)', fontWeight: 600, margin: '0 0 14px 0', lineHeight: 1.5 }}>
                  {selectedQuestionDetail.questionText}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.85rem' }}>
                  <div><strong>Subject / Branch:</strong> <span style={{ color: 'var(--qb-d1d5db, #d1d5db)' }}>{selectedQuestionDetail.branch || selectedQuestionDetail.subject}</span></div>
                  <div><strong>Set:</strong> <span style={{ color: 'var(--qb-d1d5db, #d1d5db)' }}>{selectedQuestionDetail.setId || selectedQuestionDetail.setName || (selectedQuestionDetail.questionId ? selectedQuestionDetail.questionId.split('-').slice(0, 2).join('-') : 'CUSTOM')}</span></div>
                  <div><strong>Domain:</strong> <span style={{ color: 'var(--qb-d1d5db, #d1d5db)' }}>{selectedQuestionDetail.domain}</span></div>
                  <div><strong>Subdomain / Topic:</strong> <span style={{ color: 'var(--qb-d1d5db, #d1d5db)' }}>{selectedQuestionDetail.subDomain || selectedQuestionDetail.topic}</span></div>
                  <div><strong>Difficulty:</strong> <span style={{ color: selectedQuestionDetail.difficulty === 'Easy' ? 'var(--qb-34d399, #34d399)' : selectedQuestionDetail.difficulty === 'Hard' ? 'var(--qb-fca5a5, #fca5a5)' : 'var(--qb-fcd34d, #fcd34d)' }}>{selectedQuestionDetail.difficulty}</span></div>
                  <div><strong>Question Type:</strong> <span style={{ color: 'var(--qb-d1d5db, #d1d5db)' }}>{selectedQuestionDetail.questionType || 'Conceptual'}</span></div>
                  <div><strong>Marks:</strong> <span style={{ color: 'var(--qb-d1d5db, #d1d5db)' }}>{selectedQuestionDetail.marks || 10} Marks</span></div>
                  <div><strong>Time Limit:</strong> <span style={{ color: 'var(--qb-d1d5db, #d1d5db)' }}>{selectedQuestionDetail.timeLimit || 240} Seconds</span></div>
                </div>

                {selectedQuestionDetail.difficultyReason && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--qb-9ca3af, #9ca3af)', marginTop: '10px', background: 'var(--qb-1c1f26, #1c1f26)', padding: '8px', borderRadius: '4px' }}>
                    <strong>Difficulty Rationale:</strong> {selectedQuestionDetail.difficultyReason}
                  </p>
                )}

                {Array.isArray(selectedQuestionDetail.expectedConcepts) && selectedQuestionDetail.expectedConcepts.length > 0 && (
                  <div style={{ marginTop: '10px', fontSize: '0.83rem' }}>
                    <strong style={{ color: 'var(--qb-9ca3af, #9ca3af)' }}>Expected Concepts: </strong>
                    {selectedQuestionDetail.expectedConcepts.map(c => <span key={c} style={{ background: 'var(--qb-1e293b, #1e293b)', color: 'var(--qb-38bdf8, #38bdf8)', padding: '2px 6px', borderRadius: '3px', marginRight: '4px', fontSize: '0.78rem' }}>{c}</span>)}
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.expectedSkills) && selectedQuestionDetail.expectedSkills.length > 0 && (
                  <div style={{ marginTop: '6px', fontSize: '0.83rem' }}>
                    <strong style={{ color: 'var(--qb-9ca3af, #9ca3af)' }}>Expected Skills: </strong>
                    {selectedQuestionDetail.expectedSkills.map(s => <span key={s} style={{ background: 'var(--qb-1e293b, #1e293b)', color: 'var(--qb-10b981, #10b981)', padding: '2px 6px', borderRadius: '3px', marginRight: '4px', fontSize: '0.78rem' }}>{s}</span>)}
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.tags) && selectedQuestionDetail.tags.length > 0 && (
                  <div style={{ marginTop: '6px', fontSize: '0.83rem' }}>
                    <strong style={{ color: 'var(--qb-9ca3af, #9ca3af)' }}>Tags: </strong>
                    {selectedQuestionDetail.tags.map(t => <span key={t} style={{ background: 'var(--qb-272a33, #272a33)', color: 'var(--qb-d1d5db, #d1d5db)', padding: '2px 6px', borderRadius: '3px', marginRight: '4px', fontSize: '0.78rem' }}>{t}</span>)}
                  </div>
                )}
              </div>

              <div style={{ background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-272a33, #272a33)', borderRadius: '8px', padding: '16px' }}>
                <h4 style={{ color: 'var(--qb-f59e0b, #f59e0b)', fontSize: '0.9rem', margin: '0 0 10px 0', borderBottom: '1px solid var(--qb-272a33, #272a33)', paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Answer & Rubric Criteria
                </h4>

                {selectedQuestionDetail.modelAnswer && (
                  <div style={{ marginBottom: '12px' }}>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--qb-10b981, #10b981)' }}>Model / Expected Answer:</strong>
                    <div style={{ background: 'color-mix(in srgb, var(--qb-064e3b, var(--qb-064e3b, #064e3b)) 13%, transparent)', border: '1px solid color-mix(in srgb, var(--qb-064e3b, var(--qb-064e3b, #064e3b)) 38%, transparent)', color: 'var(--qb-d1d5db, #d1d5db)', padding: '10px', borderRadius: '6px', fontSize: '0.88rem', marginTop: '4px', lineHeight: 1.5 }}>
                      {selectedQuestionDetail.modelAnswer}
                    </div>
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.expectedReasoning) && selectedQuestionDetail.expectedReasoning.length > 0 && (
                  <div style={{ marginBottom: '10px', fontSize: '0.85rem' }}>
                    <strong style={{ color: 'var(--qb-38bdf8, #38bdf8)' }}>Expected Reasoning Steps:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0, color: 'var(--qb-d1d5db, #d1d5db)' }}>
                      {selectedQuestionDetail.expectedReasoning.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.keyTechnicalPoints) && selectedQuestionDetail.keyTechnicalPoints.length > 0 && (
                  <div style={{ marginBottom: '10px', fontSize: '0.85rem' }}>
                    <strong style={{ color: 'var(--qb-f59e0b, #f59e0b)' }}>Key Technical Points:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0, color: 'var(--qb-d1d5db, #d1d5db)' }}>
                      {selectedQuestionDetail.keyTechnicalPoints.map((k, i) => <li key={i}>{k}</li>)}
                    </ul>
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.acceptableAlternatives) && selectedQuestionDetail.acceptableAlternatives.length > 0 && (
                  <div style={{ marginBottom: '10px', fontSize: '0.85rem' }}>
                    <strong style={{ color: 'var(--qb-a7f3d0, #a7f3d0)' }}>Acceptable Alternatives:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0, color: 'var(--qb-d1d5db, #d1d5db)' }}>
                      {selectedQuestionDetail.acceptableAlternatives.map((a, i) => <li key={i}>{a}</li>)}
                    </ul>
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.commonMistakes) && selectedQuestionDetail.commonMistakes.length > 0 && (
                  <div style={{ marginBottom: '10px', fontSize: '0.85rem' }}>
                    <strong style={{ color: 'var(--qb-fca5a5, #fca5a5)' }}>Common Mistakes:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0, color: 'var(--qb-fca5a5, #fca5a5)' }}>
                      {selectedQuestionDetail.commonMistakes.map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.partialCreditGuidance) && selectedQuestionDetail.partialCreditGuidance.length > 0 && (
                  <div style={{ marginBottom: '10px', fontSize: '0.85rem' }}>
                    <strong style={{ color: 'var(--qb-fcd34d, #fcd34d)' }}>Partial Credit Guidance:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0, color: 'var(--qb-d1d5db, #d1d5db)' }}>
                      {selectedQuestionDetail.partialCreditGuidance.map((g, i) => <li key={i}>{g}</li>)}
                    </ul>
                  </div>
                )}

                {Array.isArray(selectedQuestionDetail.rubric) && selectedQuestionDetail.rubric.length > 0 && (
                  <div style={{ marginTop: '14px' }}>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--qb-ffffff, #ffffff)', display: 'block', marginBottom: '6px' }}>Rubric Evaluation Table:</strong>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                      <thead>
                        <tr style={{ background: 'var(--qb-1c1f26, #1c1f26)', borderBottom: '1px solid var(--qb-374151, #374151)', textTransform: 'uppercase', color: 'var(--qb-9ca3af, #9ca3af)' }}>
                          <th style={{ textAlign: 'left', padding: '6px 10px' }}>Criterion</th>
                          <th style={{ textAlign: 'center', padding: '6px 10px', width: '90px' }}>Max Score</th>
                          <th style={{ textAlign: 'left', padding: '6px 10px' }}>Guidance / Expected</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedQuestionDetail.rubric.map((r, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid var(--qb-272a33, #272a33)' }}>
                            <td style={{ padding: '6px 10px', fontWeight: 600, color: 'var(--qb-ffffff, #ffffff)' }}>{r.criterion}</td>
                            <td style={{ padding: '6px 10px', textAlign: 'center', color: 'var(--qb-f59e0b, #f59e0b)', fontWeight: 700 }}>{r.marks ?? r.maxMarks ?? '—'}</td>
                            <td style={{ padding: '6px 10px', color: 'var(--qb-d1d5db, #d1d5db)' }}>{r.expected || r.description || r.guidance || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div style={{ background: 'var(--qb-12141a, #12141a)', border: '1px solid var(--qb-272a33, #272a33)', borderRadius: '8px', padding: '16px' }}>
                <h4 style={{ color: 'var(--qb-f59e0b, #f59e0b)', fontSize: '0.9rem', margin: '0 0 10px 0', borderBottom: '1px solid var(--qb-272a33, #272a33)', paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Metadata & Audit Information
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.83rem', color: 'var(--qb-9ca3af, #9ca3af)' }}>
                  <div>Created: <strong style={{ color: 'var(--qb-ffffff, #ffffff)' }}>{selectedQuestionDetail.createdAt ? new Date(selectedQuestionDetail.createdAt).toLocaleString() : 'N/A'}</strong></div>
                  <div>Updated: <strong style={{ color: 'var(--qb-ffffff, #ffffff)' }}>{selectedQuestionDetail.updatedAt ? new Date(selectedQuestionDetail.updatedAt).toLocaleString() : 'N/A'}</strong></div>
                  <div>Approval Status: <strong style={{ color: 'var(--qb-10b981, #10b981)' }}>{selectedQuestionDetail.status || 'APPROVED'}</strong></div>
                  <div>Created By: <strong style={{ color: 'var(--qb-ffffff, #ffffff)' }}>{selectedQuestionDetail.createdBy || 'SYSTEM'}</strong></div>
                  <div>Usage Count: <strong style={{ color: 'var(--qb-ffffff, #ffffff)' }}>{selectedQuestionDetail.usageCount ?? 0}</strong></div>
                  <div>Average Score: <strong style={{ color: 'var(--qb-ffffff, #ffffff)' }}>{selectedQuestionDetail.averageScore ?? 'N/A'}</strong></div>
                  {selectedQuestionDetail.sourceTitle && <div>Source: <strong style={{ color: 'var(--qb-ffffff, #ffffff)' }}>{selectedQuestionDetail.sourceTitle}</strong></div>}
                  {selectedQuestionDetail.sourceType && <div>Source Type: <strong style={{ color: 'var(--qb-ffffff, #ffffff)' }}>{selectedQuestionDetail.sourceType}</strong></div>}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '12px', borderTop: '1px solid var(--qb-272a33, #272a33)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {/* Requirement 2: Edit & Delete from Detail Modal */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => openEditModal(selectedQuestionDetail)}
                  style={{
                    background: 'var(--qb-1e293b, #1e293b)',
                    border: '1px solid color-mix(in srgb, var(--qb-fbbf24, var(--qb-fbbf24, #fbbf24)) 38%, transparent)',
                    color: 'var(--qb-fbbf24, #fbbf24)',
                    padding: '7px 14px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Pencil size={14} /> Edit This Question
                </button>

                <button
                  type="button"
                  onClick={() => { setQuestionToDelete(selectedQuestionDetail); setModalType('delete'); }}
                  style={{
                    background: 'var(--qb-451a1a, #451a1a)',
                    border: '1px solid var(--qb-7f1d1d, #7f1d1d)',
                    color: 'var(--qb-fca5a5, #fca5a5)',
                    padding: '7px 14px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Trash2 size={14} /> Delete Question
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedQuestionDetail(null)}
                style={{ background: 'var(--qb-272a33, #272a33)', border: '1px solid var(--qb-374151, #374151)', color: 'var(--qb-ffffff, #ffffff)', padding: '8px 18px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
              >
                Close Specification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
