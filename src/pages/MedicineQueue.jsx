import { useState, useEffect } from 'react'
import { getTodayTokens, addVisit, getLastVisit, getPatients, savePatient, generateCardNumber } from '../store.js'
import styles from './MedicineQueue.module.css'

export default function MedicineQueue() {
  const [tokens, setTokens] = useState([])
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ problem: '', medicine: '', notes: '' })
  const [saved, setSaved] = useState(null)
  const [tab, setTab] = useState('new') // new | repeat

  useEffect(() => { refresh() }, [])

  const refresh = () => {
    const t = getTodayTokens()
    setTokens(t)
  }

  const newPatients = tokens.filter(t => !t.isRepeat && t.status !== 'done')
  const repeatPatients = tokens.filter(t => t.isRepeat && t.status !== 'done')
  const shown = tab === 'new' ? newPatients : repeatPatients

  const selectToken = (token) => {
    setSelected(token)
    const last = token.patientId ? getLastVisit(token.patientId) : null
    setForm({
      problem: last?.problem || token.lastProblem || '',
      medicine: last?.medicine || token.lastMedicine || '',
      notes: '',
    })
    setSaved(null)
  }

  const handleSave = () => {
    if (!form.medicine) return

    // If new patient, create patient record
    let patientId = selected.patientId
    if (!patientId) {
      const patients = getPatients()
      const existing = patients.find(p => p.phone === selected.phone)
      if (existing) {
        patientId = existing.id
      } else {
        const newPatient = {
          id: Date.now().toString(),
          name: selected.name,
          phone: selected.phone,
          cardNumber: generateCardNumber(),
          createdAt: new Date().toISOString(),
        }
        savePatient(newPatient)
        patientId = newPatient.id
      }
    }

    addVisit({
      patientId,
      problem: form.problem,
      medicine: form.medicine,
      notes: form.notes,
      tokenNumber: selected.tokenNumber,
    })

    setSaved({ name: selected.name, medicine: form.medicine })
    setSelected(null)
    setForm({ problem: '', medicine: '', notes: '' })
    refresh()
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Medicine Queue</h1>
          <p className={styles.sub}>Afternoon & Evening • Doctor's prescriptions</p>
        </div>
      </div>

      {saved && (
        <div className={styles.savedAlert}>
          ✅ <strong>{saved.name}</strong> — Medicine saved: {saved.medicine}
          <button onClick={() => setSaved(null)}>✕</button>
        </div>
      )}

      <div className={styles.layout}>
        {/* Left: Queue list */}
        <div className={styles.queue}>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${tab === 'new' ? styles.activeTab : ''}`}
              onClick={() => setTab('new')}
            >
              New Patients
              <span className={styles.badge}>{newPatients.length}</span>
            </button>
            <button
              className={`${styles.tab} ${tab === 'repeat' ? styles.activeTab : ''}`}
              onClick={() => setTab('repeat')}
            >
              Repeat Patients
              <span className={styles.badge}>{repeatPatients.length}</span>
            </button>
          </div>

          <div className={styles.list}>
            {shown.length === 0 && (
              <div className={styles.empty}>
                {tab === 'repeat' ? 'No repeat patients today' : 'No new patients today'}
              </div>
            )}
            {shown.map(token => (
              <div
                key={token.id}
                className={`${styles.queueCard} ${selected?.id === token.id ? styles.selectedCard : ''}`}
                onClick={() => selectToken(token)}
              >
                <div className={styles.qNum}>#{token.tokenNumber}</div>
                <div className={styles.qInfo}>
                  <div className={styles.qName}>{token.name}</div>
                  <div className={styles.qMeta}>
                    {token.phone}
                    {token.cardNumber && <span> • {token.cardNumber}</span>}
                  </div>
                  {token.lastProblem && (
                    <div className={styles.qLast}>📋 {token.lastProblem}</div>
                  )}
                </div>
                {token.isRepeat && <span className={styles.repeatDot}>R</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Medicine form */}
        <div className={styles.formPanel}>
          {!selected ? (
            <div className={styles.noSelect}>
              <div className={styles.noSelectIcon}>💊</div>
              <div className={styles.noSelectText}>Select a patient from the queue to fill medicine details</div>
            </div>
          ) : (
            <div className={styles.medicineForm}>
              <div className={styles.patientBanner}>
                <div className={styles.patientBannerNum}>#{selected.tokenNumber}</div>
                <div>
                  <div className={styles.patientBannerName}>{selected.name}</div>
                  <div className={styles.patientBannerPhone}>{selected.phone} {selected.cardNumber && `• ${selected.cardNumber}`}</div>
                </div>
                {selected.isRepeat && <span className={styles.repeatBadge}>Repeat Patient</span>}
              </div>

              <div className={styles.field}>
                <label className={styles.fieldLabel}>Problem / Complaint</label>
                <textarea
                  className={styles.textarea}
                  placeholder="e.g. Acidity, back pain, cold & cough..."
                  value={form.problem}
                  onChange={e => setForm({ ...form, problem: e.target.value })}
                  rows={3}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.fieldLabel}>Medicine Prescribed *</label>
                <textarea
                  className={styles.textarea}
                  placeholder="e.g. Nux Vomica 30 + Carbo Veg 30, Lycopodium 200..."
                  value={form.medicine}
                  onChange={e => setForm({ ...form, medicine: e.target.value })}
                  rows={4}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.fieldLabel}>Extra Notes (optional)</label>
                <input
                  className={styles.input}
                  placeholder="Diet advice, follow-up date..."
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className={styles.formActions}>
                <button className={styles.cancelBtn} onClick={() => setSelected(null)}>Cancel</button>
                <button className={styles.saveBtn} onClick={handleSave} disabled={!form.medicine}>
                  ✓ Save & Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
