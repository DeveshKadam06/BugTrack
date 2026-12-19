import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Clock3,
  Eye,
  Info,
  LayoutDashboard,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import "./App.css";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const localApiUrl = import.meta.env.DEV ? "http://localhost:5000" : "";
const apiOrigin = (configuredApiUrl || localApiUrl).replace(/\/+$/, "");
const API_URL = apiOrigin
  ? (apiOrigin.endsWith("/api/bugs") ? apiOrigin : `${apiOrigin}/api/bugs`)
  : "/api/bugs";

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Open",
  category: "Other",
};

function App() {
  const [bugs, setBugs] = useState([]);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [showForm, setShowForm] = useState(false);
  const [editingBugId, setEditingBugId] = useState(null);
  const [selectedBug, setSelectedBug] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [workspacePanel, setWorkspacePanel] = useState("");
  const [compactMode, setCompactMode] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState(EMPTY_FORM);
  const profileRef = useRef(null);
  const mobileProfileRef = useRef(null);

  const fetchBugs = useCallback(async () => {
    const response = await axios.get(API_URL, {
      params: { search, status, priority, category, sort },
    });
    setBugs(response.data.data);
  }, [search, status, priority, category, sort]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    const response = await axios.get(`${API_URL}/stats`);
    setStats(response.data.data);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError("");
    const [bugsResult, statsResult] = await Promise.allSettled([
      fetchBugs(),
      fetchStats(),
    ]);

    if (bugsResult.status === "rejected") {
      setBugs([]);
      setError(
        bugsResult.reason?.response?.data?.message ||
          "Unable to load bugs. Check whether the backend is running."
      );
    }

    if (statsResult.status === "rejected") {
      setStats(null);
    }

    setStatsLoading(false);
    setLoading(false);
  }, [fetchBugs, fetchStats]);

  useEffect(() => {
    const loadInitialData = async () => {
      await refreshAll();
    };
    loadInitialData();
  }, [refreshAll]);

  useEffect(() => {
    const closeProfile = (event) => {
      const clickedOutsideDesktop =
        profileRef.current && !profileRef.current.contains(event.target);
      const clickedOutsideMobile =
        mobileProfileRef.current && !mobileProfileRef.current.contains(event.target);
      if (clickedOutsideDesktop && clickedOutsideMobile) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", closeProfile);
    return () => document.removeEventListener("mousedown", closeProfile);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setShowForm(false);
      setSelectedBug(null);
      setDetailsError("");
      setDeleteTarget(null);
      setWorkspacePanel("");
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    if (!success) return undefined;
    const timer = window.setTimeout(() => setSuccess(""), 3500);
    return () => window.clearTimeout(timer);
  }, [success]);

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setEditingBugId(null);
    setShowForm(false);
  };

  const openCreateForm = () => {
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setEditingBugId(null);
    setShowForm(true);
  };

  const handleEdit = (bug) => {
    setEditingBugId(bug._id);
    setFormData({
      title: bug.title,
      description: bug.description,
      priority: bug.priority,
      status: bug.status,
      category: bug.category || "Other",
    });
    setFormErrors({});
    setShowForm(true);
  };

  const validateForm = () => {
    const errors = {};
    const title = formData.title.trim();
    const description = formData.description.trim();

    if (title.length < 3) errors.title = "Title must be at least 3 characters.";
    if (title.length > 120) errors.title = "Title cannot exceed 120 characters.";
    if (description.length < 10) {
      errors.description = "Description must be at least 10 characters.";
    }
    if (description.length > 3000) {
      errors.description = "Description cannot exceed 3000 characters.";
    }
    if (!["Low", "Medium", "High", "Critical"].includes(formData.priority)) {
      errors.priority = "Select a valid priority.";
    }
    if (!["Open", "In Progress", "Resolved"].includes(formData.status)) {
      errors.status = "Select a valid status.";
    }
    if (!["UI", "Backend", "Database", "Authentication", "Performance", "Other"].includes(formData.category)) {
      errors.category = "Select a valid category.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving || !validateForm()) return;

    setIsSaving(true);
    setError("");
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        status: formData.status,
        category: formData.category,
      };

      if (editingBugId) {
        await axios.put(`${API_URL}/${editingBugId}`, payload);
        setSuccess("Bug updated successfully.");
      } else {
        await axios.post(API_URL, payload);
        setSuccess("Bug created successfully.");
      }

      resetForm();
      await refreshAll();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save bug. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    setError("");
    try {
      const response = await axios.put(`${API_URL}/${id}`, { status: newStatus });
      if (selectedBug?._id === id) {
        setSelectedBug(response.data.data);
      }
      setSuccess("Bug status updated successfully.");
      await refreshAll();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update bug status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || isSaving) return;
    setIsSaving(true);
    setError("");
    try {
      await axios.delete(`${API_URL}/${deleteTarget._id}`);
      setSuccess("Bug deleted successfully.");
      setDeleteTarget(null);
      await refreshAll();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete bug.");
    } finally {
      setIsSaving(false);
    }
  };

  const openDetails = async (bug) => {
    setDetailsLoading(true);
    setDetailsError("");
    setSelectedBug(null);
    try {
      const response = await axios.get(`${API_URL}/${bug._id}`);
      setSelectedBug(response.data.data);
    } catch (err) {
      const statusCode = err.response?.status;
      setDetailsError(
        statusCode === 404
          ? "This bug no longer exists."
          : statusCode === 400
            ? "This bug ID is invalid."
            : err.response?.data?.message || "Unable to load bug details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
    setCategory("");
    setSort("newest");
    setPage(1);
  };

  const getPriorityClass = (value) => value.toLowerCase();

  const getStatusClass = (value) =>
    value === "In Progress" ? "in-progress" : value.toLowerCase();

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const totalPages = Math.max(1, Math.ceil(bugs.length / PAGE_SIZE));
  const pagedBugs = bugs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className={`app-layout ${compactMode ? "compact-layout" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Bug size={23} /></div>
          <span>BugTrack</span>
        </div>
        <div className="sidebar-label">WORKSPACE</div>
        <div className="nav-item active">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </div>

        <div className="profile-wrap" ref={profileRef}>
          {profileOpen && (
            <div className="profile-menu">
              <div className="profile-menu-header">
                <strong>Developer</strong>
                <small>BugTrack Workspace</small>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setWorkspacePanel("settings");
                }}
              >
                <Settings size={16} />
                Settings
              </button>
              <button type="button" onClick={() => {
                setProfileOpen(false);
                setWorkspacePanel("about");
              }}>
                <Info size={16} />
                About BugTrack
              </button>
            </div>
          )}
          <button
            type="button"
            className="sidebar-bottom"
            onClick={() => setProfileOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={profileOpen}
          >
            <div className="user-avatar">DK</div>
            <div className="profile-copy">
              <strong>Developer</strong>
              <small>BugTrack Workspace</small>
            </div>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span className="breadcrumb">Workspace / Dashboard</span>
          <div className="topbar-actions">
            <button className="primary-btn" onClick={openCreateForm}>
              <Plus size={18} /> Report Bug
            </button>
            <div className="mobile-profile" ref={mobileProfileRef}>
              {profileOpen && (
                <div className="profile-menu mobile-profile-menu">
                  <div className="profile-menu-header"><strong>Developer</strong><small>BugTrack Workspace</small></div>
                  <button type="button" onClick={() => {
                    setProfileOpen(false);
                    setWorkspacePanel("settings");
                  }}><Settings size={16} /> Settings</button>
                  <button type="button" onClick={() => {
                    setProfileOpen(false);
                    setWorkspacePanel("about");
                  }}><Info size={16} /> About BugTrack</button>
                </div>
              )}
              <button type="button" className="user-avatar topbar-avatar" onClick={() => setProfileOpen((open) => !open)} aria-label="Open workspace menu">
                DK
              </button>
            </div>
          </div>
        </header>

        {success && <div className="notification success-notification">{success}</div>}

        <section className="page-heading">
          <h1>Dashboard</h1>
          <p>Track, manage and resolve software issues.</p>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top"><span>Total Bugs</span><Bug size={20} /></div>
            <h2>{statsLoading ? "..." : stats ? stats.total : "Unavailable"}</h2><small>All reported issues</small>
          </div>
          <div className="stat-card">
            <div className="stat-top"><span>Open</span><AlertCircle size={20} /></div>
            <h2>{statsLoading ? "..." : stats ? stats.open : "Unavailable"}</h2><small>Awaiting attention</small>
          </div>
          <div className="stat-card">
            <div className="stat-top"><span>In Progress</span><Clock3 size={20} /></div>
            <h2>{statsLoading ? "..." : stats ? stats.inProgress : "Unavailable"}</h2><small>Currently being fixed</small>
          </div>
          <div className="stat-card">
            <div className="stat-top"><span>Resolved</span><CheckCircle2 size={20} /></div>
            <h2>{statsLoading ? "..." : stats ? stats.resolved : "Unavailable"}</h2><small>Successfully resolved</small>
          </div>
        </section>

        <section className="bugs-section">
          <div className="section-heading">
            <div>
              <h2>Recent Bugs</h2>
              <p>View and manage reported issues.</p>
            </div>
            <button className="refresh-btn" onClick={refreshAll} disabled={loading}>
              <RefreshCw size={16} className={loading ? "spinning" : ""} /> Refresh
            </button>
          </div>

          <div className="filter-bar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search title or description..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button type="button" className="clear-search" onClick={() => { setSearch(""); setPage(1); }} title="Clear search">
                  <X size={15} />
                </button>
              )}
            </div>
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            <select value={priority} onChange={(event) => { setPriority(event.target.value); setPage(1); }}>
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
            <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
              <option value="">All Categories</option>
              <option value="UI">UI</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="Authentication">Authentication</option>
              <option value="Performance">Performance</option>
              <option value="Other">Other</option>
            </select>
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} aria-label="Sort bugs">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priority">Highest priority</option>
            </select>
            {(search || status || priority || category || sort !== "newest") && (
              <button type="button" className="clear-filter-btn" onClick={clearFilters}>Clear filters</button>
            )}
          </div>

          {error && <div className="notification error-message">{error}</div>}

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>BUG ID</th>
                  <th>BUG DETAILS</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>CATEGORY</th>
                  <th>CREATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="7" className="empty-state"><span className="loading-spinner" />Loading bugs...</td></tr>
                ) : pagedBugs.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      <CircleDot size={28} /><strong>No bugs found</strong>
                      <span>Try changing your search or filters.</span>
                      {(search || status || priority || category || sort !== "newest") && (
                        <button type="button" className="text-btn" onClick={clearFilters}>Clear filters</button>
                      )}
                    </td>
                  </tr>
                ) : (
                  pagedBugs.map((bug) => (
                    <tr key={bug._id}>
                      <td><span className="table-bug-id">{bug._id.slice(-8)}</span></td>
                      <td>
                        <button type="button" className="bug-title-link" onClick={() => openDetails(bug)}>
                          {bug.title}
                        </button>
                        <span className="bug-description">{bug.description}</span>
                      </td>
                      <td><span className={`priority-badge ${getPriorityClass(bug.priority)}`}>{bug.priority}</span></td>
                      <td>
                        <select
                          className={`status-select ${getStatusClass(bug.status)}`}
                          value={bug.status}
                          disabled={updatingId === bug._id}
                          onChange={(event) => handleStatusChange(bug._id, event.target.value)}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                      <td><span className="category-badge">{bug.category || "Other"}</span></td>
                      <td>{formatDate(bug.createdAt).split(",")[0]}</td>
                      <td>
                        <button className="view-btn" title="View bug details" onClick={() => openDetails(bug)}><Eye size={17} /></button>
                        <button className="edit-btn" title="Edit bug" onClick={() => handleEdit(bug)}><Pencil size={17} /></button>
                        <button className="delete-btn" title="Delete bug" onClick={() => setDeleteTarget(bug)}><Trash2 size={17} /></button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <span>{bugs.length} matching bug(s) · Page {page} of {totalPages}</span>
            {totalPages > 1 && (
              <div className="pagination">
                <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>
                <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages}>Next</button>
              </div>
            )}
          </div>
        </section>
      </main>

      {showForm && (
        <div className="modal-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) resetForm();
        }}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="bug-form-title">
            <div className="modal-heading">
              <div><h2 id="bug-form-title">{editingBugId ? "Edit Bug" : "Report a New Bug"}</h2><p>Provide details about the issue.</p></div>
              <button className="close-btn" onClick={resetForm}><X size={21} /></button>
            </div>
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="bug-title">Bug Title</label>
              <input id="bug-title" type="text" maxLength="121" placeholder="e.g. Login button not working"
                value={formData.title} onChange={(event) => setFormData({ ...formData, title: event.target.value })}
                aria-invalid={Boolean(formErrors.title)} />
              {formErrors.title && <span className="field-error">{formErrors.title}</span>}

              <label htmlFor="bug-description">Description</label>
              <textarea id="bug-description" placeholder="Describe what happened..." rows="4" maxLength="3001"
                value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                aria-invalid={Boolean(formErrors.description)} />
              {formErrors.description && <span className="field-error">{formErrors.description}</span>}

              <label htmlFor="bug-priority">Priority</label>
              <select id="bug-priority" value={formData.priority} onChange={(event) => setFormData({ ...formData, priority: event.target.value })}>
                <option value="Low">Low</option><option value="Medium">Medium</option>
                <option value="High">High</option><option value="Critical">Critical</option>
              </select>
              {formErrors.priority && <span className="field-error">{formErrors.priority}</span>}

              <label htmlFor="bug-status">Status</label>
              <select id="bug-status" value={formData.status} onChange={(event) => setFormData({ ...formData, status: event.target.value })}>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              {formErrors.status && <span className="field-error">{formErrors.status}</span>}

              <label htmlFor="bug-category">Category / Module</label>
              <select id="bug-category" value={formData.category} onChange={(event) => setFormData({ ...formData, category: event.target.value })}>
                <option value="UI">UI</option>
                <option value="Backend">Backend</option>
                <option value="Database">Database</option>
                <option value="Authentication">Authentication</option>
                <option value="Performance">Performance</option>
                <option value="Other">Other</option>
              </select>
              {formErrors.category && <span className="field-error">{formErrors.category}</span>}

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={resetForm}>Cancel</button>
                <button type="submit" className="primary-btn" disabled={isSaving}>
                  {isSaving ? "Saving..." : editingBugId ? "Save Changes" : "Create Bug"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {(detailsLoading || detailsError) && (
        <div className="modal-overlay" role="presentation">
          <div className="modal details-modal" role="dialog" aria-modal="true" aria-labelledby="bug-details-title">
            <div className="modal-heading">
              <div><h2 id="bug-details-title">Bug Details</h2></div>
              <button className="close-btn" onClick={() => {
                setDetailsLoading(false);
                setDetailsError("");
              }}><X size={21} /></button>
            </div>
            {detailsLoading ? (
              <div className="details-loading"><span className="loading-spinner" />Loading bug details...</div>
            ) : (
              <div className="details-error">{detailsError}</div>
            )}
          </div>
        </div>
      )}

      {selectedBug && (
        <div className="modal-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedBug(null);
        }}>
          <div className="modal details-modal" role="dialog" aria-modal="true" aria-labelledby="bug-details-title">
            <div className="modal-heading">
              <div><h2 id="bug-details-title">Bug Details</h2><p>Complete issue information</p></div>
              <button className="close-btn" onClick={() => setSelectedBug(null)}><X size={21} /></button>
            </div>
            <dl className="details-grid">
              <div><dt>Bug ID</dt><dd className="bug-id">{selectedBug._id}</dd></div>
              <div><dt>Title</dt><dd>{selectedBug.title}</dd></div>
              <div className="full-width"><dt>Description</dt><dd>{selectedBug.description}</dd></div>
              <div><dt>Priority</dt><dd><span className={`priority-badge ${getPriorityClass(selectedBug.priority)}`}>{selectedBug.priority}</span></dd></div>
              <div><dt>Status</dt><dd><span className={`status-badge ${getStatusClass(selectedBug.status)}`}>{selectedBug.status}</span></dd></div>
              <div><dt>Category</dt><dd><span className="category-badge">{selectedBug.category || "Other"}</span></dd></div>
              <div><dt>Created</dt><dd>{formatDate(selectedBug.createdAt)}</dd></div>
              <div><dt>Last updated</dt><dd>{formatDate(selectedBug.updatedAt)}</dd></div>
            </dl>
            <div className="details-actions">
              <select
                className={`status-select ${getStatusClass(selectedBug.status)}`}
                value={selectedBug.status}
                disabled={updatingId === selectedBug._id}
                onChange={(event) => handleStatusChange(selectedBug._id, event.target.value)}
                aria-label="Change bug status"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              <button type="button" className="secondary-btn" onClick={() => {
                handleEdit(selectedBug);
                setSelectedBug(null);
              }}><Pencil size={16} /> Edit Bug</button>
              <button type="button" className="danger-outline-btn" onClick={() => {
                setDeleteTarget(selectedBug);
                setSelectedBug(null);
              }}><Trash2 size={16} /> Delete Bug</button>
            </div>
          </div>
        </div>
      )}

      {workspacePanel && (
        <div className="modal-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setWorkspacePanel("");
        }}>
          <div className="modal workspace-modal" role="dialog" aria-modal="true" aria-labelledby="workspace-panel-title">
            <div className="modal-heading">
              <div>
                <h2 id="workspace-panel-title">
                  {workspacePanel === "settings" ? "Workspace Settings" : "About BugTrack"}
                </h2>
              </div>
              <button className="close-btn" onClick={() => setWorkspacePanel("")}><X size={21} /></button>
            </div>
            {workspacePanel === "settings" ? (
              <div className="settings-panel">
                <label htmlFor="layout-density">Layout density</label>
                <select id="layout-density" value={compactMode ? "Compact" : "Comfortable"} onChange={(event) => setCompactMode(event.target.value === "Compact")}>
                  <option value="Comfortable">Comfortable</option>
                  <option value="Compact">Compact</option>
                </select>
                <p>This preference changes spacing for the current browser session.</p>
              </div>
            ) : (
              <div className="about-panel">
                <p><strong>BugTrack</strong> is a MERN-stack bug and issue management workspace.</p>
                <p>Built with React, Vite, Node.js, Express and MongoDB Atlas.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-overlay" role="presentation">
          <div className="modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
            <h2 id="delete-title">Delete this bug?</h2>
            <p><strong>{deleteTarget.title}</strong> will be permanently removed.</p>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setDeleteTarget(null)} disabled={isSaving}>Cancel</button>
              <button className="danger-btn" onClick={handleDelete} disabled={isSaving}>{isSaving ? "Deleting..." : "Delete Bug"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
