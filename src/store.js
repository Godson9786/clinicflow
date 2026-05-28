// Simple local data store for MVP
// Later can be replaced with Supabase calls

const TODAY = () => new Date().toDateString()

// ─── PATIENTS ───────────────────────────────────────────────────────────────

export function getPatients() {
  return JSON.parse(localStorage.getItem('cf_patients') || '[]')
}

export function savePatient(patient) {
  const patients = getPatients()
  const existing = patients.findIndex(p => p.id === patient.id)
  if (existing >= 0) {
    patients[existing] = patient
  } else {
    patients.push(patient)
  }
  localStorage.setItem('cf_patients', JSON.stringify(patients))
  return patient
}

export function getPatientById(id) {
  return getPatients().find(p => p.id === id) || null
}

export function searchPatients(query) {
  const q = query.toLowerCase()
  return getPatients().filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.phone.includes(q) ||
    p.cardNumber.toLowerCase().includes(q)
  )
}

export function generateCardNumber() {
  const patients = getPatients()
  const num = patients.length + 1
  return `YH${String(num).padStart(4, '0')}`
}

// ─── TOKENS ─────────────────────────────────────────────────────────────────

export function getTodayTokens() {
  const all = JSON.parse(localStorage.getItem('cf_tokens') || '{}')
  return all[TODAY()] || []
}

export function addToken(token) {
  const all = JSON.parse(localStorage.getItem('cf_tokens') || '{}')
  const today = all[TODAY()] || []
  const newToken = {
    ...token,
    id: Date.now().toString(),
    tokenNumber: today.length + 1,
    createdAt: new Date().toISOString(),
    status: 'waiting', // waiting | called | done
    isRepeat: token.isRepeat || false,
  }
  today.push(newToken)
  all[TODAY()] = today
  localStorage.setItem('cf_tokens', JSON.stringify(all))
  return newToken
}

export function updateTokenStatus(tokenId, status) {
  const all = JSON.parse(localStorage.getItem('cf_tokens') || '{}')
  const today = all[TODAY()] || []
  const idx = today.findIndex(t => t.id === tokenId)
  if (idx >= 0) {
    today[idx].status = status
    if (status === 'called') today[idx].calledAt = new Date().toISOString()
    if (status === 'done') today[idx].doneAt = new Date().toISOString()
    all[TODAY()] = today
    localStorage.setItem('cf_tokens', JSON.stringify(all))
  }
}

// ─── VISITS / MEDICINE HISTORY ───────────────────────────────────────────────

export function getPatientVisits(patientId) {
  const all = JSON.parse(localStorage.getItem('cf_visits') || '{}')
  return (all[patientId] || []).sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function addVisit(visit) {
  const all = JSON.parse(localStorage.getItem('cf_visits') || '{}')
  const patientVisits = all[visit.patientId] || []
  const newVisit = {
    ...visit,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  }
  patientVisits.unshift(newVisit)
  all[visit.patientId] = patientVisits
  localStorage.setItem('cf_visits', JSON.stringify(all))
  return newVisit
}

export function getLastVisit(patientId) {
  const visits = getPatientVisits(patientId)
  return visits[0] || null
}

// ─── STATS ───────────────────────────────────────────────────────────────────

export function getTodayStats() {
  const tokens = getTodayTokens()
  return {
    total: tokens.length,
    waiting: tokens.filter(t => t.status === 'waiting').length,
    called: tokens.filter(t => t.status === 'called').length,
    done: tokens.filter(t => t.status === 'done').length,
    repeat: tokens.filter(t => t.isRepeat).length,
    new: tokens.filter(t => !t.isRepeat).length,
  }
}
