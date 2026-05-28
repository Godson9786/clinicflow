import { useState, useEffect } from 'react'
import { getPatients, savePatient, generateCardNumber, getPatientVisits } from '../store.js'
import styles from './Patients.module.css'

export default function Patients() {
  const [patients, setPatients] = useState([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [visits, setVisits] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', address: '', age: '' })

  useEffect(() => { refresh() }, [])

  const refresh = () => setPatients(getPatients())

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    p.cardNumber.toLowerCase().includes(search.toLowerCase())
  )

  const selectPatient = (p) => {
    setSelected(p)
    setVisits(getPatientVisits(p.id))
  }

  const handleAdd = () => {
    if (!form.name || !form.phone) return
    const patient = {
      id: Date.now().toString(),
      name: form.name,
      phone: form.phone,
      address: form.address,
      age: form.age,
      cardNumber: generateCardNumber(),
      createdAt: new Date().toISOString(),
    }
    savePatient(patient)
    setForm({ name: '', phone: '', address: '', age: '' })
    setShowAdd(false)
    refresh()
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Patient Records</h1>
          <p className={styles.sub}>{patients.length} patients registered</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowAdd(true)}>+ New Patient</button>
      </div>

      <div className={styles.layout}>
        {/* Left: patient list */}
        <div className={styles.listPanel}>
          <input
            className={styles.search}
            placeholder="🔍 Search by name, phone, card no..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <div className={styles.list}>
            {filtered.length === 0 && (
              <div className={styles.empty}>No patients found</div>
            )}
            {filtered.map(p => (
              <div
                key={p.id}
                className={`${styles.patientCard} ${selected?.id === p.id ? styles.selected : ''}`}
                onClick={() => selectPatient(p)}
              >
                <div className={styles.avatar}>{p.name[0].toUpperCase()}</div>
                <div className={styles.pInfo}>
                  <div className={styles.pName}>{p.name}</div>
                  <div className={styles.pMeta}>{p.phone} • {p.cardNumber}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: patient detail */}
        <div className={styles.detail}>
          {!selected ? (
            <div className={styles.noSelect}>
              <div className={styles.noSelectIcon}>🗂️</div>
              <div>Select a patient to view history</div>
            </div>
          ) : (
            <div className={styles.detailContent}>
              <div className={styles.patientHeader}>
                <div className={styles.bigAvatar}>{selected.name[0].toUpperCase()}</div>
                <div>
                  <div className={styles.detailName}>{selected.name}</div>
                  <div className={styles.detailMeta}>{selected.phone}</div>
                  {selected.address && <div className={styles.detailMeta}>{selected.address}</div>}
                </div>
                <div className={styles.cardBadge}>{selected.cardNumber}</div>
              </div>

              <div className={styles.historyTitle}>
                Visit History ({visits.length})
              </div>

              {visits.length === 0 && (
                <div className={styles.empty}>No visits recorded yet</div>
              )}

              <div className={styles.visits}>
                {visits.map((v, i) => (
                  <div key={v.id} className={styles.visitCard}>
                    <div className={styles.visitDate}>
                      {new Date(v.date).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                      {i === 0 && <span className={styles.latestBadge}>Latest</span>}
                    </div>
                    {v.problem && (
                      <div className={styles.visitRow}>
                        <span className={styles.visitLabel}>Problem</span>
                        <span>{v.problem}</span>
                      </div>
                    )}
                    <div className={styles.visitRow}>
                      <span className={styles.visitLabel}>Medicine</span>
                      <span className={styles.visitMed}>{v.medicine}</span>
                    </div>
                    {v.notes && (
                      <div className={styles.visitRow}>
                        <span className={styles.visitLabel}>Notes</span>
                        <span>{v.notes}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add patient modal */}
      {showAdd && (
        <div className={styles.overlay} onClick={() => setShowAdd(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>New Patient</h2>
              <button onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <div className={styles.form}>
              <label className={styles.label}>Full Name *</label>
              <input className={styles.input} placeholder="Patient name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />

              <label className={styles.label}>Phone Number *</label>
              <input className={styles.input} placeholder="10-digit mobile" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} maxLength={10} />

              <label className={styles.label}>Age</label>
              <input className={styles.input} placeholder="Age" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />

              <label className={styles.label}>Address</label>
              <input className={styles.input} placeholder="City / area" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />

              <button className={styles.submitBtn} onClick={handleAdd}>Create Patient Card</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
