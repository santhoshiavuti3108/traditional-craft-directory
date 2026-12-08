import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Award, Users, ArrowRight, Layers } from 'lucide-react';
import { api } from '../api';
import CraftImage from '../components/CraftImage';

export default function CraftsPage() {
  const [crafts, setCrafts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [region, setRegion] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getTaxonomy()
      .then((res) => {
        setCategories(res.categories || []);
        setRegions(res.regions || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.getCrafts({ search: search.trim(), category, region });
        if (active) setCrafts(res.crafts || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, region]);

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>Crafts &amp; Regional Heritage</h1>
          <p style={{ color: 'var(--ink-muted)', margin: 0, maxWidth: 760 }}>
            Explore authentic Indian craft traditions by Craft Name, Craft Category, Region of Origin, historical
            background, and traditional techniques. Each listing links directly to verified artisans practicing that
            craft.
          </p>
        </div>

        {/* Filters */}
        <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem', background: 'var(--surface-tinted)' }}>
          <div className="grid-3">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="craft-search">
                Search Craft or Technique
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-soft)' }}
                />
                <input
                  id="craft-search"
                  className="form-input"
                  style={{ paddingLeft: '2.1rem' }}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g., Ikat, Quartz, Lost-Wax, Ajrakh..."
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="craft-category">
                Craft Category
              </label>
              <select
                id="craft-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="craft-region">
                Region of Origin
              </label>
              <select
                id="craft-region"
                className="form-select"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                <option value="all">All Regions</option>
                {regions.map((r) => (
                  <option key={r._id} value={r.state}>
                    {r.state} ({r.culturalZone})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Crafts List */}
        {loading ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-muted)' }}>
            Loading craft traditions...
          </div>
        ) : crafts.length === 0 ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            No craft traditions matched your filters.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {crafts.map((craft) => (
              <article key={craft._id} className="card">
                <div className="grid-2" style={{ gap: 0 }}>
                  <div style={{ minHeight: '260px', maxHeight: '360px', overflow: 'hidden' }}>
                    <CraftImage
                      src={craft.imageUrl}
                      alt={craft.name}
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.65rem' }}>
                        <span className="badge badge-category">{craft.category}</span>
                        <span className="badge badge-gi">
                          <MapPin size={12} /> {craft.region}
                        </span>
                        {craft.giTagStatus && (
                          <span className="badge badge-verified">
                            <Award size={12} /> {craft.giTagStatus}
                          </span>
                        )}
                      </div>

                      <h2 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>{craft.name}</h2>
                      <div style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', marginBottom: '0.75rem' }}>
                        <strong>Cluster Location:</strong> {craft.clusterLocation}
                      </div>

                      <p style={{ fontSize: '0.94rem', color: 'var(--ink-muted)', marginBottom: '0.85rem' }}>
                        {craft.description}
                      </p>

                      <div
                        style={{
                          background: 'var(--surface-tinted)',
                          border: '1px solid var(--border-sand)',
                          borderRadius: '9px',
                          padding: '0.8rem 0.95rem',
                          marginBottom: '0.85rem',
                          fontSize: '0.88rem'
                        }}
                      >
                        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
                          <Layers size={14} color="var(--accent-terracotta)" /> Traditional Techniques:
                        </strong>
                        <div style={{ color: 'var(--ink-muted)' }}>{craft.techniques}</div>
                      </div>

                      {craft.materials?.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
                          {craft.materials.map((mat) => (
                            <span
                              key={mat}
                              style={{
                                fontSize: '0.76rem',
                                padding: '0.2rem 0.55rem',
                                borderRadius: '6px',
                                background: 'var(--bg-warm)',
                                color: 'var(--ink-indigo)'
                              }}
                            >
                              {mat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                        paddingTop: '0.85rem',
                        borderTop: '1px solid var(--border-sand)'
                      }}
                    >
                      <span style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Users size={16} color="var(--accent-olive)" />
                        <strong>{craft.artisanCount || 0}</strong> listed ({craft.verifiedArtisanCount || 0} verified)
                      </span>

                      <Link
                        to={`/artisans?craftName=${encodeURIComponent(craft.name)}`}
                        className="btn btn-primary btn-sm"
                      >
                        <span>View Artisans Practicing {craft.name}</span>
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
