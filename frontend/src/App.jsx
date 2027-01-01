
import { useEffect, useState } from 'react'
import './App.css'
import ReactMarkdown from 'react-markdown'
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  // PROFILE & SETTINGS
  const [profileName, setProfileName] = useState(() => localStorage.getItem('studenthub_profile_name') || 'Student')
  const [profileEmail, setProfileEmail] = useState(() => localStorage.getItem('studenthub_profile_email') || '')
  const [appTheme, setAppTheme] = useState(() => localStorage.getItem('studenthub_theme') || 'dark')
  const [profileSaved, setProfileSaved] = useState(false)

  useEffect(() => {
    localStorage.setItem('studenthub_theme', appTheme)
  }, [appTheme])

  function saveProfile() {
    localStorage.setItem('studenthub_profile_name', profileName.trim() || 'Student')
    localStorage.setItem('studenthub_profile_email', profileEmail.trim())
    setProfileName(profileName.trim() || 'Student')
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 2500)
  }

  const [focusTime, setFocusTime] = useState(25 * 60)
const [isRunning, setIsRunning] = useState(false)
const [sessionType, setSessionType] = useState('Study')
const [completedSessions, setCompletedSessions] = useState(0)

useEffect(() => {
  if (!isRunning) return

  if (focusTime <= 0) {
    setIsRunning(false)
    setCompletedSessions(prev => prev + 1)
    addNotification(`${sessionType} session completed!`)
    return
  }

  const timer = setTimeout(() => {
    setFocusTime(prev => Math.max(0, prev - 1))
  }, 1000)

  return () => clearTimeout(timer)
}, [isRunning, focusTime, sessionType])
  // TASKS
  const [tasks, setTasks] = useState(() => {
    try {
      
      return JSON.parse(localStorage.getItem('studenthub_tasks')) || [
        'Complete Python assignment',
        'Revise Mathematics',
        'Read Data Science notes'
      ]
    } catch {
      return []
    }
  })
  // SMART NOTIFICATION STATES
const [notifications, setNotifications] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem('studenthub_notifications')
    ) || []
  } catch {
    return []
  }
})

const [showNotifications, setShowNotifications] = useState(false)

// SAVE NOTIFICATIONS
useEffect(() => {
  localStorage.setItem(
    'studenthub_notifications',
    JSON.stringify(notifications)
  )
}, [notifications])

// NOTIFICATION FUNCTIONS
function addNotification(message) {
  const notification = {
    id: Date.now(),
    message,
    time: new Date().toLocaleString(),
    read: false
  }
  setNotifications(prev => [notification, ...prev])
}

function markAllRead() {
  setNotifications(prev =>
    prev.map(item => ({ ...item, read: true }))
  )
}

function clearNotifications() {
  setNotifications([])
}
  
  const [activePage, setActivePage] = useState('Dashboard')
  // AI STUDY ASSISTANT
const [aiPrompt, setAiPrompt] = useState('')
const [aiMessages, setAiMessages] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem('studenthub_ai_messages')
    ) || []
  } catch {
    return []
  }
})
useEffect(() => {
  localStorage.setItem(
    'studenthub_ai_messages',
    JSON.stringify(aiMessages)
  )
}, [aiMessages])
const [aiLoading, setAiLoading] = useState(false)
// AI QUIZ GENERATOR STATES
const [quizTopic, setQuizTopic] = useState('')
const [quizNumber, setQuizNumber] = useState(5)
const [quizQuestions, setQuizQuestions] = useState([])
const [quizAnswers, setQuizAnswers] = useState({})
const [quizSubmitted, setQuizSubmitted] = useState(false)
const [quizLoading, setQuizLoading] = useState(false)
// AI CHAT HISTORY
const [aiChats, setAiChats] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem('studenthub_ai_chats')
    ) || []
  } catch {
    return []
  }
})

const [activeChatId, setActiveChatId] = useState(
  () => Date.now().toString()
)

  // BACKEND CONNECTION
  const [backendStatus, setBackendStatus] = useState('Checking...')

  useEffect(() => {
    fetch(`${API_URL}/`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Backend request failed')
        }
        return response.json()
      })
      .then(data => {
        setBackendStatus(data.status === 'Running' ? 'Connected' : 'Unexpected response')
      })
      .catch(() => {
        setBackendStatus('Disconnected')
      })
  }, [])

  const [completedTasks, setCompletedTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('studenthub_completed')) || []
    } catch {
      return []
    }
  })

  const [newTask, setNewTask] = useState('')

  // NOTES
  const [notes, setNotes] = useState([])
  const fetchNotes = async () => {
    try {
      const response = await fetch(`${API_URL}/notes`)
      if (!response.ok) {
        throw new Error('Notes request failed')
      }
      const data = await response.json()
      setNotes(data)
    } catch (error) {
      console.error('Notes load error:', error)
      setBackendStatus('Disconnected')
    }
  }

useEffect(() => {
  fetchNotes()
}, [])
  const [noteTitle, setNoteTitle] = useState('')
  const [noteContent, setNoteContent] = useState('')

  // TIMETABLE
 // TIMETABLE
const [timetable, setTimetable] = useState([])

async function fetchTimetable() {
  try {
    const response = await fetch(`${API_URL}/timetable`)

    if (!response.ok) {
      throw new Error('Timetable load failed')
    }

    const data = await response.json()
    setTimetable(data)
  } catch (error) {
    console.error('Timetable load error:', error)
    alert('Timetable load nahi hua. Backend check karo.')
  }
}

useEffect(() => {
  fetchTimetable()
}, [])

  const [subject, setSubject] = useState('')
  const [classTime, setClassTime] = useState('')
  const [room, setRoom] = useState('')
  const [classDay, setClassDay] = useState('Monday')

  // ATTENDANCE
const [attendance, setAttendance] = useState([])

const [attendanceSubject, setAttendanceSubject] = useState('')

async function fetchAttendance() {
  try {
    const response = await fetch(`${API_URL}/attendance`)

    if (!response.ok) {
      throw new Error('Attendance load failed')
    }

    const data = await response.json()

    const grouped = data.reduce((result, record) => {
      let item = result.find(
        subject => subject.subject === record.subject
      )

      if (!item) {
        item = {
          id: record.subject,
          subject: record.subject,
          records: []
        }
        result.push(item)
      }

      item.records.push({
        id: record.id,
        date: record.date,
        status: record.status
      })

      return result
    }, [])

    setAttendance(grouped)
  } catch (error) {
    console.error('Attendance load error:', error)
    alert('Attendance load nahi hui. Backend check karo.')
  }
}

useEffect(() => {
  fetchAttendance()
}, [])
  // SAVE DATA
  useEffect(() => {
    localStorage.setItem('studenthub_tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('studenthub_completed', JSON.stringify(completedTasks))
  }, [completedTasks])

  
 
  // TASK FUNCTIONS
  function addTask() {
  if (!newTask.trim()) return

  const taskName = newTask.trim()

  setTasks(prev => [...prev, taskName])

  addNotification(`New task added: ${taskName}`)

  setNewTask('')
}

  function toggleTask(index) {
    if (completedTasks.includes(index)) {
      setCompletedTasks(completedTasks.filter(i => i !== index))
    } else {
      setCompletedTasks([...completedTasks, index])
    }
  }

  function deleteTask(index) {
    setTasks(tasks.filter((_, i) => i !== index))
    setCompletedTasks(
      completedTasks
        .filter(i => i !== index)
        .map(i => i > index ? i - 1 : i)
    )
  }

  // NOTES FUNCTIONS
  async function addNote() {
    if (!noteTitle.trim() || !noteContent.trim()) return

    try {
      const params = new URLSearchParams({
        title: noteTitle.trim(),
        content: noteContent.trim()
      })

      const response = await fetch(`${API_URL}/notes?${params.toString()}`, {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error('Note save request failed')
      }

      await fetchNotes()
      setNoteTitle('')
      setNoteContent('')
    } catch (error) {
      console.error('Note save error:', error)
      alert('Note save nahi hua. Backend server check karo.')
    }
  }

  async function deleteNote(id) {
    try {
      const response = await fetch(`${API_URL}/notes/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Note delete request failed')
      }

      await fetchNotes()
    } catch (error) {
      console.error('Note delete error:', error)
      alert('Note delete nahi hua. Backend server check karo.')
    }
  }

  // TIMETABLE FUNCTIONS
  // TIMETABLE FUNCTIONS
async function addClass() {
  if (!subject.trim() || !classTime || !room.trim()) return

  try {
    const params = new URLSearchParams({
      subject: subject.trim(),
      day: classDay,
      time: classTime,
      room: room.trim()
    })

    const response = await fetch(`${API_URL}/timetable?${params}`, {
      method: 'POST'
    })

    if (!response.ok) {
      throw new Error('Class save failed')
    }

    await fetchTimetable()

    setSubject('')
    setClassTime('')
    setRoom('')
  } catch (error) {
    console.error('Class save error:', error)
    alert('Class save nahi hui. Backend check karo.')
  }
}

async function deleteClass(id) {
  try {
    const response = await fetch(`${API_URL}/timetable/${id}`, {
      method: 'DELETE'
    })

    if (!response.ok) {
      throw new Error('Class delete failed')
    }

    await fetchTimetable()
  } catch (error) {
    console.error('Class delete error:', error)
    alert('Class delete nahi hui.')
  }
}

  // ATTENDANCE FUNCTIONS
  // ATTENDANCE FUNCTIONS
function addAttendanceSubject() {
  if (!attendanceSubject.trim()) return

  const alreadyExists = attendance.some(
    item => item.subject.toLowerCase() === attendanceSubject.trim().toLowerCase()
  )

  if (alreadyExists) return

  setAttendance([
    ...attendance,
    {
      id: attendanceSubject.trim(),
      subject: attendanceSubject.trim(),
      records: []
    }
  ])

  setAttendanceSubject('')
}

async function markAttendance(id, status) {
  const item = attendance.find(subject => subject.id === id)
  if (!item) return

  try {
    const params = new URLSearchParams({
      subject: item.subject,
      date: new Date().toLocaleDateString('en-CA'),
      status
    })

    const response = await fetch(`${API_URL}/attendance?${params}`, {
      method: 'POST'
    })

    if (!response.ok) {
      throw new Error('Attendance save failed')
    }

    await fetchAttendance()
  } catch (error) {
    console.error('Attendance save error:', error)
    alert('Attendance save nahi hui.')
  }
}

async function deleteAttendanceSubject(id) {
  try {
    const subject = attendance.find(item => item.id === id)
    if (!subject) return

    const response = await fetch(
      `${API_URL}/attendance/${encodeURIComponent(subject.subject)}`,
      { method: 'DELETE' }
    )

    if (!response.ok) {
      throw new Error('Attendance delete failed')
    }

    await fetchAttendance()
  } catch (error) {
    console.error('Attendance delete error:', error)
    alert('Attendance delete nahi hui.')
  }
}
// SAVE AI CHAT HISTORY
useEffect(() => {
  localStorage.setItem(
    'studenthub_ai_chats',
    JSON.stringify(aiChats)
  )
}, [aiChats])

function saveCurrentChat(messages) {
  if (messages.length === 0) return

  setAiChats(prev => {
    const existing = prev.find(
      chat => chat.id === activeChatId
    )

    const title =
      messages.find(msg => msg.role === 'user')?.text
        ?.slice(0, 35) || 'New Chat'

    const updatedChat = {
      id: activeChatId,
      title,
      messages
    }

    if (existing) {
      return prev.map(chat =>
        chat.id === activeChatId ? updatedChat : chat
      )
    }

    return [...prev, updatedChat]
  })
}
// RENAME AI CHAT
function renameChat(chatId, newTitle) {
  if (!newTitle.trim()) return

  setAiChats(prev =>
    prev.map(chat =>
      chat.id === chatId
        ? { ...chat, title: newTitle.trim() }
        : chat
    )
  )
}
// AI ASSISTANT FUNCTION
// AI ASSISTANT FUNCTION
async function askAI() {
  if (!aiPrompt.trim() || aiLoading) return

  const question = aiPrompt.trim()

  const userMessage = {
    role: 'user',
    text: question
  }

  const updatedMessages = [...aiMessages, userMessage]

  setAiMessages(updatedMessages)
  saveCurrentChat(updatedMessages)

  setAiPrompt('')
  setAiLoading(true)

  try {
    const params = new URLSearchParams({
      prompt: question
    })

    const response = await fetch(
      `${API_URL}/ai-assistant?${params.toString()}`,
      { method: 'POST' }
    )

    const data = await response.json()

    if (!response.ok || data.error) {
      throw new Error(data.error || 'AI request failed')
    }

    setAiMessages(prev => {
      const updated = [
        ...prev,
        { role: 'ai', text: data.response }
      ]

      saveCurrentChat(updated)
      return updated
    })

  } catch (error) {
    console.error('AI Error:', error)

    setAiMessages(prev => {
      const updated = [
        ...prev,
        {
          role: 'ai',
          text: 'Sorry! AI se connection nahi ho paya. Backend check karo.'
        }
      ]

      saveCurrentChat(updated)
      return updated
    })

  } finally {
    setAiLoading(false)
  }
}

  function getPercentage(records) {
    if (records.length === 0) return 0

    const present = records.filter(
      record => record.status === 'Present'
    ).length

    return Math.round((present / records.length) * 100)
  }

  const totalPresent = attendance.reduce(
    (sum, item) => sum + item.records.filter(r => r.status === 'Present').length,
    0
  )

  const totalAttendanceClasses = attendance.reduce(
    (sum, item) => sum + item.records.length,
    0
  )

  const overallAttendance = totalAttendanceClasses === 0
    ? 0
    : Math.round((totalPresent / totalAttendanceClasses) * 100)
    // GENERATE AI QUIZ
async function generateQuiz() {
  if (!quizTopic.trim() || quizLoading) return

  setQuizLoading(true)
  setQuizQuestions([])
  setQuizAnswers({})
  setQuizSubmitted(false)

  try {
    const params = new URLSearchParams({
      topic: quizTopic,
      number: String(quizNumber)
    })

    const response = await fetch(
      `${API_URL}/generate-quiz?${params.toString()}`,
      { method: 'POST' }
    )

    const data = await response.json()

    if (!response.ok || data.error) {
      throw new Error(data.error || 'Quiz generation failed')
    }

    setQuizQuestions(data.questions || [])
  } catch (error) {
    alert('Quiz generate nahi hua: ' + error.message)
  } finally {
    setQuizLoading(false)
  }
}

  return (
    <div className={`app ${appTheme === 'light' ? 'light-theme' : ''}`}>
      <style>{`
        .app.light-theme { background: #f4f5fb !important; color: #242238 !important; }
        .app.light-theme .main-content { background: #f4f5fb !important; color: #242238 !important; }
        .app.light-theme .panel, .app.light-theme .card, .app.light-theme .welcome, .app.light-theme .stats > div {
          background: #ffffff !important; color: #242238 !important; border-color: #e3e5ef !important;
        }
        .app.light-theme input, .app.light-theme textarea, .app.light-theme select {
          background: #ffffff !important; color: #242238 !important; border: 1px solid #cfd3e0 !important;
        }
        .app.light-theme p, .app.light-theme label, .app.light-theme h1, .app.light-theme h2, .app.light-theme h3, .app.light-theme h4, .app.light-theme small {
          color: inherit;
        }
      `}</style>

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>🎓 StudentHub</h2>

        <nav>
  <p
    className={activePage === 'Dashboard' ? 'active' : ''}
    onClick={() => {
      setActivePage('Dashboard')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }}
  >
    🏠 Dashboard
  </p>

  <p
    className={activePage === 'My Notes' ? 'active' : ''}
    onClick={() => {
      setActivePage('My Notes')
      document.getElementById('notes')?.scrollIntoView({ behavior: 'smooth' })
    }}
  >
    📚 My Notes
  </p>

  <p
    className={activePage === 'Timetable' ? 'active' : ''}
    onClick={() => {
      setActivePage('Timetable')
      document.getElementById('timetable')?.scrollIntoView({ behavior: 'smooth' })
    }}
  >
    📅 Timetable
  </p>

  <p
    className={activePage === 'Tasks' ? 'active' : ''}
    onClick={() => {
      setActivePage('Tasks')
      document.getElementById('tasks')?.scrollIntoView({ behavior: 'smooth' })
    }}
  >
    ✅ Tasks
  </p>

  <p
    className={activePage === 'Attendance' ? 'active' : ''}
    onClick={() => {
      setActivePage('Attendance')
      document.getElementById('attendance')?.scrollIntoView({ behavior: 'smooth' })
    }}
  >
    📊 Attendance
  </p>

  <p
    className={activePage === 'AI Assistant' ? 'active' : ''}
    onClick={() => {
  setActivePage('AI Assistant')
  document.getElementById('ai-assistant')?.scrollIntoView({
    behavior: 'smooth'
  })
}}
  >
    🤖 AI Assistant
  </p>
  <p
  className={activePage === 'AI Quiz' ? 'active' : ''}
  onClick={() => {
    setActivePage('AI Quiz')
    document.getElementById('ai-quiz')?.scrollIntoView({
      behavior: 'smooth'
    })
  }}
>
  📝 AI Quiz Generator
</p>
  <p
    className={activePage === 'Analytics' ? 'active' : ''}
    onClick={() => {
      setActivePage('Analytics')
      document.getElementById('analytics')?.scrollIntoView({ behavior: 'smooth' })
    }}
  >
    📈 Analytics
  </p>

  <p
    className={activePage === 'Focus Timer' ? 'active' : ''}
    onClick={() => {
      setActivePage('Focus Timer')
      document.getElementById('focus-timer')?.scrollIntoView({ behavior: 'smooth' })
    }}
  >
    ⏱️ Study Focus Timer
  </p>
</nav>
        <div className="sidebar-bottom">
          <p
            className={activePage === 'Settings' ? 'active' : ''}
            onClick={() => {
              setActivePage('Settings')
              document.getElementById('profile-settings')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >⚙️ Settings</p>
          <p
            className={activePage === 'My Profile' ? 'active' : ''}
            onClick={() => {
              setActivePage('My Profile')
              document.getElementById('profile-settings')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >👤 My Profile</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header>
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Ready to learn something new?</p>
          </div>

          <div className="profile">
            <span
              style={{
                color: backendStatus === 'Connected' ? '#198754' : backendStatus === 'Disconnected' ? '#dc3545' : '#d6a84f',
                fontWeight: 'bold'
              }}
            >
              ● Backend: {backendStatus}
            </span>
            <button
  
  onClick={() => setShowNotifications(prev => !prev)}

  style={{
    width: 'auto',
    background: 'transparent',
    padding: '5px 10px',
    position: 'relative',
    fontSize: '20px'
  }}
>
  🔔
  {notifications.filter(n => !n.read).length > 0 && (
    <span style={{
      position: 'absolute',
      top: '-5px',
      right: '0',
      background: '#dc3545',
      color: 'white',
      borderRadius: '50%',
      fontSize: '11px',
      padding: '2px 5px'
    }}>
      {notifications.filter(n => !n.read).length}
    </span>
  )}
</button>
            <span>👤 {profileName || 'Student'}</span>
          </div>
        </header>
        {/* NOTIFICATION PANEL */}
{showNotifications && (
  
 <section
  className="panel"
  style={{
    marginBottom: '20px',
    padding: '20px'
  }}
  
>
    <h2>🔔 Notifications</h2>

    {notifications.length === 0 ? (
      <p>No notifications yet.</p>
    ) : (
      notifications.map(item => (
        <div className="card" key={item.id} style={{ marginBottom: '10px' }}>
          <p>{item.message}</p>
          <small>{item.time}</small>
          {!item.read && <span> • New</span>}
        </div>
      ))
    )}
        <button onClick={markAllRead}>
      Mark All as Read
    </button>

    <button
      onClick={clearNotifications}
      style={{ background: '#dc3545', marginLeft: '10px' }}
    >
      Clear All
    </button>
  </section>
)}

   
  


        {/* WELCOME */}
        <section className="welcome">
          <h2>Welcome to StudentHub! 👋</h2>
          <p>Manage your studies smarter, every single day.</p>
        </section>

        {/* PROFILE & SETTINGS */}
        <section id="profile-settings" className="panel" style={{ marginBottom: '25px' }}>
          <h2>👤 Profile & Settings</h2>
          <div className="stats">
            <div className="card">
              <h3>My Profile</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '15px' }}>
                <div style={{
                  width: '58px', height: '58px', borderRadius: '50%',
                  display: 'grid', placeItems: 'center', background: '#6846d9',
                  color: '#fff', fontSize: '23px', fontWeight: 'bold'
                }}>
                  {(profileName.trim()[0] || 'S').toUpperCase()}
                </div>
                <div>
                  <strong>{profileName || 'Student'}</strong>
                  <p style={{ margin: '4px 0 0' }}>StudentHub member</p>
                </div>
              </div>
              <label htmlFor="profile-name">Name</label>
              <input
                id="profile-name"
                type="text"
                placeholder="Enter your name"
                value={profileName}
                onChange={e => setProfileName(e.target.value)}
              />
              <label htmlFor="profile-email">Email</label>
              <input
                id="profile-email"
                type="email"
                placeholder="Enter your email (optional)"
                value={profileEmail}
                onChange={e => setProfileEmail(e.target.value)}
              />
              <button onClick={saveProfile}>💾 Save Profile</button>
              {profileSaved && <p style={{ color: '#198754' }}>Profile saved successfully!</p>}
            </div>

            <div className="card">
              <h3>⚙️ App Preferences</h3>
              <label htmlFor="app-theme">Appearance</label>
              <select
                id="app-theme"
                value={appTheme}
                onChange={e => setAppTheme(e.target.value)}
              >
                <option value="dark">Dark Theme</option>
                <option value="light">Light Theme</option>
              </select>
              <p>Theme preference is saved automatically on this device.</p>
              <div style={{ marginTop: '18px' }}>
                <strong>About StudentHub</strong>
                <p>Version 1.0</p>
                <p>Your study dashboard for notes, tasks, attendance and learning.</p>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="stats">

          <div className="card">
            <h3>📚 Total Notes</h3>
            <h2>{notes.length}</h2>
            <p>Your saved notes</p>
          </div>

          <div className="card">
            <h3>✅ Pending Tasks</h3>
            <h2>{tasks.length - completedTasks.length}</h2>
            <p>Tasks to complete</p>
          </div>

          <div className="card">
            <h3>📅 Timetable Classes</h3>
            <h2>{timetable.length}</h2>
            <p>Scheduled classes</p>
          </div>

          <div className="card">
            <h3>📊 Attendance</h3>
            <h2>{overallAttendance}%</h2>
            <p>Overall attendance</p>
          </div>

        </section>
        {/* ADVANCED ANALYTICS */}
<section
  id="analytics"
  className="panel"
  style={{ marginBottom: '25px' }}
>
  <h2>📈 Advanced Analytics</h2>

  <div className="stats">

    <div className="card">
      <h3>📚 Total Notes</h3>
      <h2>{notes.length}</h2>
      <p>Notes created</p>
    </div>

    <div className="card">
      <h3>✅ Completed Tasks</h3>
      <h2>{completedTasks.length}</h2>
      <p>Tasks completed</p>
    </div>

    <div className="card">
      <h3>⏳ Pending Tasks</h3>
      <h2>{tasks.length - completedTasks.length}</h2>
      <p>Tasks remaining</p>
    </div>

    <div className="card">
      <h3>📊 Attendance</h3>
      <h2>{overallAttendance}%</h2>
      <p>Overall attendance</p>
    </div>

  </div>

  <h3>Task Completion Progress</h3>

  <div style={{
    background: '#252039',
    height: '15px',
    borderRadius: '10px',
    overflow: 'hidden'
  }}>
    <div style={{
      width: `${tasks.length ? (completedTasks.length / tasks.length) * 100 : 0}%`,
      background: '#8b5cf6',
      height: '100%',
      borderRadius: '10px'
    }} />
  </div>

  <p>
    {tasks.length
      ? Math.round((completedTasks.length / tasks.length) * 100)
      : 0}% tasks completed
  </p>

  <h3>Study Overview</h3>
  <p>Total scheduled classes: {timetable.length}</p>
  <p>Total saved notes: {notes.length}</p>
  <p>Overall attendance: {overallAttendance}%</p>

</section>

        {/* STUDY FOCUS TIMER */}
        <section
          id="focus-timer"
          className="panel"
          style={{ marginBottom: '25px', textAlign: 'center' }}
        >
          <h2>⏱️ Study Focus Timer</h2>
          <p>Focus on one task at a time. Take a short break between study sessions.</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', margin: '18px 0' }}>
            <button
              onClick={() => {
                setIsRunning(false)
                setSessionType('Study')
                setFocusTime(25 * 60)
              }}
              style={{ width: 'auto', background: sessionType === 'Study' ? '#6846d9' : '#555' }}
            >
              📚 Study · 25 min
            </button>
            <button
              onClick={() => {
                setIsRunning(false)
                setSessionType('Break')
                setFocusTime(5 * 60)
              }}
              style={{ width: 'auto', background: sessionType === 'Break' ? '#198754' : '#555' }}
            >
              ☕ Break · 5 min
            </button>
          </div>

          <div
            style={{
              fontSize: 'clamp(48px, 10vw, 76px)',
              fontWeight: 'bold',
              letterSpacing: '3px',
              margin: '20px 0',
              fontVariantNumeric: 'tabular-nums'
            }}
            aria-live="off"
          >
            {String(Math.floor(focusTime / 60)).padStart(2, '0')}:{String(focusTime % 60).padStart(2, '0')}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setIsRunning(true)}
              disabled={isRunning || focusTime === 0}
              style={{ width: 'auto' }}
            >
              ▶ Start
            </button>
            <button
              onClick={() => setIsRunning(false)}
              disabled={!isRunning}
              style={{ width: 'auto', background: '#b7791f' }}
            >
              ⏸ Pause
            </button>
            <button
              onClick={() => {
                setIsRunning(false)
                setFocusTime(sessionType === 'Study' ? 25 * 60 : 5 * 60)
              }}
              style={{ width: 'auto', background: '#555' }}
            >
              ↻ Reset
            </button>
          </div>

          <div className="card" style={{ marginTop: '20px', display: 'inline-block', minWidth: '200px' }}>
            <h3>🏆 Completed Sessions</h3>
            <h2>{completedSessions}</h2>
          </div>
        </section>

        {/* NOTES MANAGER */}
        <section id="notes" className="panel" style={{ marginBottom: '25px' }}>
          <h2>📚 My Notes</h2>

          <input
            type="text"
            placeholder="Enter note title..."
            value={noteTitle}
            onChange={e => setNoteTitle(e.target.value)}
          />

          <textarea
            placeholder="Write your notes here..."
            value={noteContent}
            onChange={e => setNoteContent(e.target.value)}
            rows="4"
          />

          <button onClick={addNote}>+ Save Note</button>

          {notes.map(note => (
            <div key={note.id} className="card" style={{ marginTop: '15px' }}>
              <h3>{note.title}</h3>
              <p>{note.content}</p>

              <button
                onClick={() => deleteNote(note.id)}
                style={{ width: 'auto', background: '#dc3545' }}
              >
                Delete Note
              </button>
            </div>
          ))}
        </section>

        {/* TIMETABLE MANAGER */}
        <section id="timetable" className="panel" style={{ marginBottom: '25px' }}>
          <h2>📅 My Timetable</h2>

          <input
            type="text"
            placeholder="Enter subject name..."
            value={subject}
            onChange={e => setSubject(e.target.value)}
          />

          <label>Day</label>
          <select
            value={classDay}
            onChange={e => setClassDay(e.target.value)}
          >
            <option>Monday</option>
            <option>Tuesday</option>
            <option>Wednesday</option>
            <option>Thursday</option>
            <option>Friday</option>
            <option>Saturday</option>
            <option>Sunday</option>
          </select>

          <label>Class Time</label>
          <input
            type="time"
            value={classTime}
            onChange={e => setClassTime(e.target.value)}
          />

          <input
            type="text"
            placeholder="Room number..."
            value={room}
            onChange={e => setRoom(e.target.value)}
          />

          <button onClick={addClass}>+ Add Class</button>

          {timetable.length === 0 && <p>No classes added yet.</p>}

          {timetable.map(item => (
            <div key={item.id} className="card" style={{ marginTop: '15px' }}>
              <h3>{item.subject}</h3>
              <p>📅 {item.day}</p>
              <p>⏰ {item.time}</p>
              <p>🏫 Room: {item.room}</p>

              <button
                onClick={() => deleteClass(item.id)}
                style={{ width: 'auto', background: '#dc3545' }}
              >
                Delete Class
              </button>
            </div>
          ))}
        </section>

        {/* ATTENDANCE MANAGER */}
        <section id="attendance" className="panel" style={{ marginBottom: '25px' }}>
          <h2>📊 Attendance Manager</h2>

          <p>
            Add your subjects and mark your attendance after each class.
          </p>

          <input
            type="text"
            placeholder="Enter subject name..."
            value={attendanceSubject}
            onChange={e => setAttendanceSubject(e.target.value)}
          />

          <button onClick={addAttendanceSubject}>
            + Add Subject
          </button>

          {attendance.length === 0 && (
            <p>No subjects added yet. Add your first subject above.</p>
          )}

          {attendance.map(item => (
            <div
              key={item.id}
              className="card"
              style={{ marginTop: '15px' }}
            >
              <h3>{item.subject}</h3>

              <p>
                Present: {item.records.filter(r => r.status === 'Present').length}
                {' | '}
                Absent: {item.records.filter(r => r.status === 'Absent').length}
              </p>

              <h2>{getPercentage(item.records)}%</h2>
              <p>Attendance Percentage</p>

              <button
                onClick={() => markAttendance(item.id, 'Present')}
                style={{ width: 'auto', background: '#198754' }}
              >
                ✓ Present
              </button>

              <button
                onClick={() => markAttendance(item.id, 'Absent')}
                style={{ width: 'auto', background: '#dc3545' }}
              >
                ✕ Absent
              </button>

              <p>Total classes: {item.records.length}</p>

              <h4>Attendance History</h4>

              {item.records.map(record => (
                <p key={record.id}>
                  {record.date} — {record.status}
                </p>
              ))}

              <button
                onClick={() => deleteAttendanceSubject(item.id)}
                style={{ width: 'auto', background: '#555' }}
              >
                Delete Subject
              </button>
            </div>
          ))}

          <h3 style={{ marginTop: '20px' }}>
            Overall Attendance: {overallAttendance}%
          </h3>
          <p>
            {totalPresent} present out of {totalAttendanceClasses} classes.
          </p>
        </section>
        {/* AI STUDY ASSISTANT */}
<section
  id="ai-assistant"
  className="panel"
  style={{ marginBottom: '25px' }}
>
  <h2>🤖 AI Study Assistant</h2>
  <button
  onClick={() => {
    setAiMessages([])
    setAiPrompt('')
    setActiveChatId(Date.now().toString())
  }}
  style={{
    width: 'auto',
    background: '#6846d9',
    marginBottom: '15px'
  }}
>
  + New Chat
</button>
{/* CHAT HISTORY */}
<div className="chat-history" style={{ marginBottom: '20px' }}>
  <h3>🕘 Chat History</h3>

  {aiChats.length === 0 && (
    <p>No previous chats yet.</p>
  )}

  {aiChats.map(chat => (
  <div
    key={chat.id}
    className="card"
    style={{
      marginTop: '10px',
      border: activeChatId === chat.id
        ? '1px solid #a78bfa'
        : '1px solid transparent'
    }}
  >
    <div
      onClick={() => {
        setActiveChatId(chat.id)
        setAiMessages(chat.messages)
        setAiPrompt('')
      }}
      style={{ cursor: 'pointer' }}
    >
    <div style={{
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '10px'
}}>
  <strong>{chat.title}</strong>

  <button
    onClick={() => {
      const newTitle = window.prompt(
        'Enter new chat title:',
        chat.title
      )

      if (newTitle !== null) {
        renameChat(chat.id, newTitle)
      }
    }}
    style={{
      width: 'auto',
      background: '#6846d9',
      margin: 0
    }}
  >
    ✏️ Rename
  </button>
</div>
      <p style={{ marginBottom: 0 }}>
        {chat.messages.length} messages
      </p>
    </div>

    <button
      onClick={() => {
        setAiChats(prev =>
          prev.filter(item => item.id !== chat.id)
        )

        if (activeChatId === chat.id) {
          setAiMessages([])
          setActiveChatId(Date.now().toString())
        }
      }}
      style={{
        width: 'auto',
        background: '#dc3545',
        marginTop: '10px'
      }}
    >
      🗑️ Delete Chat
    </button>
  </div>
))}
</div>
  
 

  <p>
    Ask anything about Python, Maths, Data Science and more!
  </p>

  {/* CHAT MESSAGES */}
  <div
    style={{
      minHeight: '200px',
      maxHeight: '400px',
      overflowY: 'auto',
      padding: '15px',
      background: '#171525',
      borderRadius: '12px',
      marginBottom: '15px'
    }}
  >
    {aiMessages.length === 0 && (
      <p style={{ textAlign: 'center', opacity: 0.7 }}>
        👋 Hello! I am your AI Study Assistant.
        Ask me anything!
      </p>
    )}

    {aiMessages.map((message, index) => (
      <div
        key={index}
        style={{
          display: 'flex',
          justifyContent:
            message.role === 'user' ? 'flex-end' : 'flex-start',
          marginBottom: '12px'
        }}
      >
        <div
          style={{
            maxWidth: '80%',
            padding: '12px',
            borderRadius: '12px',
            background:
              message.role === 'user' ? '#6846d9' : '#302b45',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere'
          }}
        >
          <strong>
            {message.role === 'user' ? 'You' : '🤖 AI'}
          </strong>

          <div className="markdown-answer">
  <ReactMarkdown>{message.text}</ReactMarkdown>
</div>
        </div>
      </div>
    ))}

    {aiLoading && (
      <p>🤖 AI is thinking...</p>
    )}
  </div>

  {/* QUESTION INPUT */}
  <textarea
    placeholder="Ask your study question here..."
    value={aiPrompt}
    onChange={e => setAiPrompt(e.target.value)}
    rows="3"
    onKeyDown={e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        askAI()
      }
    }}
  />

  <button
    onClick={askAI}
    disabled={aiLoading || !aiPrompt.trim()}
  >
    {aiLoading ? 'Thinking...' : '🚀 Ask AI'}
  </button>

  <button
    onClick={() => setAiMessages([])}
    style={{
      background: '#555',
      marginTop: '10px'
    }}
  >
    🗑️ Clear Chat
  </button>
</section>
{/* AI QUIZ GENERATOR */}
<section
  id="ai-quiz"
  className="panel"
  style={{ marginBottom: '25px' }}
>
  <h2>📝 AI Quiz Generator</h2>

  <input
    type="text"
    placeholder="Enter topic (e.g. Python Loops)"
    value={quizTopic}
    onChange={e => setQuizTopic(e.target.value)}
  />

  <select
    value={quizNumber}
    onChange={e => setQuizNumber(Number(e.target.value))}
  >
    <option value={5}>5 Questions</option>
    <option value={10}>10 Questions</option>
  </select>

  <button
    onClick={generateQuiz}
    disabled={quizLoading || !quizTopic.trim()}
  >
    {quizLoading ? 'Generating...' : '✨ Generate Quiz'}
  </button>

  {quizQuestions.map((q, index) => (
    <div className="card" key={index}>
      <h3>{index + 1}. {q.question}</h3>

      {q.options.map((option, optionIndex) => (
        <label key={optionIndex} style={{ display: 'block', margin: '10px 0' }}>
          <input
            type="radio"
            name={`quiz-${index}`}
            checked={quizAnswers[index] === optionIndex}
            disabled={quizSubmitted}
            onChange={() =>
              setQuizAnswers(prev => ({
                ...prev,
                [index]: optionIndex
              }))
            }
          />
          {' '}{option}
        </label>
      ))}

      {quizSubmitted && (
        <div>
          <p>Correct Answer: {q.options[q.answer]}</p>
          <p>Explanation: {q.explanation}</p>
        </div>
      )}
    </div>
  ))}

  {quizQuestions.length > 0 && !quizSubmitted && (
    <button onClick={() => setQuizSubmitted(true)}>
      Submit Quiz
    </button>
  )}

  {quizSubmitted && (
    <h3>
      Score: {
        quizQuestions.filter(
          (q, index) => quizAnswers[index] === q.answer
        ).length
      } / {quizQuestions.length}
    </h3>
  )}
</section>

        {/* TASKS AND QUICK ACCESS */}
        <section id="tasks" className="bottom-section">

          <div className="panel">
            <h2>✅ Today's Tasks</h2>

            {tasks.map((task, index) => (
              <p
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}
              >
                <input
                  type="checkbox"
                  checked={completedTasks.includes(index)}
                  onChange={() => toggleTask(index)}
                />

                <span
                  style={{
                    flex: 1,
                    textDecoration: completedTasks.includes(index)
                      ? 'line-through'
                      : 'none'
                  }}
                >
                  {task}
                </span>

                <button
                  onClick={() => deleteTask(index)}
                  style={{
                    width: 'auto',
                    margin: 0,
                    background: '#dc3545'
                  }}
                >
                  Delete
                </button>
              </p>
            ))}

            <input
              type="text"
              placeholder="Enter a new task..."
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
            />

            <button onClick={addTask}>+ Add Task</button>
          </div>

          <div className="panel">
            <h2>⚡ Quick Access</h2>

            <button
              onClick={() => document.querySelector('textarea')?.focus()}
            >
              + Add Notes
            </button>

            <button
              onClick={() =>
                document.querySelector('.bottom-section input[type="text"]')?.focus()
              }
            >
              + Add Task
            </button>

            <button>🤖 Ask AI Assistant</button>
          </div>

        </section>

      </main>
    </div>
  )
}
export default App

