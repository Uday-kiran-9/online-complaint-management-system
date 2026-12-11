function PortalShell({
  account,
  navigation,
  onLogout,
  authBusy,
  children,
}) {
  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="portal-topline">
          <span>PUBLIC GRIEVANCE SERVICES</span>
          <span>Online service portal</span>
        </div>

        <div className="portal-brand-row">
          <div className="portal-mark" aria-hidden="true">OC</div>

          <div className="portal-brand-copy">
            <p>CIVIC SERVICES</p>
            <h1>Online Complaint Management System</h1>
            <span>Submit, manage, and track public service complaints</span>
          </div>

          {account && (
            <div className="portal-account">
              <div className="portal-account-copy">
                <strong>{account.fullName}</strong>
                <span>{account.role}</span>
              </div>
              <button
                type="button"
                className="portal-logout"
                onClick={onLogout}
                disabled={authBusy}
              >
                {authBusy ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="portal-workspace">
        <aside className="portal-sidebar">
          <p className="portal-sidebar-heading">WORKSPACE</p>
          <nav aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        <main className="portal-content">
          {children}
        </main>
      </div>

      <footer className="portal-footer">
        Online Complaint Management System
      </footer>
    </div>
  )
}

export default PortalShell