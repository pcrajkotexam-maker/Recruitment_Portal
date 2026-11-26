import { useEffect, useState } from 'react';
import UpdateCard from '../components/UpdateCard';
import AdminApplications from '../components/AdminApplications';
import { request } from '../utils/api';
import logo from '../assets/patel-computer-logo.jpg';
import './AdminUpdates.css';

const COLORS = [
  'header-rrb',
  'header-result',
  'header-call',
  'header-gsssb',
  'header-ojas',
  'header-pink',
  'header-red',
  'header-teal',
  'header-light-blue',
  'header-purple',
  'header-bmc',
];

const emptyForm = () => ({
  category: '',
  action: 'APPLY',
  title: '',
  details: '',
  color: COLORS[0],
  link: '#',
  publishedAt: new Date().toISOString().slice(0, 10),
});

function AdminUpdates({ darkMode, onToggleTheme }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [updates, setUpdates] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadUpdates() {
    const records = await request('/api/updates');
    setUpdates(records);
  }

  useEffect(() => {
    let active = true;

    request('/api/admin/session')
      .then(async () => {
        if (!active) return;
        setAuthenticated(true);
        await loadUpdates();
      })
      .catch((requestError) => {
        if (active && requestError.message !== 'Unauthorized') {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function login(event) {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await request('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      setAuthenticated(true);
      setCredentials({ username: '', password: '' });
      await loadUpdates();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveUpdate(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);

    try {
      await request(
        editingId ? `/api/updates/${editingId}` : '/api/updates',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(form),
        }
      );
      await loadUpdates();
      setForm(emptyForm());
      setEditingId('');
      setNotice(editingId ? 'Job update saved.' : 'Job update added.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(update) {
    setEditingId(update.id);
    setForm({
      category: update.category,
      action: update.action,
      title: update.title,
      details: update.details,
      color: update.color,
      link: update.link,
      publishedAt: new Date(update.publishedAt).toISOString().slice(0, 10),
    });
    setError('');
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteUpdate(id) {
    if (!window.confirm('Delete this job update?')) return;
    setError('');
    setNotice('');

    try {
      await request(`/api/updates/${id}`, { method: 'DELETE' });
      await loadUpdates();
      if (editingId === id) {
        setEditingId('');
        setForm(emptyForm());
      }
      setNotice('Job update deleted.');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function logout() {
    try {
      await request('/api/admin/logout', { method: 'POST' });
      setAuthenticated(false);
      setUpdates([]);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (checkingSession) {
    return <main className="admin-page"><p>Checking admin session…</p></main>;
  }

  if (!authenticated) {
    return (
      <main className="admin-page">
        <form className="admin-panel admin-login" onSubmit={login}>
          <img className="admin-login-logo" src={logo} alt="Patel Computers" />
          <a href="/" className="admin-back-link">← Back to job updates</a>
          <div className="admin-login-heading">
            <h1>Admin sign in</h1>
            <button
              className="theme-toggle"
              type="button"
              onClick={onToggleTheme}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'}`} />
            </button>
          </div>
          <label>
            Username
            <input
              autoComplete="username"
              required
              value={credentials.username}
              onChange={(event) =>
                setCredentials((current) => ({ ...current, username: event.target.value }))
              }
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={credentials.password}
              onChange={(event) =>
                setCredentials((current) => ({ ...current, password: event.target.value }))
              }
            />
          </label>
          {error && <p className="admin-message admin-error">{error}</p>}
          <button className="btn-orange" disabled={saving}>
            {saving ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-content">
        <header className="admin-heading">
          <div className="admin-heading-brand">
            <img className="admin-brand-logo" src={logo} alt="Patel Computers" />
            <div className="admin-heading-copy">
              <a href="/" className="admin-back-link">← View job updates</a>
              <h1>Manage job updates</h1>
              <p>Create, edit, or remove the cards shown on the home page.</p>
            </div>
          </div>
          <div className="admin-heading-actions">
            <a className="admin-secondary-button admin-nav-button" href="#applications">
              <i className="fas fa-users" aria-hidden="true" />
              Applications
            </a>
            <button
              className="theme-toggle"
              type="button"
              onClick={onToggleTheme}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'}`} />
            </button>
            {authenticated && (
              <button className="admin-secondary-button" onClick={logout}>Sign out</button>
            )}
          </div>
        </header>

        <form className="admin-panel admin-form" onSubmit={saveUpdate}>
          <h2>{editingId ? 'Edit job update' : 'Add a job update'}</h2>
          <div className="admin-form-grid">
            <label>
              Category
              <input name="category" maxLength="80" required value={form.category} onChange={updateForm} />
            </label>
            <label>
              Card action
              <input name="action" maxLength="30" required value={form.action} onChange={updateForm} />
            </label>
            <label className="admin-field-wide">
              Title
              <input name="title" maxLength="200" required value={form.title} onChange={updateForm} />
            </label>
            <label className="admin-field-wide">
              Details
              <textarea name="details" maxLength="2000" rows="3" value={form.details} onChange={updateForm} />
            </label>
            <label>
              Published date
              <input name="publishedAt" type="date" required value={form.publishedAt} onChange={updateForm} />
            </label>
            <label>
              Header color
              <select name="color" value={form.color} onChange={updateForm}>
                {COLORS.map((color) => <option key={color} value={color}>{color.replace('header-', '')}</option>)}
              </select>
            </label>
            <label className="admin-field-wide">
              Apply/download link
              <input name="link" maxLength="500" required value={form.link} onChange={updateForm} />
            </label>
          </div>
          {error && <p className="admin-message admin-error">{error}</p>}
          {notice && <p className="admin-message admin-success">{notice}</p>}
          <div className="admin-form-actions">
            <button className="btn-orange" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add job update'}
            </button>
            {editingId && (
              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => { setEditingId(''); setForm(emptyForm()); }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>

        <section className="admin-updates">
          <div className="admin-updates-heading">
            <div>
              <h2>Published updates</h2>
              <p>{updates.length} {updates.length === 1 ? 'card' : 'cards'} currently visible on the public page</p>
            </div>
          </div>
          {updates.length === 0 && <p>No job updates yet. Add one using the form above.</p>}
          <div className="admin-updates-grid">
            {updates.map((update) => (
              <article className="admin-update-item" key={update.id}>
                <UpdateCard job={update} adminPreview />
                <div className="admin-card-actions">
                  <button type="button" className="admin-secondary-button" onClick={() => startEditing(update)}>Edit</button>
                  <button type="button" className="admin-delete-button" onClick={() => deleteUpdate(update.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <AdminApplications />
      </div>
    </main>
  );
}

export default AdminUpdates;
