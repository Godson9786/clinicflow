import { useState, useEffect } from 'react'
import { getTodayTokens, addToken, updateTokenStatus, searchPatients, getPatientById, getLastVisit } from '../store.js'
import styles from './Tokens.module.css'

export default function Tokens() {
  const [tokens, setTokens] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', isRepeat: false, cardNumber: '' })
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [lastToken, setLastToken] = useState(null)

  useEffect(() => { refresh() }, [])

  const refresh = () => setTokens(getTodayTokens())

  const handleSearch = (q) => {
    setSearch(q)
    if (q.length >= 2) {
      setSearchResults(searchPatients(q))
    } else {
      setSearchResults([])
    }
  }

  const selectPatient = (patient) => {
    const last = getLastVisit(patient.id)
    setForm({
      name: patient.name,
      phone: patient.phone,
      isRepeat: true,
      cardNumber: patient.cardNumber,
      patientId: patient.id,
      lastMedicine: last?.medicine || '',
      lastProblem: last?.problem || '',
    })
    setSearch('')
    setSearchResults([])
  }

  const handleAdd = () => {
    if (!form.name || !form.phone) return
    const token = addToken({
      name: form.name,
      phone: form.phone,
      isRepeat: form.isRepeat,
      cardNumber: form.cardNumber || '',
      patientId: form.patientId || null,
      lastMedicine: form.lastMedicine || '',
      lastProblem: form.lastProblem || '',
    })
    setLastToken(token)
    setForm({ name: '', phone: '', isRepeat: false, cardNumber: '' })
    setShowAdd(false)
    refresh()
  }

  const callNext = () => {
    const waiting = tokens.find(t => t.status === 'waiting')
    if (waiting) {
      updateTokenStatus(waiting.id, 'called')
      refresh()
    }
  }

  const markDone = (id) => {
    updateTokenStatus(id, 'done')
    refresh()
  }

  const waiting = tokens.filter(t => t.status === 'waiting')
  const called = tokens.filter(t => t.status === 'called')
  const done = tokens.filter(t => t.status === 'done')

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Token Registration</h1>
          <p className={styles.sub}>Morning check-in • {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.callBtn} onClick={callNext} disabled={waiting.length === 0}>
            📢 Call Next Patient
          </button>
          <button className={styles.addBtn} onClick={() => setShowAdd(true)}>
            + Add Token
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className={styles.stats}>
        <div className={styles.stat}>
          <div className={styles.statNum}>{tokens.length}</div>
          <div className={styles.statLabel}>Total Today</div>
        </div>
        <div className={`${styles.stat} ${styles.waiting}`}>
          <div className={styles.statNum}>{waiting.length}</div>
          <div className={styles.statLabel}>Waiting</div>
        </div>
        <div className={`${styles.stat} ${styles.called}`}>
          <div className={styles.statNum}>{called.length}</div>
          <div className={styles.statLabel}>With Doctor</div>
        </div>
        <div className={`${styles.stat} ${styles.done}`}>
          <div className={styles.statNum}>{done.length}</div>
          <div className={styles.statLabel}>Done</div>
        </div>
      </div>

      {/* Last token generated */}
      {lastToken && (
        <div className={styles.tokenAlert}>
          <span>✅ Token generated:</span>
          <strong>#{lastToken.tokenNumber} — {lastToken.name}</strong>
          <span className={styles.tokenPhone}>{lastToken.phone}</span>
          <button onClick={() => setLastToken(null)}>✕</button>
        </div>
      )}

      {/* Add token modal */}
      {showAdd && (
        <div className={styles.overlay} onClick={() => setShowAdd(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Add New Token</h2>
              <button onClick={() => setShowAdd(false)}>✕</button>
            </div>

            <div className={styles.searchBox}>
              <input
                placeholder="🔍 Search existing patient by name or phone..."
                value={search}
                onChange={e => handleSearch(e.target.value)}
                className={styles.input}
              />
              {searchResults.length > 0 && (
                <div className={styles.searchDropdown}>
                  {searchResults.map(p => (
                    <div key={p.id} className={styles.searchResult} onClick={() => selectPatient(p)}>
                      <strong>{p.name}</strong>
                      <span>{p.phone} • {p.cardNumber}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.form}>
              <label className={styles.label}>Patient Name *</label>
              <input
                className={styles.input}
                placeholder="Full name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />

              <label className={styles.label}>Phone Number *</label>
              <input
                className={styles.input}
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                maxLength={10}
              />

              <label className={styles.label}>Card Number (if existing patient)</label>
              <input
                className={styles.input}
                placeholder="e.g. YH0042"
                value={form.cardNumber}
                onChange={e => setForm({ ...form, cardNumber: e.target.value })}
              />

              <div className={styles.checkRow}>
                <input
                  type="checkbox"
                  id="repeat"
                  checked={form.isRepeat}
                  onChange={e => setForm({ ...form, isRepeat: e.target.checked })}
                />
                <label htmlFor="repeat">Repeat patient (already has card)</label>
              </div>

              {form.lastProblem && (
                <div className={styles.lastVisit}>
                  <div className={styles.lastVisitLabel}>Last visit info:</div>
                  <div><strong>Problem:</strong> {form.lastProblem}</div>
                  <div><strong>Medicine:</strong> {form.lastMedicine}</div>
                </div>
              )}

              <button className={styles.submitBtn} onClick={handleAdd}>
                Generate Token
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Token list */}
      <div className={styles.sections}>
        {called.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>🟡 Currently With Doctor</div>
            {called.map(t => (
              <TokenCard key={t.id} token={t} onDone={() => markDone(t.id)} showDone />
            ))}
          </div>
        )}

        <div className={styles.section}>
          <div className={styles.sectionTitle}>⏳ Waiting ({waiting.length})</div>
          {waiting.length === 0 && <div className={styles.empty}>No patients waiting</div>}
          {waiting.map(t => (
            <TokenCard key={t.id} token={t} />
          ))}
        </div>

        {done.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>✅ Completed ({done.length})</div>
            {done.map(t => (
              <TokenCard key={t.id} token={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function TokenCard({ token, onDone, showDone }) {
  return (
    <div className={`${styles.tokenCard} ${styles[token.status]}`}>
      <div className={styles.tokenNum}>#{token.tokenNumber}</div>
      <div className={styles.tokenInfo}>
        <div className={styles.tokenName}>{token.name}</div>
        <div className={styles.tokenMeta}>
          {token.phone}
          {token.cardNumber && <span> • {token.cardNumber}</span>}
          {token.isRepeat && <span className={styles.repeatBadge}>Repeat</span>}
        </div>
        {token.lastProblem && (
          <div className={styles.tokenLast}>Last: {token.lastProblem}</div>
        )}
      </div>
      <div className={styles.tokenTime}>
        {new Date(token.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
      </div>
      {showDone && (
        <button className={styles.doneBtn} onClick={onDone}>Mark Done</button>
      )}
    </div>
  )
}
