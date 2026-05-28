import { useState, useEffect } from 'react'
import { getTodayStats, getTodayTokens, getPatients } from '../store.js'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, waiting: 0, called: 0, done: 0, repeat: 0, new: 0 })
  const [tokens, setTokens] = useState([])
  const [totalPatients, setTotalPatients] = useState(0)

  useEffect(() => {
    setStats(getTodayStats())
    setTokens(getTodayTokens())
    setTotalPatients(getPatients().length)
  }, [])

  const completion = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Today's Summary</h1>
          <p className={styles.sub}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Main stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>🎫</div>
          <div className={styles.statNum}>{stats.total}</div>
          <div className={styles.statLabel}>Total Tokens Today</div>
        </div>
        <div className={`${styles.statCard} ${styles.green}`}>
          <div className={styles.statIcon}>✅</div>
          <div className={styles.statNum}>{stats.done}</div>
          <div className={styles.statLabel}>Completed</div>
        </div>
        <div className={`${styles.statCard} ${styles.orange}`}>
          <div className={styles.statIcon}>⏳</div>
          <div className={styles.statNum}>{stats.waiting}</div>
          <div className={styles.statLabel}>Still Waiting</div>
        </div>
        <div className={`${styles.statCard} ${styles.blue}`}>
          <div className={styles.statIcon}>🗂️</div>
          <div className={styles.statNum}>{totalPatients}</div>
          <div className={styles.statLabel}>Total Patients</div>
        </div>
      </div>

      {/* Progress bar */}
      {stats.total > 0 && (
        <div className={styles.progressCard}>
          <div className={styles.progressHeader}>
            <span>Today's progress</span>
            <span className={styles.progressPct}>{completion}% done</span>
          </div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${completion}%` }} />
          </div>
          <div className={styles.progressSub}>{stats.done} of {stats.total} patients served</div>
        </div>
      )}

      {/* New vs Repeat */}
      <div className={styles.twoCol}>
        <div className={styles.infoCard}>
          <div className={styles.infoTitle}>Patient Type Today</div>
          <div className={styles.infoRows}>
            <div className={styles.infoRow}>
              <span>🆕 New Patients</span>
              <strong>{stats.new}</strong>
            </div>
            <div className={styles.infoRow}>
              <span>🔁 Repeat Patients</span>
              <strong>{stats.repeat}</strong>
            </div>
          </div>
        </div>

        <div className={styles.infoCard}>
          <div className={styles.infoTitle}>Queue Status</div>
          <div className={styles.infoRows}>
            <div className={styles.infoRow}>
              <span>⏳ Waiting</span>
              <strong>{stats.waiting}</strong>
            </div>
            <div className={styles.infoRow}>
              <span>🟡 With Doctor</span>
              <strong>{stats.called}</strong>
            </div>
            <div className={styles.infoRow}>
              <span>✅ Done</span>
              <strong>{stats.done}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Today's token list */}
      {tokens.length > 0 && (
        <div className={styles.tokenList}>
          <div className={styles.tokenListTitle}>All Tokens Today</div>
          <div className={styles.tokenTable}>
            <div className={styles.tableHeader}>
              <span>#</span>
              <span>Name</span>
              <span>Phone</span>
              <span>Type</span>
              <span>Status</span>
            </div>
            {tokens.map(t => (
              <div key={t.id} className={styles.tableRow}>
                <span className={styles.tNum}>#{t.tokenNumber}</span>
                <span className={styles.tName}>{t.name}</span>
                <span className={styles.tPhone}>{t.phone}</span>
                <span>
                  {t.isRepeat
                    ? <span className={styles.repeatTag}>Repeat</span>
                    : <span className={styles.newTag}>New</span>
                  }
                </span>
                <span>
                  <span className={`${styles.statusTag} ${styles[t.status]}`}>
                    {t.status === 'waiting' ? 'Waiting' : t.status === 'called' ? 'With Doctor' : 'Done'}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tokens.length === 0 && (
        <div className={styles.emptyState}>
          <div style={{ fontSize: 40, opacity: 0.2 }}>📋</div>
          <div>No tokens registered today yet.</div>
          <div style={{ fontSize: 13 }}>Go to Token Registration to add patients.</div>
        </div>
      )}
    </div>
  )
}
