import { useState } from 'react'
import Dashboard from './pages/Dashboard.jsx'
import Patients from './pages/Patients.jsx'
import Tokens from './pages/Tokens.jsx'
import MedicineQueue from './pages/MedicineQueue.jsx'
import Sidebar from './components/Sidebar.jsx'
import styles from './App.module.css'

export default function App() {
  const [page, setPage] = useState('tokens')

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />
      case 'tokens': return <Tokens />
      case 'patients': return <Patients />
      case 'medicine': return <MedicineQueue />
      default: return <Tokens />
    }
  }

  return (
    <div className={styles.app}>
      <Sidebar current={page} onNavigate={setPage} />
      <main className={styles.main}>
        {renderPage()}
      </main>
    </div>
  )
}
