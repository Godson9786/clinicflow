import styles from './Sidebar.module.css'

const navItems = [
  { id: 'tokens', icon: '🎫', label: 'Tokens', sub: 'Morning registration' },
  { id: 'medicine', icon: '💊', label: 'Medicine Queue', sub: 'Afternoon & evening' },
  { id: 'patients', icon: '🗂️', label: 'Patients', sub: 'All records' },
  { id: 'dashboard', icon: '📊', label: 'Dashboard', sub: "Today's summary" },
]

export default function Sidebar({ current, onNavigate }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.logo}>CF</div>
        <div>
          <div className={styles.brandName}>ClinicFlow</div>
          <div className={styles.brandSub}>Clinic Management</div>
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`${styles.navItem} ${current === item.id ? styles.active : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className={styles.icon}>{item.icon}</span>
            <div className={styles.navText}>
              <span className={styles.navLabel}>{item.label}</span>
              <span className={styles.navSub}>{item.sub}</span>
            </div>
          </button>
        ))}
      </nav>

      <div className={styles.footer}>
        <div className={styles.footerDate}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </div>
    </aside>
  )
}
