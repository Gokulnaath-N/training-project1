import { useEffect, useState } from 'react';
import { fetchStudentDashboard } from '../api/studentApi';

const navItems = [
  ['Overview', 'grid'], ['My Courses', 'book'], ['Assignments', 'check'],
  ['Schedule', 'calendar'], ['Grades', 'chart'], ['Resources', 'folder'],
];

function Icon({ name }) {
  const icons = {
    grid: '▦', book: '▤', check: '✓', calendar: '□', chart: '▥', folder: '◫',
    bell: '◌', search: '⌕', dots: '•••', logout: '↪', settings: '⚙',
  };
  return <span className="icon" aria-hidden="true">{icons[name] || '•'}</span>;
}

export default function DashboardPage({ user, token, onLogout }) {
  const [activeNav, setActiveNav] = useState('Overview');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchStudentDashboard(token)
      .then((result) => { if (active) setData(result); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [token]);

  if (error) return <div className="portal-state"><h2>Something went wrong</h2><p>{error}</p><button onClick={onLogout}>Sign out</button></div>;
  if (!data) return <div className="app-loader"><div className="loader-mark">N</div><p>Loading your dashboard...</p></div>;

  const firstName = user.fullName.split(' ')[0];
  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="portal">
      <aside className="sidebar">
        <div className="sidebar-brand"><div className="mini-logo">N</div><div><strong>Nexrole</strong><span>STUDENT PORTAL</span></div></div>
        <nav>
          <p className="nav-label">MAIN MENU</p>
          {navItems.map(([label, icon]) => (
            <button key={label} className={activeNav === label ? 'active' : ''} onClick={() => setActiveNav(label)}>
              <Icon name={icon} /><span>{label}</span>{label === 'Assignments' && <b>4</b>}
            </button>
          ))}
          <p className="nav-label nav-label-secondary">ACCOUNT</p>
          <button onClick={() => setActiveNav('Settings')}><Icon name="settings" /><span>Settings</span></button>
        </nav>
        <button className="logout-button" onClick={onLogout}><Icon name="logout" /><span>Log out</span></button>
      </aside>

      <section className="portal-main">
        <header className="topbar">
          <div>
            <p className="term-label">FALL SEMESTER 2026</p>
            <h1>{activeNav}</h1>
          </div>
          <div className="topbar-actions">
            <button className="search-button" aria-label="Search"><Icon name="search" /></button>
            <button className="notification-button" aria-label="Notifications"><Icon name="bell" /><span /></button>
            <div className="profile-chip"><div className="avatar">{initials}</div><div><strong>{user.fullName}</strong><span>Undergraduate</span></div></div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-banner">
            <div><p>MONDAY, DECEMBER 12</p><h2>Good morning, {firstName}</h2><span>Ready to continue your learning journey?</span></div>
            <div className="banner-art"><span /><span /><span /></div>
          </section>

          <section className="stats-grid">
            <StatCard label="Current GPA" value={data.stats.currentGpa.toFixed(2)} detail="↑ 0.12 this term" tone="blue" />
            <StatCard label="Credits completed" value={`${data.stats.creditsCompleted}`} detail="of 120 required" tone="purple" />
            <StatCard label="Courses in progress" value={data.stats.coursesInProgress} detail="Fall 2026" tone="orange" />
            <StatCard label="Attendance" value={`${data.stats.attendance}%`} detail="Excellent standing" tone="green" />
          </section>

          <div className="dashboard-grid">
            <section className="panel courses-panel">
              <PanelHeader title="My courses" action="View all" />
              <div className="course-list">
                {data.courses.map((course) => (
                  <article className="course-card" key={course.code}>
                    <div className="course-accent" style={{ background: course.color }} />
                    <div className="course-main"><p>{course.code}</p><h3>{course.name}</h3><span>{course.instructor}</span></div>
                    <div className="course-progress"><strong>{course.progress}%</strong><div><span style={{ width: `${course.progress}%`, background: course.color }} /></div></div>
                  </article>
                ))}
              </div>
            </section>

            <aside className="right-column">
              <section className="panel schedule-panel">
                <PanelHeader title="Today's schedule" action="See calendar" />
                <div className="schedule-list">
                  {data.schedule.map((item) => (
                    <article className="schedule-item" key={item.time}>
                      <time>{item.time}</time><div className={`timeline-dot ${item.color}`} /><div><h3>{item.title}</h3><p>{item.room} · {item.type}</p></div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="panel grades-panel">
                <PanelHeader title="Recent grades" action="View all" />
                <div className="grade-list">
                  {data.grades.slice(0, 3).map((grade) => (
                    <article key={grade.course}><div><strong>{grade.course}</strong><span>{grade.name}</span></div><b>{grade.grade}</b><em>{grade.score}%</em></article>
                  ))}
                </div>
              </section>
            </aside>

            <section className="panel assignments-panel">
              <PanelHeader title="Upcoming assignments" action="View all" />
              <div className="assignment-table">
                {data.assignments.map((assignment) => (
                  <article key={assignment.title}><div className={`assignment-icon ${assignment.accent}`}>✓</div><div className="assignment-title"><h3>{assignment.title}</h3><span>{assignment.course}</span></div><div className="assignment-due"><span>Due</span><strong>{assignment.due}</strong></div><span className={`status ${assignment.accent}`}>{assignment.status}</span></article>
                ))}
              </div>
            </section>

            <section className="panel announcements-panel">
              <PanelHeader title="Announcements" action="View all" />
              <div className="announcement-list">
                {data.announcements.map((item) => (
                  <article key={item.title}><span className="announcement-dot" /><div><h3>{item.title}</h3><p>{item.tag} · {item.time}</p></div></article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value, detail, tone }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><span>{tone === 'blue' ? '◎' : tone === 'purple' ? '◆' : tone === 'orange' ? '▣' : '↗'}</span></div><div><p>{label}</p><strong>{value}</strong><span>{detail}</span></div></article>;
}

function PanelHeader({ title, action }) {
  return <header className="panel-header"><h2>{title}</h2><button>{action} <span>→</span></button></header>;
}
