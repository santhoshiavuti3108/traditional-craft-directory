import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Handshake,
  Landmark,
  ArrowRight,
  Sparkles,
  MapPin,
  Users
} from 'lucide-react';
import { api } from '../api';
import CraftImage from '../components/CraftImage';
import ArtisanCard from '../components/ArtisanCard';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState(null);
  const [featuredCrafts, setFeaturedCrafts] = useState([]);
  const [featuredArtisans, setFeaturedArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [statsRes, craftsRes, artisansRes] = await Promise.all([
          api.getPublicStats(),
          api.getCrafts({ featured: 'true' }),
          api.getArtisans({ verified: 'true' })
        ]);
        if (!active) return;
        setStats(statsRes.stats);
        setFeaturedCrafts((craftsRes.crafts || []).slice(0, 6));
        setFeaturedArtisans((artisansRes.artisans || []).slice(0, 3));
      } catch (err) {
        console.error('Failed to load home overview:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/artisans?search=${encodeURIComponent(q)}` : '/artisans');
  };

  return (
    <div>
      {/* Hero & Mission Overview */}
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">
            <Sparkles size={14} /> Preserving Living Indian Heritage
          </div>
          <h1>Direct Connections to Verified Traditional Indian Artisans</h1>
          <p className="hero-lead">
            The Traditional Craft Directory is a transparent, non-commercial registry dedicated to preserving
            heritage craft clusters, reducing middleman dependency, and enabling direct ethical connections between
            master artisans, researchers, cultural institutions, and conscientious buyers.
          </p>

          <form className="hero-search-bar" onSubmit={handleQuickSearch} role="search">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by craft, state, technique, or cluster (e.g., Pochampally Ikat, Madhubani, Bidri)..."
              aria-label="Quick search artisans and crafts"
            />
            <button type="submit" className="btn btn-primary">
              <Search size={17} />
              <span>Search Directory</span>
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem' }}>
            <Link to="/artisans" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.96)' }}>
              Browse Verified Artisans
            </Link>
            <Link to="/crafts" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.96)' }}>
              Explore Craft Clusters
            </Link>
            <Link to="/register-artisan" className="btn btn-primary">
              Onboard Artisan Workshop
            </Link>
          </div>
        </div>
      </section>

      {/* Live KPI Stats */}
      <section className="container" style={{ marginTop: '-1.75rem', position: 'relative', zIndex: 10 }}>
        <div className="grid-4">
          <div className="kpi-card">
            <div className="kpi-value">{stats ? stats.verifiedArtisans : '—'}</div>
            <div className="kpi-label">Verified Artisans &amp; Guilds</div>
            <div className="kpi-sub">
              {stats ? `${stats.verifiedRatio}% verified out of ${stats.totalArtisans} listed` : 'Loading live registry'}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{stats ? stats.totalCrafts : '—'}</div>
            <div className="kpi-label">GI-Tagged &amp; Heritage Crafts</div>
            <div className="kpi-sub">Documented across authentic craft clusters</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{stats ? stats.totalRegions : '—'}</div>
            <div className="kpi-label">States &amp; Regions Mapped</div>
            <div className="kpi-sub">
              {stats ? `${stats.verifiedRegionsCount} states with active verified workshops` : 'Pan-India coverage'}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{stats ? stats.totalProfileViews.toLocaleString() : '—'}</div>
            <div className="kpi-label">Cumulative Workshop Views</div>
            <div className="kpi-sub">
              {stats ? `${stats.totalInquiries} direct buyer/researcher inquiries` : 'Live engagement metric'}
            </div>
          </div>
        </div>
      </section>

      {/* Mission Pillars */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: 680, marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '2.1rem', marginBottom: '0.5rem' }}>Why a Direct Heritage Directory Matters</h2>
            <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
              Traditional craftspeople frequently lose 40–70% of value to layered intermediaries while losing direct
              attribution for their techniques. Our platform restores visibility and agency.
            </p>
          </div>

          <div className="grid-3">
            <div className="card" style={{ padding: '1.5rem' }}>
              <ShieldCheck size={28} color="var(--accent-olive)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>Verified Cluster Authenticity</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', margin: 0 }}>
                Every artisan submission is held in review until verified against authentic cluster locations,
                technique records, and Geographical Indication (GI) heritage lineages.
              </p>
            </div>
            <div className="card" style={{ padding: '1.5rem' }}>
              <Handshake size={28} color="var(--accent-terracotta)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>Zero-Middleman Direct Inquiries</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', margin: 0 }}>
                Buyers, architects, museum curators, and researchers contact workshops directly—with zero platform
                commissions, no checkout lock-in, and complete workshop contact transparency.
              </p>
            </div>
            <div className="card" style={{ padding: '1.5rem' }}>
              <Landmark size={28} color="var(--accent-ochre)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>Technique &amp; Material Documentation</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', margin: 0 }}>
                Preserves granular process knowledge—from Pochampally double-ikat yarn tying to quartz-dough Jaipur
                Blue Pottery—for students, design institutes, and future generations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Verified Crafts */}
      <section className="section section-muted">
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.75rem'
            }}
          >
            <div>
              <h2 style={{ fontSize: '2.1rem', marginBottom: '0.4rem' }}>Featured Verified Craft Traditions</h2>
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                Curated GI-tagged clusters and living craft forms across India.
              </p>
            </div>
            <Link to="/crafts" className="btn btn-secondary">
              <span>Explore All Crafts</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-muted)' }}>
              Loading craft clusters...
            </div>
          ) : (
            <div className="grid-3">
              {featuredCrafts.map((craft) => (
                <article key={craft._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '185px', overflow: 'hidden' }}>
                    <CraftImage
                      src={craft.imageUrl}
                      alt={craft.name}
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                  <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
                      <span className="badge badge-category">{craft.category}</span>
                      <span className="badge badge-gi">{craft.region}</span>
                    </div>
                    <h3 style={{ fontSize: '1.4rem', marginBottom: '0.35rem' }}>{craft.name}</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: '0 0 0.9rem', flex: 1 }}>
                      {craft.description.slice(0, 145)}...
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: '0.75rem',
                        borderTop: '1px solid var(--border-sand)',
                        fontSize: '0.82rem',
                        color: 'var(--ink-soft)'
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <MapPin size={14} color="var(--accent-terracotta)" /> {craft.region}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Users size={14} color="var(--accent-olive)" /> {craft.verifiedArtisanCount || 0} verified
                      </span>
                    </div>
                    <Link
                      to={`/artisans?craftName=${encodeURIComponent(craft.name)}`}
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: '0.85rem' }}
                    >
                      View Practicing Artisans
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Verified Artisans */}
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.75rem'
            }}
          >
            <div>
              <h2 style={{ fontSize: '2.1rem', marginBottom: '0.4rem' }}>Verified Master Workshops</h2>
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                Connect directly with verified collectives and workshops across India.
              </p>
            </div>
            <Link to="/artisans" className="btn btn-primary">
              <span>Open Full Directory</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {featuredArtisans.map((artisan) => (
              <ArtisanCard key={artisan._id} artisan={artisan} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
