import { useEffect, useMemo, useState } from 'react';
import { fetchStudentDashboard } from '../api/studentApi';
import AsteriaChatbot from './AsteriaChatbot';

const NAV = ['Overview', 'My Courses', 'Assignments', 'Schedule', 'Grades', 'Resources'];

export default function NorthstarPortal({ user, token, onLogout }) {
  const [page, setPage] = useState('Overview');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [submitted, setSubmitted] = useState([]);
  const [completedResources, setCompletedResources] = useState([]);

  useEffect(() => {
    let live = true;
    fetchStudentDashboard(token).then((result) => live && setData(result)).catch((err) => live && setError(err.message));
    return () => { live = false; };
  }, [token]);

  const searchResults = useMemo(() => {
    if (!data || !query.trim()) return [];
    const text = query.toLowerCase();
    return [
      ...data.courses.map((item) => ({ title: item.name, type: 'Course', action: () => { setSelectedCourse(item); setSearchOpen(false); } })),
      ...data.assignments.map((item) => ({ title: item.title, type: 'Assignment', action: () => { setPage('Assignments'); setSearchOpen(false); } })),
    ].filter((item) => item.title.toLowerCase().includes(text));
  }, [data, query]);

  if (error) return <main className="ns-state"><div className="ns-loader">N</div><h2>Unable to load your portal</h2><p>{error}</p><button onClick={onLogout}>Sign out</button></main>;
  if (!data) return <main className="ns-state"><div className="ns-loader">N</div><p>Connecting to Nexrole...</p></main>;

  const firstName = user.fullName.split(' ')[0];

  return (
    <main className="ns-app">
      <aside className="ns-sidebar">
        <button className="ns-brand" onClick={() => setPage('Overview')}><span>N</span><div><strong>Nexrole</strong><small>STUDENT PORTAL</small></div></button>
        <nav>
          <p>WORKSPACE</p>
          {NAV.map((item) => (
            <button key={item} className={page === item ? 'active' : ''} onClick={() => setPage(item)}>
              <span className={`ns-nav-icon ni-${item.toLowerCase().replace(' ', '-')}`} />
              <span>{item}</span>
              {item === 'Assignments' && <b>{data.assignments.length - submitted.length}</b>}
            </button>
          ))}
          <p className="ns-account-label">ACCOUNT</p>
          <button className={page === 'Settings' ? 'active' : ''} onClick={() => setPage('Settings')}><span className="ns-nav-icon ni-settings" /><span>Settings</span></button>
        </nav>
        <button className="ns-logout" onClick={onLogout}><span>↪</span> Log out</button>
      </aside>

      <section className="ns-main">
        <header className="ns-header">
          <div><small>ACADEMIC YEAR 2026</small><h1>{page}</h1></div>
          <div className="ns-header-actions">
            <button className="ns-round" aria-label="Search" onClick={() => setSearchOpen(true)}>⌕</button>
            <button className="ns-round notification" aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}>◌<i /></button>
            <button className="ns-profile" onClick={() => setProfileOpen(!profileOpen)}>
              <span>{initials(user.fullName)}</span><div><strong>{user.fullName}</strong><small>Undergraduate</small></div><b>⌄</b>
            </button>
          </div>
          {notificationsOpen && <div className="ns-popover notifications-pop"><strong>Notifications</strong>{data.announcements.map((item) => <button key={item.title} onClick={() => { setNotificationsOpen(false); setPage('Overview'); }}><i /><div><b>{item.title}</b><small>{item.time}</small></div></button>)}</div>}
          {profileOpen && <div className="ns-popover profile-pop"><button onClick={() => setPage('Settings')}>View profile</button><button onClick={onLogout}>Sign out</button></div>}
        </header>

        {searchOpen && <div className="ns-modal-backdrop" onMouseDown={() => setSearchOpen(false)}><div className="ns-search-modal" onMouseDown={(e) => e.stopPropagation()}><div className="ns-search-input"><span>⌕</span><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses and assignments..." /><button onClick={() => setSearchOpen(false)}>Esc</button></div><div>{query ? searchResults.map((result) => <button key={result.title} onClick={result.action}><span>{result.type}</span><strong>{result.title}</strong><b>→</b></button>) : <p>Start typing to search your portal.</p>}</div></div></div>}

        {selectedCourse && <CourseModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />}

        <div className="ns-content">
          {page === 'Overview' && <Overview data={data} firstName={firstName} setPage={setPage} setSelectedCourse={setSelectedCourse} submitted={submitted} />}
          {page === 'My Courses' && <Courses data={data} setSelectedCourse={setSelectedCourse} />}
          {page === 'Assignments' && <Assignments data={data} submitted={submitted} setSubmitted={setSubmitted} />}
          {page === 'Schedule' && <Schedule data={data} />}
          {page === 'Grades' && <Grades data={data} />}
          {page === 'Resources' && <Resources completed={completedResources} setCompleted={setCompletedResources} />}
          {page === 'Settings' && <Settings user={user} />}
        </div>
      </section>
      <AsteriaChatbot />
    </main>
  );
}

function Overview({ data, firstName, setPage, setSelectedCourse, submitted }) {
  return <>
    <section className="ns-hero"><div className="ns-eyebrow"><i /> MONDAY, DECEMBER 12</div><h2>Good morning, {firstName}</h2><p>Your next class starts at 8:00 AM.</p><button onClick={() => setPage('Schedule')}>View today's schedule <span>→</span></button><div className="ns-orbit"><i /><i /><i /></div></section>
    <section className="ns-stats">
      <Stat label="Current GPA" value={data.stats.currentGpa.toFixed(2)} note="Up 0.12 this term" symbol="◎" />
      <Stat label="Credits completed" value={data.stats.creditsCompleted} note="Of 120 required" symbol="◆" />
      <Stat label="Courses in progress" value={data.stats.coursesInProgress} note="Fall 2026" symbol="▦" />
      <Stat label="Attendance" value={`${data.stats.attendance}%`} note="Excellent standing" symbol="↗" />
    </section>
    <div className="ns-grid">
      <section className="ns-panel ns-courses"><PanelTitle title="My courses" action="View all" onAction={() => setPage('My Courses')} /><div>{data.courses.map((course) => <button className="ns-course" key={course.code} onClick={() => setSelectedCourse(course)}><span style={{ background: course.color }} /><div><small>{course.code}</small><strong>{course.name}</strong><em>{course.instructor}</em></div><b>{course.progress}%</b></button>)}</div></section>
      <section className="ns-panel ns-schedule"><PanelTitle title="Today's schedule" action="Full calendar" onAction={() => setPage('Schedule')} /><div>{data.schedule.map((item) => <button key={item.time} onClick={() => setPage('Schedule')}><time>{item.time}</time><i className={item.color} /><div><strong>{item.title}</strong><small>{item.room} · {item.type}</small></div></button>)}</div></section>
      <section className="ns-panel ns-tasks"><PanelTitle title="Upcoming assignments" action="View all" onAction={() => setPage('Assignments')} /><div>{data.assignments.map((item) => <button key={item.title} onClick={() => setPage('Assignments')}><i>✓</i><div><strong>{item.title}</strong><small>{item.course}</small></div><em>{item.due}</em><b className={submitted.includes(item.title) ? 'submitted' : ''}>{submitted.includes(item.title) ? 'Submitted' : item.status}</b></button>)}</div></section>
      <section className="ns-panel ns-announcements"><PanelTitle title="Announcements" action="View all" onAction={() => setPage('Overview')} /><div>{data.announcements.map((item) => <button key={item.title} onClick={() => setPage('Overview')}><i /><div><strong>{item.title}</strong><small>{item.tag} · {item.time}</small></div></button>)}</div></section>
    </div>
  </>;
}

function Courses({ data, setSelectedCourse }) { return <><div className="ns-section-intro"><div><small>YOUR ENROLLMENT</small><h2>Fall semester courses</h2></div><button onClick={() => window.print()}>Print schedule</button></div><section className="ns-course-grid">{data.courses.map((course) => <article key={course.code}><div className="ns-course-cover" style={{ '--course': course.color }}><span>{course.code}</span><i /></div><div className="ns-course-body"><small>{course.code} · 4 CREDITS</small><h3>{course.name}</h3><p>{course.instructor}</p><div><span>Progress</span><b>{course.progress}%</b></div><div className="ns-progress"><i style={{ width: `${course.progress}%`, background: course.color }} /></div><button onClick={() => setSelectedCourse(course)}>Open course <span>→</span></button></div></article>)}</section></>; }

function Assignments({ data, submitted, setSubmitted }) { const [filter, setFilter] = useState('All'); const visible = filter === 'All' ? data.assignments : data.assignments.filter((item) => (submitted.includes(item.title) ? 'Submitted' : item.status) === filter); return <><div className="ns-section-intro"><div><small>ACADEMIC WORK</small><h2>Assignments</h2></div><div className="ns-tabs">{['All','In progress','Not started','Submitted'].map((item) => <button className={filter === item ? 'active' : ''} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div></div><section className="ns-work-list"><header><span>Assignment</span><span>Course</span><span>Due date</span><span>Status</span><span /></header>{visible.map((item) => { const done = submitted.includes(item.title); return <article key={item.title}><div><i>✓</i><strong>{item.title}</strong></div><span>{item.course}</span><span>{item.due}</span><b className={done ? 'submitted' : ''}>{done ? 'Submitted' : item.status}</b><button disabled={done} onClick={() => setSubmitted((old) => [...old, item.title])}>{done ? 'Submitted' : 'Submit'}</button></article>; })}</section></>; }

function Schedule({ data }) { return <><div className="ns-section-intro"><div><small>MONDAY, DECEMBER 12</small><h2>Today's schedule</h2></div><button onClick={() => alert('Calendar exported successfully.')}>Export calendar</button></div><section className="ns-timeline">{data.schedule.map((item, index) => <article key={item.time}><time>{item.time}</time><i className={item.color} /><div><small>0{index + 1} · {item.type}</small><h3>{item.title}</h3><p>{item.room}</p><button onClick={() => alert(`Opening directions to ${item.room}`)}>View location →</button></div></article>)}</section></>; }

function Grades({ data }) { return <><div className="ns-section-intro"><div><small>ACADEMIC PERFORMANCE</small><h2>Grades & GPA</h2></div><button onClick={() => window.print()}>Download report</button></div><div className="ns-grade-summary"><div><small>CUMULATIVE GPA</small><strong>3.72</strong><span>Dean's List</span></div><div><small>CREDIT HOURS</small><strong>86</strong><span>of 120 required</span></div><div><small>CLASS RANK</small><strong>Top 15%</strong><span>Undergraduate</span></div></div><section className="ns-grade-table"><header><span>Course</span><span>Assignment</span><span>Score</span><span>Grade</span></header>{data.grades.map((grade, index) => <article key={grade.course}><div><small>{grade.course}</small><strong>{grade.name}</strong></div><span>{['Midterm','Projects','Final average'][index % 3]}</span><span>{grade.score}%</span><b>{grade.grade}</b></article>)}</section></>; }

function Resources({ completed, setCompleted }) { const resources = [['Data Structures','Lecture notes & practice','CS301'],['Database Systems','SQL lab materials','CS315'],['Discrete Mathematics','Problem sets','MATH240'],['Technical Writing','Citation guides','ENG220'],['Career Services','Resume and interview','Career']]; return <><div className="ns-section-intro"><div><small>STUDENT LIBRARY</small><h2>Resources</h2></div><button onClick={() => alert('New resources request sent.')}>Request resource</button></div><section className="ns-resource-grid">{resources.map((item) => { const done = completed.includes(item[2]); return <article key={item[2]}><i>{item[2][0]}</i><div><small>{item[2]}</small><h3>{item[0]}</h3><p>{item[1]}</p></div><button className={done ? 'done' : ''} onClick={() => setCompleted((old) => done ? old : [...old, item[2]])}>{done ? 'Saved ✓' : 'Save resource'}</button></article>; })}</section></>; }

function Settings({ user }) { const [saved, setSaved] = useState(false); return <><div className="ns-section-intro"><div><small>ACCOUNT</small><h2>Profile settings</h2></div></div><section className="ns-settings"><div className="ns-settings-profile"><span>{initials(user.fullName)}</span><div><h3>{user.fullName}</h3><p>{user.email}</p></div></div><label>Full name<input defaultValue={user.fullName} /></label><label>Email address<input defaultValue={user.email} type="email" /></label><label>Academic program<input defaultValue="Bachelor of Computer Science" /></label><label>Notifications<select defaultValue="All"><option>All</option><option>Important only</option><option>None</option></select></label><button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2200); }}>{saved ? 'Changes saved ✓' : 'Save changes'}</button></section></>; }

function PanelTitle({ title, action, onAction }) { return <header><h2>{title}</h2><button onClick={onAction}>{action} <span>→</span></button></header>; }
function Stat({ label, value, note, symbol }) { return <article><i>{symbol}</i><div><small>{label}</small><strong>{value}</strong><span>{note}</span></div></article>; }
function CourseModal({ course, onClose }) { return <div className="ns-modal-backdrop" onMouseDown={onClose}><section className="ns-course-modal" onMouseDown={(e) => e.stopPropagation()}><button className="ns-modal-close" onClick={onClose}>×</button><span className="ns-modal-code" style={{ background: course.color }}>{course.code}</span><small>{course.code} · FALL 2026</small><h2>{course.name}</h2><p>Instructor: <strong>{course.instructor}</strong></p><div className="ns-modal-info"><div><small>Class time</small><strong>{course.time}</strong></div><div><small>Course progress</small><strong>{course.progress}%</strong></div></div><button className="ns-primary-action" onClick={onClose}>Continue to course</button></section></div>; }
function initials(name) { return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(); }
