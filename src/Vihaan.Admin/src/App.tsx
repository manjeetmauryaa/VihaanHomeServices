
import { useState } from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Star,
  LogOut,
  LockKeyhole,
  Eye,
  EyeOff,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  BriefcaseBusiness,
} from 'lucide-react'
import './App.css'

const API = '/api'

type Booking = {
  id: number
  customerName: string
  customerPhoneNumber: string
  serviceName: string
  scheduledAt: string
  city: string
  addressLine: string
  price: number
  status: string
  professionalId: number | null
  professionalName: string | null
}

type Professional = {
  id: number
  fullName: string
  phoneNumber: string
  email: string | null
  profileImageUrl: string | null
  experienceYears: number
  isActive: boolean
}

type Service = {
  id: number
  name: string
  price: number
  categoryId: number
}


type ProfessionalBooking = {
  id: number
  customerId: number
  customerName: string
  customerPhoneNumber: string
  serviceId: number
  serviceName: string
  scheduledAt: string
  addressLine: string
  city: string
  postalCode: string
  price: number
  status: string
  assignedAt: string | null
  createdAt: string
}

type ProfessionalPerformance = {
  id: number
  fullName: string
  totalBookings: number
  completedBookings: number
  cancelledBookings: number
  pendingBookings: number
  totalEarnings: number
}
type ProfessionalReview = {
  id: number
  bookingId: number
  customerName: string
  professionalId: number
  professionalName: string
  serviceName: string
  rating: number
  comment: string | null
  createdAt: string
}

const statusNumbers: Record<string, number> = {
  Pending: 1,
  Confirmed: 2,
  Assigned: 3,
  InProgress: 4,
  Completed: 5,
  Cancelled: 6,
}

function App() {
  const [token, setToken] = useState<string | null>(null)
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)

  const [bookings, setBookings] = useState<Booking[]>([])
  const [reviews, setReviews] = useState<ProfessionalReview[]>([])
  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [professionalSearch, setProfessionalSearch] = useState('')
 const [professionalStatusFilter, setProfessionalStatusFilter] = useState('All')
 const [professionalServiceFilter, setProfessionalServiceFilter] = useState('All')
  const [services, setServices] = useState<Service[]>([])

const [selectedServices, setSelectedServices] =
  useState<Record<number, string>>({})

const [professionalServices, setProfessionalServices] =
  useState<Record<number, {
    serviceId: number
    serviceName: string
    isActive: boolean
  }[]>>({})

  const filteredProfessionals = professionals.filter(professional => {
  const search = professionalSearch.toLowerCase()

  const matchesSearch =
    professional.fullName.toLowerCase().includes(search) ||
    professional.phoneNumber.toLowerCase().includes(search)

  const matchesStatus =
    professionalStatusFilter === 'All' ||
    (professionalStatusFilter === 'Active' && professional.isActive) ||
    (professionalStatusFilter === 'Inactive' && !professional.isActive)

  const matchesService =
    professionalServiceFilter === 'All' ||
    professionalServices[professional.id]?.some(
      service =>
        service.serviceName === professionalServiceFilter &&
        service.isActive
    ) === true

  return matchesSearch && matchesStatus && matchesService
})

  const [professionalBookingHistory, setProfessionalBookingHistory] =
  useState<Record<number, ProfessionalBooking[]>>({})

const [showProfessionalHistory, setShowProfessionalHistory] =
  useState<Record<number, boolean>>({})

  const [professionalPerformance, setProfessionalPerformance] =
  useState<Record<number, ProfessionalPerformance>>({})

const [showProfessionalPerformance, setShowProfessionalPerformance] =
  useState<Record<number, boolean>>({})

  const [selectedProfessionals, setSelectedProfessionals] =
    useState<Record<number, string>>({})
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [actionMessage, setActionMessage] = useState('')
  

  const [showProfessionalForm, setShowProfessionalForm] = useState(false)
const [editingProfessionalId, setEditingProfessionalId] =
  useState<number | null>(null)

const [professionalForm, setProfessionalForm] = useState({
  fullName: '',
  phoneNumber: '',
  email: '',
  profileImageUrl: '',
  experienceYears: 0,
})

const [savingProfessional, setSavingProfessional] = useState(false)
  

  async function loadDashboard(accessToken: string) {
    setLoading(true)

    try {
      const [bookingResponse, professionalResponse,serviceResponse] = await Promise.all([
        fetch(`${API}/bookings/admin`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
        fetch(`${API}/professionals`, {
        headers: { Authorization: `Bearer ${accessToken}` },
}),
fetch(`${API}/services`, {
  headers: { Authorization: `Bearer ${accessToken}` },
}),
      ])

      if (bookingResponse.status === 401 || bookingResponse.status === 403) {
        setToken(null)
        setLoginError('Your session is invalid. Please log in again.')
        return
      }

      if (!bookingResponse.ok) {
        throw new Error('Unable to load bookings.')
      }
      if (!professionalResponse.ok) {
  throw new Error('Unable to load professionals.')
}

      if (!serviceResponse.ok) {
  throw new Error('Unable to load services.')
}

setServices(await serviceResponse.json())

      setBookings(await bookingResponse.json())
      setProfessionals(await professionalResponse.json())
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : 'Unable to load dashboard.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function loadReviews() {
  if (!token) return

  try {
    const response = await fetch(`${API}/reviews/admin`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('Unable to load reviews.')
    }

    const data: ProfessionalReview[] = await response.json()
    setReviews(data)
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : 'Unable to load reviews.'
    )
  }
}

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoginError('')
    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Invalid username or password.')
      }

      setToken(data.accessToken)
      await loadDashboard(data.accessToken)
      setPassword('')
    } catch (error) {
      setLoginError(
        error instanceof Error ? error.message : 'Login failed.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(bookingId: number, status: string) {
    if (!token) return

    try {
      const response = await fetch(`${API}/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: statusNumbers[status] }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update booking.')
      }

      setActionMessage(`Booking #${bookingId} updated successfully.`)
      await loadDashboard(token)
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : 'Update failed.',
      )
    }
  }

  async function assignProfessional(bookingId: number) {
    if (!token) return

    const professionalId = Number(selectedProfessionals[bookingId])

    if (!professionalId) {
      setActionMessage('Please select a professional first.')
      return
    }

    try {
      const response = await fetch(
        `${API}/bookings/${bookingId}/assign-professional`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ professionalId }),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to assign professional.')
      }

      setActionMessage('Professional assigned successfully.')
      await loadDashboard(token)
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : 'Assignment failed.',
      )
    }
  }

  async function saveProfessional(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault()

  if (!token) return

  setSavingProfessional(true)

  try {
    const url = editingProfessionalId
      ? `${API}/professionals/${editingProfessionalId}`
      : `${API}/professionals`

    const response = await fetch(url, {
      method: editingProfessionalId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...professionalForm,
        email: professionalForm.email || null,
        profileImageUrl: professionalForm.profileImageUrl || null,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to save professional.')
    }

    setActionMessage(
      editingProfessionalId
        ? 'Professional updated successfully.'
        : 'Professional added successfully.'
    )

    setShowProfessionalForm(false)
    setEditingProfessionalId(null)

    setProfessionalForm({
      fullName: '',
      phoneNumber: '',
      email: '',
      profileImageUrl: '',
      experienceYears: 0,
    })

    await loadDashboard(token)
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : 'Unable to save professional.'
    )
  } finally {
    setSavingProfessional(false)
  }
}

function editProfessional(professional: Professional) {
  setEditingProfessionalId(professional.id)

  setProfessionalForm({
    fullName: professional.fullName,
    phoneNumber: professional.phoneNumber,
    email: professional.email || '',
    profileImageUrl: professional.profileImageUrl || '',
    experienceYears: professional.experienceYears,
  })

  setShowProfessionalForm(true)
}


async function loadProfessionalServices(professionalId: number) {
  if (!token) return

  try {
    const response = await fetch(
      `${API}/professionals/${professionalId}/services`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Unable to load professional services.')
    }

    const data = await response.json()

    setProfessionalServices(previous => ({
      ...previous,
      [professionalId]: data,
    }))
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : 'Unable to load services.'
    )
  }
}


async function loadProfessionalPerformance(professionalId: number) {
  if (!token) return

  try {
    const response = await fetch(
      `${API}/professionals/${professionalId}/performance`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Unable to load professional performance.')
    }

    const data: ProfessionalPerformance = await response.json()

    setProfessionalPerformance(previous => ({
      ...previous,
      [professionalId]: data,
    }))

    setShowProfessionalPerformance(previous => ({
      ...previous,
      [professionalId]: true,
    }))

    setActionMessage('Professional performance loaded successfully.')
  } catch (error) {
    setActionMessage(
      error instanceof Error
        ? error.message
        : 'Unable to load professional performance.'
    )
  }
}


async function loadProfessionalBookingHistory(professionalId: number) {
  if (!token) return

  try {
    const response = await fetch(
      `${API}/bookings/admin/professional/${professionalId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Unable to load professional booking history.')
    }

    const data: ProfessionalBooking[] = await response.json()

    setProfessionalBookingHistory(previous => ({
      ...previous,
      [professionalId]: data,
    }))

    setShowProfessionalHistory(previous => ({
      ...previous,
      [professionalId]: true,
    }))

    setActionMessage('Booking history loaded successfully.')
  } catch (error) {
    setActionMessage(
      error instanceof Error
        ? error.message
        : 'Unable to load booking history.'
    )
  }
}


async function assignService(professionalId: number) {
  if (!token) return

  const serviceId = selectedServices[professionalId]

  if (!serviceId) {
    setActionMessage('Please select a service first.')
    return
  }

  try {
    const response = await fetch(
      `${API}/professionals/${professionalId}/services/${serviceId}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Unable to assign service.')
    }

    setActionMessage('Service assigned successfully.')
    await loadProfessionalServices(professionalId)
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : 'Service assignment failed.'
    )
  }
}

async function toggleProfessionalServiceStatus(
  professionalId: number,
  serviceId: number,
  isActive: boolean
) {
  if (!token) return

  try {
    const response = await fetch(
      `${API}/professionals/${professionalId}/services/${serviceId}/active-status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(isActive),
      }
    )

    if (!response.ok) {
      throw new Error('Unable to update service status.')
    }

    setActionMessage('Service status updated successfully.')
    await loadProfessionalServices(professionalId)
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : 'Service status update failed.'
    )
  }
}

async function toggleProfessionalStatus(professional: Professional) {
  if (!token) return

  const newStatus = !professional.isActive

  try {
    const response = await fetch(
      `${API}/professionals/${professional.id}/active-status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newStatus),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update professional.')
    }

    setActionMessage(data.message)
    await loadDashboard(token)
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : 'Status update failed.'
    )
  }
}


  function logout() {
    setToken(null)
    setBookings([])
    setProfessionals([])
    setPassword('')
    setActionMessage('')
  }

  const pending = bookings.filter(b => b.status === 'Pending').length
  const confirmed = bookings.filter(b => b.status === 'Confirmed').length
  const completed = bookings.filter(b => b.status === 'Completed').length

  if (!token) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="brand-mark">V</div>
          <h1>Vihaan</h1>
          <p className="login-subtitle">HOME SERVICES ADMIN</p>

          <div className="login-heading">
            <h2>Welcome Back</h2>
            <p>Sign in to manage your services</p>
          </div>

          <form onSubmit={handleLogin}>
            <label>Username</label>
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />

            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {loginError && <p className="error-message">{loginError}</p>}

            <button className="login-button" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="login-footer">
            Secure Administration Portal
            <LockKeyhole size={14} />
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark small">V</div>
          <div>
            <h2>Vihaan</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <button
          className={`nav-item ${activeMenu === 'Dashboard' ? 'active' : ''}`}
          onClick={() => setActiveMenu('Dashboard')}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          className={`nav-item ${activeMenu === 'Bookings' ? 'active' : ''}`}
          onClick={() => setActiveMenu('Bookings')}
        >
          <CalendarDays size={19} />
          Bookings
        </button>

        <button
          className={`nav-item ${activeMenu === 'Professionals' ? 'active' : ''}`}
          onClick={() => setActiveMenu('Professionals')}
        >
          <Users size={19} />
          Professionals
        </button>

        <button
  className={`nav-item ${activeMenu === 'Reviews' ? 'active' : ''}`}
  onClick={() => {
    setActiveMenu('Reviews')
    void loadReviews()
  }}
>
  <Star size={19} />
  Reviews
</button>

        <div className="sidebar-bottom">
          <button className="nav-item logout-button" onClick={logout}>
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{activeMenu}</h2>
            <p>Welcome to Vihaan Home Services</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Super Admin</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          {actionMessage && (
            <div className="action-message">
              {actionMessage}
              <button onClick={() => setActionMessage('')}>×</button>
            </div>
          )}

          {activeMenu === 'Dashboard' && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Dashboard Overview</h1>
                  <p>Monitor your home service operations</p>
                </div>
                <button
                  className="refresh-button"
                  onClick={() => loadDashboard(token)}
                >
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon navy">
                    <CalendarDays />
                  </div>
                  <div>
                    <span>Total Bookings</span>
                    <strong>{bookings.length}</strong>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">
                    <Clock />
                  </div>
                  <div>
                    <span>Pending Bookings</span>
                    <strong>{pending}</strong>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">
                    <CheckCircle />
                  </div>
                  <div>
                    <span>Confirmed Bookings</span>
                    <strong>{confirmed}</strong>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">
                    <BriefcaseBusiness />
                  </div>
                  <div>
                    <span>Completed Bookings</span>
                    <strong>{completed}</strong>
                  </div>
                </div>
              </div>

              <BookingTable
                bookings={bookings}
                professionals={professionals}
                selectedProfessionals={selectedProfessionals}
                setSelectedProfessionals={setSelectedProfessionals}
                assignProfessional={assignProfessional}
                updateStatus={updateStatus}
                loading={loading}
              />
            </>
          )}

          {activeMenu === 'Bookings' && (
            <>
              <div className="page-heading">
                <div>
                  <h1>All Bookings</h1>
                  <p>Manage customer service requests</p>
                </div>
                <button
                  className="refresh-button"
                  onClick={() => loadDashboard(token)}
                >
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>
              <BookingTable
                bookings={bookings}
                professionals={professionals}
                selectedProfessionals={selectedProfessionals}
                setSelectedProfessionals={setSelectedProfessionals}
                assignProfessional={assignProfessional}
                updateStatus={updateStatus}
                loading={loading}
              />
            </>
          )}

          {activeMenu === 'Professionals' && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Professionals</h1>
                  <p>Active service professionals</p>
                  <button
  className="refresh-button"
  onClick={() => {
    setEditingProfessionalId(null)
    setProfessionalForm({
      fullName: '',
      phoneNumber: '',
      email: '',
      profileImageUrl: '',
      experienceYears: 0,
    })
    setShowProfessionalForm(true)
  }}
>
  + Add Professional
</button>
                </div>
                <button
                  className="refresh-button"
                  onClick={() => loadDashboard(token)}
                >
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>
              <div className="professional-filters">
  <input
    type="text"
    placeholder="Search by name or phone..."
    value={professionalSearch}
    onChange={e => setProfessionalSearch(e.target.value)}
  />

  <select
    value={professionalStatusFilter}
    onChange={e => setProfessionalStatusFilter(e.target.value)}
  >
    <option value="All">All Professionals</option>
    <option value="Active">Active</option>
    <option value="Inactive">Inactive</option>
  </select>

  <select
    value={professionalServiceFilter}
    onChange={e => setProfessionalServiceFilter(e.target.value)}
  >
    <option value="All">All Services</option>
    {services.map(service => (
      <option key={service.id} value={service.name}>
        {service.name}
      </option>
    ))}
  </select>
</div>
              {showProfessionalForm && (
  <section className="table-card">
    <div className="table-heading">
      <h2>
        {editingProfessionalId ? 'Edit Professional' : 'Add Professional'}
      </h2>
      <button
        onClick={() => setShowProfessionalForm(false)}
      >
        Cancel
      </button>
    </div>

    <form onSubmit={saveProfessional}>
      <label>Full Name</label>
      <input
        value={professionalForm.fullName}
        onChange={e => setProfessionalForm({
          ...professionalForm,
          fullName: e.target.value,
        })}
        required
      />

      <label>Phone Number</label>
      <input
        value={professionalForm.phoneNumber}
        onChange={e => setProfessionalForm({
          ...professionalForm,
          phoneNumber: e.target.value,
        })}
        required
      />

      <label>Email</label>
      <input
        type="email"
        value={professionalForm.email}
        onChange={e => setProfessionalForm({
          ...professionalForm,
          email: e.target.value,
        })}
      />

      <label>Profile Image URL</label>
      <input
        value={professionalForm.profileImageUrl}
        onChange={e => setProfessionalForm({
          ...professionalForm,
          profileImageUrl: e.target.value,
        })}
      />

      <label>Experience (Years)</label>
      <input
        type="number"
        min="0"
        value={professionalForm.experienceYears}
        onChange={e => setProfessionalForm({
          ...professionalForm,
          experienceYears: Number(e.target.value),
        })}
      />

      <button type="submit" disabled={savingProfessional}>
        {savingProfessional ? 'Saving...' : 'Save Professional'}
      </button>
    </form>
  </section>
)}

              
<div className="professional-grid">
  {filteredProfessionals.map(professional => (
    <div className="professional-card" key={professional.id}>
      <div className="professional-avatar">
        {professional.fullName.charAt(0)}
        
      </div>

      <h3>{professional.fullName}</h3>
      {(() => {
  const professionalReviews = reviews.filter(
    review => review.professionalId === professional.id
  )

  const averageRating = professionalReviews.length
    ? professionalReviews.reduce(
        (sum, review) => sum + review.rating, 0
      ) / professionalReviews.length
    : 0

  return (
    <div className="professional-rating">
      <span className="review-stars">
        {'★'.repeat(Math.round(averageRating))}
        {'☆'.repeat(5 - Math.round(averageRating))}
      </span>

      <strong>{averageRating.toFixed(1)}</strong>
      <small>({professionalReviews.length} reviews)</small>
    </div>
  )
})()}
      <p>{professional.phoneNumber}</p>
      <p>{professional.email || 'No email provided'}</p>
      <p>{professional.experienceYears} years experience</p>

      <span className={professional.isActive ? 'active-status' : 'inactive-status'}>
        {professional.isActive ? 'Active' : 'Inactive'}
      </span>

      <div className="action-buttons">
        <button
          type="button"
          onClick={() => editProfessional(professional)}
        >
          Edit
        </button>

        <button
          type="button"
          onClick={() => toggleProfessionalStatus(professional)}
        >
          {professional.isActive ? 'Deactivate' : 'Activate'}
        </button>

        <button
          type="button"
          onClick={() => loadProfessionalServices(professional.id)}
        >
          Manage Services
        </button>
        <button
  type="button"
  onClick={() => loadProfessionalBookingHistory(professional.id)}
>
  View Booking History
</button>
<button
  type="button"
  onClick={() => loadProfessionalPerformance(professional.id)}
>
  View Performance
</button>
      </div>

      {professionalServices[professional.id] && (
        <div className="professional-services">
          <h4>Assign Services</h4>

          <select
            value={selectedServices[professional.id] || ''}
            onChange={e =>
              setSelectedServices(previous => ({
                ...previous,
                [professional.id]: e.target.value,
              }))
            }
          >
            <option value="">Select a service</option>

            {services.map(service => (
              <option key={service.id} value={service.id}>
                {service.name} - ₹{service.price}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => assignService(professional.id)}
          >
            Assign Service
          </button>

          <h4>Assigned Services</h4>

          {professionalServices[professional.id].length === 0 ? (
            <p>No services assigned yet.</p>
          ) : (
            professionalServices[professional.id].map(item => (
              <div key={item.serviceId} className="assigned-service">
                <span>
                  {item.serviceName} - {item.isActive ? 'Active' : 'Inactive'}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    toggleProfessionalServiceStatus(
                      professional.id,
                      item.serviceId,
                      !item.isActive
                    )
                  }
                >
                  {item.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {showProfessionalHistory[professional.id] && (
        <div className="professional-services">
          <h4>Booking History</h4>

          {professionalBookingHistory[professional.id]?.length === 0 ? (
            <p>No bookings found for this professional.</p>
          ) : (
            professionalBookingHistory[professional.id]?.map(booking => (
              <div key={booking.id} className="assigned-service">
                <div>
                  <strong>Booking #{booking.id}</strong>
                  <p>{booking.customerName}</p>
                  <p>{booking.customerPhoneNumber}</p>
                  <p>{booking.serviceName}</p>
                  <p>
                    {new Date(booking.scheduledAt).toLocaleString()}
                  </p>
                  <p>{booking.city}</p>
                  <p>₹{booking.price}</p>
                  <p>Status: {booking.status}</p>
                </div>
              </div>
            ))
          )}

          <button
            type="button"
            onClick={() =>
              setShowProfessionalHistory(previous => ({
                ...previous,
                [professional.id]: false,
              }))
            }
          >
            Close History
          </button>
        </div>
      )}
    
{showProfessionalPerformance[professional.id] && (
  <div className="professional-services">
    <h4>Professional Performance</h4>

    {professionalPerformance[professional.id] && (
      <>
        <p>
          Total Bookings: <strong>
            {professionalPerformance[professional.id].totalBookings}
          </strong>
        </p>

        <p>
          Completed: <strong>
            {professionalPerformance[professional.id].completedBookings}
          </strong>
        </p>

        <p>
          Cancelled: <strong>
            {professionalPerformance[professional.id].cancelledBookings}
          </strong>
        </p>

        <p>
          Pending / Confirmed: <strong>
            {professionalPerformance[professional.id].pendingBookings}
          </strong>
        </p>

        <p>
          Total Earnings: <strong>
            ₹{professionalPerformance[professional.id].totalEarnings}
          </strong>
        </p>
      </>
    )}

    <button
      type="button"
      onClick={() =>
        setShowProfessionalPerformance(previous => ({
          ...previous,
          [professional.id]: false,
        }))
      }
    >
      Close Performance
    </button>
  </div>
)}


 </div>
  ))}



  {professionals.length === 0 && (
    <p>No professionals found.</p>
  )}
</div>

            </>
          )}
        </div>

        {activeMenu === 'Reviews' && (
  <section className="content-section">
    <div className="table-heading">
      <div>
        <h2>Customer Reviews</h2>
        <p>Ratings and feedback from completed bookings</p>
      </div>

      <button
        className="secondary-button"
        onClick={() => void loadReviews()}
      >
        <RefreshCw size={16} />
        Refresh
      </button>
    </div>

    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Reviews</h3>
        <strong>{reviews.length}</strong>
      </div>

      <div className="stat-card">
        <h3>Average Rating</h3>
        <strong>
          {reviews.length
            ? (
                reviews.reduce((sum, review) => sum + review.rating, 0) /
                reviews.length
              ).toFixed(1)
            : '0.0'}{' '}
          / 5
        </strong>
      </div>
    </div>

    <div className="table-card">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Booking</th>
              <th>Customer</th>
              <th>Professional</th>
              <th>Service</th>
              <th>Rating</th>
              <th>Review</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {reviews.length === 0 ? (
              <tr>
                <td colSpan={7}>No reviews found.</td>
              </tr>
            ) : (
              reviews.map(review => (
                <tr key={review.id}>
                  <td>#{review.bookingId}</td>
                  <td>{review.customerName}</td>
                  <td>{review.professionalName}</td>
                  <td>{review.serviceName}</td>
                  <td>
                    <span className="review-stars">
                      {'★'.repeat(review.rating)}
                      {'☆'.repeat(5 - review.rating)}
                    </span>
                    {' '}
                    {review.rating}/5
                  </td>
                  <td>{review.comment || 'No comment'}</td>
                  <td>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  </section>
)}
      </main>
    </div>
  )
}

type BookingTableProps = {
  bookings: Booking[]
  professionals: Professional[]
  selectedProfessionals: Record<number, string>
  setSelectedProfessionals: React.Dispatch<
    React.SetStateAction<Record<number, string>>
  >
  assignProfessional: (id: number) => void
  updateStatus: (id: number, status: string) => void
  loading: boolean
}

function BookingTable({
  bookings,
  professionals,
  selectedProfessionals,
  setSelectedProfessionals,
  assignProfessional,
  updateStatus,
  loading,
}: BookingTableProps) {
    const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  const totalPages = Math.ceil(bookings.length / pageSize)

  const paginatedBookings = bookings.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )
  return (
    <section className="table-card">
      <div className="table-heading">
        <div>
          <h2>Recent Bookings</h2>
          <p>Customer booking requests and assignments</p>
        </div>
        <span className="record-count">{bookings.length} Records</span>
      </div>

      {loading ? (
        <div className="empty-state">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">No bookings found.</div>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>BOOKING</th>
                <th>CUSTOMER</th>
                <th>SERVICE</th>
                <th>SCHEDULE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>PROFESSIONAL</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.map(booking => (
                <tr key={booking.id}>
                  <td><strong>#{booking.id}</strong></td>
                  <td>
                    <strong>{booking.customerName}</strong>
                    <small>{booking.customerPhoneNumber}</small>
                  </td>
                  <td>{booking.serviceName}</td>
                  <td>{new Date(booking.scheduledAt).toLocaleString()}</td>
                  <td>₹{booking.price}</td>
                  <td>
                    <span className={`status-badge ${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    {booking.professionalName || (
                      <span className="unassigned">Not assigned</span>
                    )}
                    {booking.status === 'Confirmed' && (
                      <div className="assign-controls">
                        <select
                          value={selectedProfessionals[booking.id] || ''}
                          onChange={e =>
                            setSelectedProfessionals(previous => ({
                              ...previous,
                              [booking.id]: e.target.value,
                            }))
                          }
                        >
                          <option value="">Select</option>
                          {professionals.map(professional => (
                            <option
                              key={professional.id}
                              value={professional.id}
                            >
                              {professional.fullName}
                            </option>
                          ))}
                        </select>
                        <button onClick={() => assignProfessional(booking.id)}>
                          Assign
                        </button>
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      {booking.status === 'Pending' && (
                        <button
                          className="confirm-action"
                          title="Confirm booking"
                          onClick={() => updateStatus(booking.id, 'Confirmed')}
                        >
                          <CheckCircle size={17} />
                        </button>
                      )}
                      {['Pending', 'Confirmed', 'Assigned'].includes(booking.status) && (
                        <button
                          className="cancel-action"
                          title="Cancel booking"
                          onClick={() => {
                            if (window.confirm(`Cancel booking #${booking.id}?`)) {
                              updateStatus(booking.id, 'Cancelled')
                            }
                          }}
                        >
                          <XCircle size={17} />
                        </button>
                      )}
                      {booking.status === 'Assigned' && (
                        <button
                          className="confirm-action"
                          title="Mark service in progress"
                          onClick={() => updateStatus(booking.id, 'InProgress')}
                        >
                          Start
                        </button>
                      )}
                      {booking.status === 'InProgress' && (
                        <button
                          className="confirm-action"
                          title="Complete service"
                          onClick={() => updateStatus(booking.id, 'Completed')}
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
                </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="pagination">
          <span>
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, bookings.length)} of {bookings.length}
          </span>

          <div className="pagination-buttons">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(previous => previous - 1)}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(page => (
              <button
                key={page}
                className={currentPage === page ? 'active-page' : ''}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(previous => previous + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default App
