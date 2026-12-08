import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Clock, Eye, MapPin, Award, ArrowRight } from 'lucide-react';
import CraftImage from './CraftImage';

export default function ArtisanCard({ artisan }) {
  const coverImage = artisan.artworkImages?.[0]?.url || '/images/crafts/pochampally-ikat.svg';

  return (
    <article className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ position: 'relative', height: '190px', overflow: 'hidden' }}>
        <CraftImage
          src={coverImage}
          alt={`${artisan.name} — ${artisan.craftName}`}
          style={{ width: '100%', height: '100%' }}
        />
        <div
          style={{
            position: 'absolute',
            top: '0.75rem',
            left: '0.75rem',
            right: '0.75rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          {artisan.verified ? (
            <span className="badge badge-verified">
              <BadgeCheck size={14} /> Verified Artisan
            </span>
          ) : (
            <span className="badge badge-pending">
              <Clock size={14} /> Pending Review
            </span>
          )}
          <span
            className="badge"
            style={{
              background: 'rgba(27, 40, 56, 0.84)',
              color: '#fff',
              backdropFilter: 'blur(4px)'
            }}
          >
            <Eye size={13} /> {artisan.viewCount ?? 0} views
          </span>
        </div>
      </div>

      <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
          <span className="badge badge-category">{artisan.craftCategory}</span>
          {artisan.giTagNumber && <span className="badge badge-gi">{artisan.giTagNumber}</span>}
        </div>

        <h3 style={{ fontSize: '1.35rem', marginBottom: '0.35rem' }}>{artisan.name}</h3>
        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-terracotta)', marginBottom: '0.45rem' }}>
          {artisan.craftName}
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: '0 0 0.85rem', flex: 1 }}>
          {artisan.specialization}
        </p>

        <div
          style={{
            display: 'grid',
            gap: '0.35rem',
            fontSize: '0.82rem',
            color: 'var(--ink-soft)',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-sand)',
            marginBottom: '0.95rem'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={14} color="var(--accent-terracotta)" /> {artisan.culturalOrigin || artisan.region}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Award size={14} color="var(--accent-ochre)" /> {artisan.yearsOfExperience} years of craft lineage
          </span>
        </div>

        <Link to={`/artisans/${artisan._id}`} className="btn btn-outline" style={{ width: '100%' }}>
          <span>View Workshop &amp; Contact</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
