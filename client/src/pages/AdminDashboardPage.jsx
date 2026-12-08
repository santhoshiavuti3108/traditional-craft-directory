import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Layers,
  MessageSquare,
  BadgeCheck,
  XCircle,
  Pencil,
  Trash2,
  Plus,
  LogOut,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { api, getAdminToken, setAdminToken } from '../api';

const EMPTY_ARTISAN_FORM = {
  name: '',
  craftName: '',
  craftCategory: '',
  specialization: '',
  yearsOfExperience: 10,
  region: '',
  culturalOrigin: '',
  workshopAddress: '',
  background: '',
  techniquesUsed: '',
  giTagNumber: '',
  phone: '',
  email: '',
  imageUrl: '/images/crafts/pochampally-ikat.svg',
  verified: true
};

export default function AdminDashboardPage() {
  const [token, setToken] = useState(getAdminToken());
  const [adminUser, setAdminUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: '' });
  const [authError, setAuthError] = useState('');
  const [checkingAuth, setCheckingAuth] = useState(Boolean(getAdminToken()));

  const [activeTab, setActiveTab] = useState('artisans');
  const [kpis, setKpis] = useState(null);
  const [artisans, setArtisans] = useState([]);
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [bannerMsg, setBannerMsg] = useState('');
  const [bannerErr, setBannerErr] = useState('');

  // Artisan create/edit state
  const [showArtisanForm, setShowArtisanForm] = useState(false);
  const [editingArtisanId, setEditingArtisanId] = useState(null);
  const [artisanForm, setArtisanForm] = useState(EMPTY_ARTISAN_FORM);

  // Category & Region forms
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [regionForm, setRegionForm] = useState({
    state: '',
    culturalZone: '',
    keyClusters: '',
    description: ''
  });

  const loadDashboardData = useCallback(async () => {
    try {
      const [kpiRes, artRes, catRes, regRes, inqRes] = await Promise.all([
        api.getAdminKpis(),
        api.getArtisans(),
        api.getAllCategoriesAdmin(),
        api.getAllRegionsAdmin(),
        api.getInquiriesAdmin('all')
      ]);
      setKpis(kpiRes.kpis);
      setArtisans(artRes.artisans || []);
      setCategories(catRes.categories || []);
      setRegions(regRes.regions || []);
      setInquiries(inqRes.inquiries || []);
    } catch (err) {
      if (err.status === 401) {
        setAdminToken('');
        setToken('');
        setAdminUser(null);
      } else {
        setBannerErr(err.message);
      }
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api
      .adminMe()
      .then((res) => {
        setAdminUser(res.admin);
        return loadDashboardData();
      })
      .catch(() => {
        setAdminToken('');
        setToken('');
        setAdminUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, [token, loadDashboardData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await api.adminLogin(loginForm);
      setAdminToken(res.token);
      setToken(res.token);
      setAdminUser(res.admin);
    } catch (err) {
      setAuthError(err.message || 'Invalid credentials');
    }
  };

  const handleLogout = () => {
    setAdminToken('');
    setToken('');
    setAdminUser(null);
  };

  const notify = (msg) => {
    setBannerErr('');
    setBannerMsg(msg);
  };

  // Tab (a) Artisan Actions
  const handleToggleVerify = async (artisan) => {
    try {
      await api.verifyArtisanAdmin(artisan._id, { verified: !artisan.verified });
      notify(`${artisan.name} marked as ${!artisan.verified ? 'Verified' : 'Unverified'}.`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const handleDeleteArtisan = async (artisan) => {
    if (!window.confirm(`Delete artisan profile "${artisan.name}"? This cannot be undone.`)) return;
    try {
      await api.deleteArtisanAdmin(artisan._id);
      notify(`Deleted artisan profile: ${artisan.name}`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const openNewArtisanForm = () => {
    setEditingArtisanId(null);
    setArtisanForm({
      ...EMPTY_ARTISAN_FORM,
      craftCategory: categories[0]?.name || 'Handloom & Textiles',
      region: regions[0]?.state || 'Telangana'
    });
    setShowArtisanForm(true);
  };

  const openEditArtisanForm = (artisan) => {
    setEditingArtisanId(artisan._id);
    setArtisanForm({
      name: artisan.name || '',
      craftName: artisan.craftName || '',
      craftCategory: artisan.craftCategory || '',
      specialization: artisan.specialization || '',
      yearsOfExperience: artisan.yearsOfExperience ?? 0,
      region: artisan.region || '',
      culturalOrigin: artisan.culturalOrigin || '',
      workshopAddress: artisan.workshopAddress || '',
      background: artisan.background || '',
      techniquesUsed: artisan.techniquesUsed || '',
      giTagNumber: artisan.giTagNumber || '',
      phone: artisan.contactInfo?.phone || '',
      email: artisan.contactInfo?.email || '',
      imageUrl: artisan.artworkImages?.[0]?.url || '/images/crafts/pochampally-ikat.svg',
      verified: Boolean(artisan.verified)
    });
    setShowArtisanForm(true);
  };

  const handleSaveArtisan = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: artisanForm.name,
        craftName: artisanForm.craftName,
        craftCategory: artisanForm.craftCategory,
        specialization: artisanForm.specialization,
        yearsOfExperience: Number(artisanForm.yearsOfExperience),
        region: artisanForm.region,
        culturalOrigin: artisanForm.culturalOrigin,
        workshopAddress: artisanForm.workshopAddress,
        background: artisanForm.background,
        techniquesUsed: artisanForm.techniquesUsed,
        giTagNumber: artisanForm.giTagNumber,
        contactInfo: {
          phone: artisanForm.phone,
          email: artisanForm.email,
          preferredContactMethod: 'Phone / WhatsApp'
        },
        artworkImages: artisanForm.imageUrl
          ? [{ url: artisanForm.imageUrl, caption: artisanForm.craftName }]
          : [],
        verified: artisanForm.verified
      };

      if (editingArtisanId) {
        await api.updateArtisanAdmin(editingArtisanId, payload);
        notify(`Updated artisan profile: ${artisanForm.name}`);
      } else {
        await api.createArtisanAdmin(payload);
        notify(`Added new artisan profile: ${artisanForm.name}`);
      }
      setShowArtisanForm(false);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  // Tab (b) Category & Region Actions
  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.createCategoryAdmin(catForm);
      setCatForm({ name: '', description: '' });
      notify('Craft category added.');
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const handleToggleCategory = async (cat) => {
    try {
      await api.updateCategoryAdmin(cat._id, { isActive: !cat.isActive });
      notify(`Category "${cat.name}" ${!cat.isActive ? 'activated' : 'deactivated'}.`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const handleDeleteCategory = async (cat) => {
    try {
      await api.deleteCategoryAdmin(cat._id);
      notify(`Category "${cat.name}" deleted.`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const handleAddRegion = async (e) => {
    e.preventDefault();
    try {
      await api.createRegionAdmin(regionForm);
      setRegionForm({ state: '', culturalZone: '', keyClusters: '', description: '' });
      notify('Region/State added.');
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const handleToggleRegion = async (reg) => {
    try {
      await api.updateRegionAdmin(reg._id, { isActive: !reg.isActive });
      notify(`Region "${reg.state}" ${!reg.isActive ? 'activated' : 'deactivated'}.`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const handleDeleteRegion = async (reg) => {
    try {
      await api.deleteRegionAdmin(reg._id);
      notify(`Region "${reg.state}" deleted.`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  // Tab (c) Accuracy & Inquiries Actions
  const handleUpdateAccuracy = async (artisan, accuracyStatus) => {
    try {
      await api.verifyArtisanAdmin(artisan._id, { accuracyStatus });
      notify(`Content accuracy status for ${artisan.name} set to "${accuracyStatus}".`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  const handleUpdateInquiryStatus = async (inquiry, status) => {
    try {
      await api.updateInquiryAdmin(inquiry._id, { status });
      notify(`Inquiry from ${inquiry.senderName} marked "${status}".`);
      await loadDashboardData();
    } catch (err) {
      setBannerErr(err.message);
    }
  };

  if (checkingAuth) {
    return (
      <div className="section">
        <div className="container">
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            Verifying administrator session...
          </div>
        </div>
      </div>
    );
  }

  if (!token || !adminUser) {
    return (
      <div className="section">
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <ShieldCheck size={24} color="var(--accent-terracotta)" />
              <h1 style={{ fontSize: '2rem', margin: 0 }}>Admin Governance Portal</h1>
            </div>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
              Sign in to verify artisan submissions, manage categories and regional clusters, monitor content
              accuracy, and review platform KPIs.
            </p>

            <div className="alert alert-info" style={{ fontSize: '0.84rem' }}>
              <strong>Default Seeded Admin:</strong> username <code>admin</code> / password{' '}
              <code>CraftAdmin@2026</code> (configured in <code>server/.env</code>).
            </div>

            {authError && <div className="alert alert-error">{authError}</div>}

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-user">
                  Username or Email
                </label>
                <input
                  id="admin-user"
                  className="form-input"
                  type="text"
                  required
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-pass">
                  Password
                </label>
                <input
                  id="admin-pass"
                  className="form-input"
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter admin password"
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Sign In to Admin Dashboard
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const visibleInquiries =
    statusFilter === 'all' ? inquiries : inquiries.filter((inq) => inq.status === statusFilter);

  return (
    <div className="section">
      <div className="container">
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem'
          }}
        >
          <div>
            <h1 style={{ fontSize: '2.35rem', marginBottom: '0.25rem' }}>Admin Governance &amp; KPI Dashboard</h1>
            <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
              Signed in as <strong>{adminUser.username}</strong> ({adminUser.email})
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        {bannerMsg && <div className="alert alert-success">{bannerMsg}</div>}
        {bannerErr && <div className="alert alert-error">{bannerErr}</div>}

        {/* 5 Required KPI Cards */}
        <div className="grid-5" style={{ marginBottom: '2rem' }}>
          <div className="kpi-card">
            <div className="kpi-value">{kpis ? kpis.totalArtisans : '—'}</div>
            <div className="kpi-label">Artisans Listed</div>
            <div className="kpi-sub">
              {kpis ? `${kpis.verifiedArtisans} verified • ${kpis.pendingArtisans} pending` : ''}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{kpis ? kpis.totalProfileViews.toLocaleString() : '—'}</div>
            <div className="kpi-label">Profile View Count</div>
            <div className="kpi-sub">Cumulative workshop profile visits</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{kpis ? `${kpis.userEngagementRate}%` : '—'}</div>
            <div className="kpi-label">User Engagement Rate</div>
            <div className="kpi-sub">
              {kpis ? `${kpis.totalInquiries} inquiries / ${kpis.totalProfileViews} views` : ''}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{kpis ? `${kpis.verifiedArtisanRatio}%` : '—'}</div>
            <div className="kpi-label">Verified Artisan Ratio</div>
            <div className="kpi-sub">Share of directory profiles verified</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{kpis ? `${kpis.platformAdoptionRate}%` : '—'}</div>
            <div className="kpi-label">Platform Adoption Rate</div>
            <div className="kpi-sub">
              {kpis
                ? `${kpis.verifiedCategoriesCovered}/${kpis.activeCategories} categories • ${kpis.verifiedRegionsCovered}/${kpis.activeRegions} states`
                : ''}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'artisans'}
            className={`tab-btn ${activeTab === 'artisans' ? 'active' : ''}`}
            onClick={() => setActiveTab('artisans')}
          >
            <Users size={16} /> (a) Artisan Profiles ({artisans.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'taxonomy'}
            className={`tab-btn ${activeTab === 'taxonomy' ? 'active' : ''}`}
            onClick={() => setActiveTab('taxonomy')}
          >
            <Layers size={16} /> (b) Categories &amp; Regions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'monitoring'}
            className={`tab-btn ${activeTab === 'monitoring' ? 'active' : ''}`}
            onClick={() => setActiveTab('monitoring')}
          >
            <MessageSquare size={16} /> (c) Content Accuracy &amp; Inquiries ({inquiries.length})
          </button>
        </div>

        {/* TAB (a): Artisan Profiles CRUD & Verification */}
        {activeTab === 'artisans' && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}
            >
              <h2 style={{ fontSize: '1.65rem', margin: 0 }}>Manage &amp; Verify Artisan Profiles</h2>
              <button type="button" className="btn btn-primary btn-sm" onClick={openNewArtisanForm}>
                <Plus size={15} /> Add New Artisan Profile
              </button>
            </div>

            {showArtisanForm && (
              <form className="card" style={{ padding: '1.4rem', marginBottom: '1.5rem', background: 'var(--surface-tinted)' }} onSubmit={handleSaveArtisan}>
                <h3 style={{ fontSize: '1.45rem', marginBottom: '1rem' }}>
                  {editingArtisanId ? 'Edit Artisan Profile' : 'Add Verified Artisan Profile'}
                </h3>
                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Artisan / Guild Name *</label>
                    <input
                      className="form-input"
                      required
                      value={artisanForm.name}
                      onChange={(e) => setArtisanForm({ ...artisanForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Craft Name *</label>
                    <input
                      className="form-input"
                      required
                      value={artisanForm.craftName}
                      onChange={(e) => setArtisanForm({ ...artisanForm, craftName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select
                      className="form-select"
                      required
                      value={artisanForm.craftCategory}
                      onChange={(e) => setArtisanForm({ ...artisanForm, craftCategory: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Specialization *</label>
                    <input
                      className="form-input"
                      required
                      value={artisanForm.specialization}
                      onChange={(e) => setArtisanForm({ ...artisanForm, specialization: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Region / State *</label>
                    <select
                      className="form-select"
                      required
                      value={artisanForm.region}
                      onChange={(e) => setArtisanForm({ ...artisanForm, region: e.target.value })}
                    >
                      {regions.map((r) => (
                        <option key={r._id} value={r.state}>
                          {r.state}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Years of Experience *</label>
                    <input
                      className="form-input"
                      type="number"
                      min="0"
                      required
                      value={artisanForm.yearsOfExperience}
                      onChange={(e) => setArtisanForm({ ...artisanForm, yearsOfExperience: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Cultural Origin *</label>
                    <input
                      className="form-input"
                      required
                      value={artisanForm.culturalOrigin}
                      onChange={(e) => setArtisanForm({ ...artisanForm, culturalOrigin: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Workshop Address *</label>
                    <input
                      className="form-input"
                      required
                      value={artisanForm.workshopAddress}
                      onChange={(e) => setArtisanForm({ ...artisanForm, workshopAddress: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Background *</label>
                    <textarea
                      className="form-textarea"
                      required
                      value={artisanForm.background}
                      onChange={(e) => setArtisanForm({ ...artisanForm, background: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Techniques Used *</label>
                    <textarea
                      className="form-textarea"
                      required
                      value={artisanForm.techniquesUsed}
                      onChange={(e) => setArtisanForm({ ...artisanForm, techniquesUsed: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      className="form-input"
                      value={artisanForm.phone}
                      onChange={(e) => setArtisanForm({ ...artisanForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      className="form-input"
                      value={artisanForm.email}
                      onChange={(e) => setArtisanForm({ ...artisanForm, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Primary Artwork Image URL</label>
                    <input
                      className="form-input"
                      value={artisanForm.imageUrl}
                      onChange={(e) => setArtisanForm({ ...artisanForm, imageUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={artisanForm.verified}
                      onChange={(e) => setArtisanForm({ ...artisanForm, verified: e.target.checked })}
                    />
                    Mark profile as Verified
                  </label>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowArtisanForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm">
                      {editingArtisanId ? 'Save Changes' : 'Create Artisan'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Artisan / Cooperative</th>
                    <th>Craft &amp; Category</th>
                    <th>Region</th>
                    <th>Views / Inquiries</th>
                    <th>Verification</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {artisans.map((art) => (
                    <tr key={art._id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{art.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-soft)' }}>
                          {art.specialization}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{art.craftName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-soft)' }}>{art.craftCategory}</div>
                      </td>
                      <td>{art.region}</td>
                      <td>
                        {art.viewCount} views / {art.inquiryCount} inq
                      </td>
                      <td>
                        {art.verified ? (
                          <span className="badge badge-verified">Verified</span>
                        ) : (
                          <span className="badge badge-pending">Unverified</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleToggleVerify(art)}
                          >
                            {art.verified ? <XCircle size={14} /> : <BadgeCheck size={14} />}
                            <span>{art.verified ? 'Unverify' : 'Verify'}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditArtisanForm(art)}
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          <Link to={`/artisans/${art._id}`} className="btn btn-outline btn-sm" title="Open public page">
                            <ExternalLink size={14} />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteArtisan(art)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB (b): Manage Craft Categories & Regions */}
        {activeTab === 'taxonomy' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Categories Panel */}
            <div className="card" style={{ padding: '1.35rem' }}>
              <h2 style={{ fontSize: '1.6rem', marginBottom: '0.85rem' }}>Craft Categories ({categories.length})</h2>
              <form onSubmit={handleAddCategory} style={{ marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">New Category Name *</label>
                  <input
                    className="form-input"
                    required
                    value={catForm.name}
                    onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    placeholder="e.g., Bamboo & Cane Basketry"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input
                    className="form-input"
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    placeholder="Brief taxonomy scope..."
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Category
                </button>
              </form>

              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {categories.map((cat) => (
                  <div
                    key={cat._id}
                    style={{
                      border: '1px solid var(--border-sand)',
                      borderRadius: '9px',
                      padding: '0.75rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{cat.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>{cat.description}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleToggleCategory(cat)}
                      >
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteCategory(cat)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Regions Panel */}
            <div className="card" style={{ padding: '1.35rem' }}>
              <h2 style={{ fontSize: '1.6rem', marginBottom: '0.85rem' }}>Regions &amp; States ({regions.length})</h2>
              <form onSubmit={handleAddRegion} style={{ marginBottom: '1.25rem' }}>
                <div className="grid-2" style={{ gap: '0.65rem' }}>
                  <div className="form-group">
                    <label className="form-label">State / Region *</label>
                    <input
                      className="form-input"
                      required
                      value={regionForm.state}
                      onChange={(e) => setRegionForm({ ...regionForm, state: e.target.value })}
                      placeholder="e.g., Assam"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cultural Zone</label>
                    <input
                      className="form-input"
                      value={regionForm.culturalZone}
                      onChange={(e) => setRegionForm({ ...regionForm, culturalZone: e.target.value })}
                      placeholder="e.g., North-East India"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Key Craft Clusters (comma-separated)</label>
                  <input
                    className="form-input"
                    value={regionForm.keyClusters}
                    onChange={(e) => setRegionForm({ ...regionForm, keyClusters: e.target.value })}
                    placeholder="e.g., Sualkuchi, Sarthebari, Majuli"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Region
                </button>
              </form>

              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {regions.map((reg) => (
                  <div
                    key={reg._id}
                    style={{
                      border: '1px solid var(--border-sand)',
                      borderRadius: '9px',
                      padding: '0.75rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>
                        {reg.state}{' '}
                        <span style={{ fontWeight: 500, fontSize: '0.82rem', color: 'var(--ink-soft)' }}>
                          ({reg.culturalZone})
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>
                        Clusters: {reg.keyClusters?.join(', ') || '—'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleToggleRegion(reg)}
                      >
                        {reg.isActive ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteRegion(reg)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB (c): Monitor Content Accuracy & Inquiries */}
        {activeTab === 'monitoring' && (
          <div style={{ display: 'grid', gap: '1.75rem' }}>
            {/* Inquiries Table */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '0.85rem'
                }}
              >
                <h2 style={{ fontSize: '1.65rem', margin: 0 }}>Buyer &amp; Researcher Inquiries</h2>
                <select
                  className="form-select"
                  style={{ width: 'auto' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="forwarded">Forwarded</option>
                  <option value="resolved">Resolved</option>
                  <option value="flagged">Flagged</option>
                </select>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Target Artisan / Craft</th>
                      <th>Purpose &amp; Message</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleInquiries.map((inq) => (
                      <tr key={inq._id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{inq.senderName}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>{inq.senderEmail}</div>
                          {inq.senderOrganization && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                              {inq.senderOrganization}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{inq.artisanName}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>{inq.craftName}</div>
                        </td>
                        <td style={{ maxWidth: 380 }}>
                          <span className="badge badge-category" style={{ marginBottom: '0.35rem' }}>
                            {inq.inquiryType}
                          </span>
                          <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{inq.message}</div>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            value={inq.status}
                            onChange={(e) => handleUpdateInquiryStatus(inq, e.target.value)}
                          >
                            <option value="new">new</option>
                            <option value="reviewed">reviewed</option>
                            <option value="forwarded">forwarded</option>
                            <option value="resolved">resolved</option>
                            <option value="flagged">flagged</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Content Accuracy Audit Table */}
            <div>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} color="var(--accent-ochre)" /> Content Accuracy &amp; Cluster Audit
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Artisan Profile</th>
                      <th>GI / Verification Notes</th>
                      <th>Accuracy Status</th>
                      <th>Set Audit Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {artisans.map((art) => (
                      <tr key={art._id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{art.name}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>
                            {art.craftName} • {art.region}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', maxWidth: 360 }}>
                          {art.verificationNotes || 'No verification notes recorded yet.'}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              art.accuracyStatus === 'accurate' ? 'badge-verified' : 'badge-pending'
                            }`}
                          >
                            {art.accuracyStatus}
                          </span>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            value={art.accuracyStatus || 'accurate'}
                            onChange={(e) => handleUpdateAccuracy(art, e.target.value)}
                          >
                            <option value="accurate">accurate</option>
                            <option value="needs_review">needs_review</option>
                            <option value="updated">updated</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
