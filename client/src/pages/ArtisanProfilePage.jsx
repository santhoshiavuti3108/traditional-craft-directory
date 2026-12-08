import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Eye,
  MapPin,
  Award,
  Phone,
  Mail,
  Globe,
  Send,
  Hammer,
  CheckCircle2
} from 'lucide-react';
import { api } from '../api';
import CraftImage from '../components/CraftImage';

const INQUIRY_TYPES = [
  'Direct Sourcing / Bulk Order',
  'Research / Academic Study',
  'Workshop Visit',
  'Institutional Collaboration',
  'Custom Commission'
];

export default function ArtisanProfilePage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const incrementedForId = useRef(null);

  // Direct Buyer / Researcher Inquiry Form state
  const [form, setForm] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    senderOrganization: '',
    inquiryType: INQUIRY_TYPES[0],
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState('');
  const [inquiryError, setInquiryError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      setError('');
      try {
        // Guard against React StrictMode double mount incrementing viewCount twice in dev
        const shouldTrackView = incrementedForId.current !== id;
        incrementedForId.current = id;
        const res = await api.getArtisanById(id, shouldTrackView);
        if (active) setArtisan(res.artisan);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load artisan profile.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [id]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setInquiryError('');
    setInquirySuccess('');
    try {
      const res = await api.submitInquiry({
        artisanId: artisan._id,
        ...form
      });
      setInquirySuccess(res.message || 'Inquiry submitted directly to the workshop record.');
      setArtisan((prev) => (prev ? { ...prev, inquiryCount: (prev.inquiryCount || 0) + 1 } : prev));
      setForm({
        senderName: '',
        senderEmail: '',
        senderPhone: '',
        senderOrganization: '',
        inquiryType: INQUIRY_TYPES[0],
        message: ''
      });
    } catch (err) {
      setInquiryError(err.message || 'Could not submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="section">
        <div className="container">
          <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--ink-muted)' }}>
            Loading artisan workshop profile...
          </div>
        </div>
      </div>
    );
  }

  if (error || !artisan) {
    return (
      <div className="section">
        <div className="container">
          <div className="alert alert-error">{error || 'Artisan not found.'}</div>
          <Link to="/artisans" className="btn btn-outline">
            <ArrowLeft size={16} /> Back to Artisan Directory
          </Link>
        </div>
      </div>
    );
  }

  const gallery = artisan.artworkImages?.length
    ? artisan.artworkImages
    : [{ url: '/images/crafts/pochampally-ikat.svg', caption: artisan.craftName }];

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/artisans" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} /> Back to Artisan Directory
          </Link>
        </div>

        {/* Profile Header Card */}
        <div className="card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
            {artisan.verified ? (
              <span className="badge badge-verified">
                <BadgeCheck size={14} /> Verified Artisan / Guild
              </span>
            ) : (
              <span className="badge badge-pending">
                <Clock size={14} /> Pending Verification
              </span>
            )}
            <span className="badge badge-category">{artisan.craftCategory}</span>
            {artisan.giTagNumber && <span className="badge badge-gi">{artisan.giTagNumber}</span>}
            <span className="badge" style={{ background: 'var(--bg-warm)', color: 'var(--ink-indigo)' }}>
              <Eye size={13} /> {artisan.viewCount ?? 0} profile views
            </span>
          </div>

          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>{artisan.name}</h1>
          <div style={{ fontSize: '1.08rem', fontWeight: 600, color: 'var(--accent-terracotta)', marginBottom: '0.75rem' }}>
            {artisan.craftName} — {artisan.specialization}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.92rem', color: 'var(--ink-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={16} color="var(--accent-terracotta)" />
              <strong>Origin:</strong> {artisan.culturalOrigin} ({artisan.region})
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Award size={16} color="var(--accent-ochre)" />
              <strong>Experience:</strong> {artisan.yearsOfExperience} years
            </span>
          </div>
        </div>

        {/* Two-column Details & Direct Inquiry Form */}
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Left column: Background, Techniques, Workshop Address, Contact & Artwork */}
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '0.65rem' }}>Artisan Lineage &amp; Background</h2>
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>{artisan.background}</p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Hammer size={20} color="var(--accent-terracotta)" /> Techniques &amp; Craft Process
              </h2>
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>{artisan.techniquesUsed}</p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '0.85rem' }}>Workshop Address &amp; Direct Contact</h2>
              <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.94rem' }}>
                <div>
                  <strong>Workshop Address:</strong>
                  <div style={{ color: 'var(--ink-muted)' }}>{artisan.workshopAddress}</div>
                </div>
                {artisan.contactInfo?.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone size={16} color="var(--accent-olive)" />
                    <span>{artisan.contactInfo.phone}</span>
                  </div>
                )}
                {artisan.contactInfo?.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={16} color="var(--accent-terracotta)" />
                    <a href={`mailto:${artisan.contactInfo.email}`} style={{ textDecoration: 'underline' }}>
                      {artisan.contactInfo.email}
                    </a>
                  </div>
                )}
                {artisan.contactInfo?.websiteOrSocial && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Globe size={16} color="var(--ink-indigo)" />
                    <a
                      href={artisan.contactInfo.websiteOrSocial}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline' }}
                    >
                      {artisan.contactInfo.websiteOrSocial}
                    </a>
                  </div>
                )}
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
                  Preferred Contact Method: <strong>{artisan.contactInfo?.preferredContactMethod || 'Phone / WhatsApp'}</strong>
                </div>
              </div>
            </div>

            {/* Sample Artwork / Product Gallery */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '0.85rem' }}>Sample Artwork &amp; Craft Plates</h2>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {gallery.map((img, idx) => (
                  <figure key={`${img.url}-${idx}`} style={{ margin: 0 }}>
                    <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-sand)' }}>
                      <CraftImage
                        src={img.url}
                        alt={img.caption || `${artisan.name} sample craft`}
                        style={{ width: '100%', maxHeight: '340px' }}
                      />
                    </div>
                    {img.caption && (
                      <figcaption style={{ fontSize: '0.85rem', color: 'var(--ink-soft)', marginTop: '0.4rem' }}>
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Direct Buyer / Researcher Inquiry Form */}
          <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '90px' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>Direct Buyer / Researcher Inquiry</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>
              Send a direct message to <strong>{artisan.name}</strong> for ethical sourcing, custom commissions,
              academic research, or workshop visits. No middlemen or platform fees apply.
            </p>

            {inquirySuccess && (
              <div className="alert alert-success" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{inquirySuccess}</span>
              </div>
            )}
            {inquiryError && <div className="alert alert-error">{inquiryError}</div>}

            <form onSubmit={handleInquirySubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="inq-name">
                  Your Full Name *
                </label>
                <input
                  id="inq-name"
                  className="form-input"
                  type="text"
                  required
                  value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  placeholder="e.g., Kavita Rao"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inq-email">
                  Email Address *
                </label>
                <input
                  id="inq-email"
                  className="form-input"
                  type="email"
                  required
                  value={form.senderEmail}
                  onChange={(e) => setForm({ ...form, senderEmail: e.target.value })}
                  placeholder="you@institution.org"
                />
              </div>

              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="inq-phone">
                    Phone Number
                  </label>
                  <input
                    id="inq-phone"
                    className="form-input"
                    type="text"
                    value={form.senderPhone}
                    onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
                    placeholder="+91-..."
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="inq-org">
                    Organization / Studio
                  </label>
                  <input
                    id="inq-org"
                    className="form-input"
                    type="text"
                    value={form.senderOrganization}
                    onChange={(e) => setForm({ ...form, senderOrganization: e.target.value })}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inq-type">
                  Inquiry Purpose *
                </label>
                <select
                  id="inq-type"
                  className="form-select"
                  value={form.inquiryType}
                  onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
                >
                  {INQUIRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inq-msg">
                  Message &amp; Requirements *
                </label>
                <textarea
                  id="inq-msg"
                  className="form-textarea"
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your sourcing inquiry, research goal, or proposed workshop visit dates..."
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                <Send size={16} />
                <span>{submitting ? 'Sending Direct Inquiry...' : 'Send Direct Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
