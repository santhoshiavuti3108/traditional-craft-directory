import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, RotateCcw } from 'lucide-react';
import { api } from '../api';
import ArtisanCard from '../components/ArtisanCard';

export default function DirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [region, setRegion] = useState(searchParams.get('region') || 'all');
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') || 'all');
  const [verified, setVerified] = useState(searchParams.get('verified') || 'all');
  const [craftName, setCraftName] = useState(searchParams.get('craftName') || 'all');

  const [artisans, setArtisans] = useState([]);
  const [meta, setMeta] = useState({ categories: [], regions: [], specializations: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getArtisanFilterMeta()
      .then((res) => setMeta(res))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.getArtisans({
          search: search.trim(),
          category,
          region,
          specialization,
          verified,
          craftName
        });
        if (active) setArtisans(res.artisans || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load artisan directory.');
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, region, specialization, verified, craftName]);

  // Sync filters to URL query parameters
  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('search', search.trim());
    if (category !== 'all') next.set('category', category);
    if (region !== 'all') next.set('region', region);
    if (specialization !== 'all') next.set('specialization', specialization);
    if (verified !== 'all') next.set('verified', verified);
    if (craftName !== 'all') next.set('craftName', craftName);
    setSearchParams(next, { replace: true });
  }, [search, category, region, specialization, verified, craftName, setSearchParams]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setRegion('all');
    setSpecialization('all');
    setVerified('all');
    setCraftName('all');
  };

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>Verified Artisan Directory</h1>
          <p style={{ color: 'var(--ink-muted)', margin: 0, maxWidth: 740 }}>
            Search verified Indian master artisans, cooperative guilds, and craft workshops by Craft Category,
            Region/State, Specialization, and Verification status. Click any profile to inspect techniques and send a
            direct inquiry.
          </p>
        </div>

        {/* Search & Filter Panel */}
        <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem', background: 'var(--surface-tinted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontWeight: 700 }}>
            <Filter size={16} color="var(--accent-terracotta)" />
            <span>Search &amp; Filter Registry</span>
          </div>

          <div className="grid-4" style={{ marginBottom: '0.85rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="dir-search">
                Keyword Search
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-soft)' }}
                />
                <input
                  id="dir-search"
                  className="form-input"
                  style={{ paddingLeft: '2.1rem' }}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Name, craft, cluster, technique..."
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="dir-category">
                Craft Category
              </label>
              <select
                id="dir-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {meta.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="dir-region">
                Region / State
              </label>
              <select
                id="dir-region"
                className="form-select"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                <option value="all">All States &amp; Regions</option>
                {meta.regions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="dir-verified">
                Verification Status
              </label>
              <select
                id="dir-verified"
                className="form-select"
                value={verified}
                onChange={(e) => setVerified(e.target.value)}
              >
                <option value="all">All Profiles</option>
                <option value="true">Verified Only</option>
                <option value="false">Pending Admin Review</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1rem'
            }}
          >
            <div className="form-group" style={{ marginBottom: 0, flex: '1 1 320px', maxWidth: 460 }}>
              <label className="form-label" htmlFor="dir-spec">
                Specialization
              </label>
              <select
                id="dir-spec"
                className="form-select"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
              >
                <option value="all">All Specializations</option>
                {meta.specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {craftName !== 'all' && (
                <span className="badge badge-gi">
                  Craft: {craftName}
                </span>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
                <RotateCcw size={14} /> Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {error && <div className="alert alert-error">{error}</div>}

        <div style={{ marginBottom: '1rem', fontSize: '0.92rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
          {loading ? 'Searching registry...' : `Showing ${artisans.length} artisan workshop${artisans.length === 1 ? '' : 's'}`}
        </div>

        {!loading && artisans.length === 0 ? (
          <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No matching artisan profiles found</h3>
            <p style={{ color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>
              Try clearing one or more filters or broadening your search keyword.
            </p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {artisans.map((artisan) => (
              <ArtisanCard key={artisan._id} artisan={artisan} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
