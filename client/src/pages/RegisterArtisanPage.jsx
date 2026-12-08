import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, CheckCircle2, ShieldAlert, Send } from 'lucide-react';
import { api } from '../api';

export default function RegisterArtisanPage() {
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [crafts, setCrafts] = useState([]);

  const [form, setForm] = useState({
    name: '',
    submittedBy: 'artisan',
    craftName: '',
    craftCategory: '',
    specialization: '',
    yearsOfExperience: '',
    region: '',
    culturalOrigin: '',
    workshopAddress: '',
    background: '',
    techniquesUsed: '',
    giTagNumber: '',
    phone: '',
    email: '',
    websiteOrSocial: '',
    preferredContactMethod: 'Phone / WhatsApp'
  });

  const [artworkImages, setArtworkImages] = useState([{ url: '', caption: '' }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdArtisan, setCreatedArtisan] = useState(null);

  useEffect(() => {
    Promise.all([api.getTaxonomy(), api.getCrafts()])
      .then(([taxRes, craftRes]) => {
        setCategories(taxRes.categories || []);
        setRegions(taxRes.regions || []);
        setCrafts(craftRes.crafts || []);
      })
      .catch(() => {});
  }, []);

  const addImageRow = () => {
    setArtworkImages((prev) => [...prev, { url: '', caption: '' }]);
  };

  const removeImageRow = (index) => {
    setArtworkImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateImageRow = (index, field, value) => {
    setArtworkImages((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setCreatedArtisan(null);

    try {
      const cleanedImages = artworkImages
        .filter((img) => img.url.trim())
        .map((img) => ({ url: img.url.trim(), caption: img.caption.trim() }));

      const res = await api.registerArtisan({
        name: form.name,
        submittedBy: form.submittedBy,
        craftName: form.craftName,
        craftCategory: form.craftCategory,
        specialization: form.specialization,
        yearsOfExperience: Number(form.yearsOfExperience),
        region: form.region,
        culturalOrigin: form.culturalOrigin,
        workshopAddress: form.workshopAddress,
        background: form.background,
        techniquesUsed: form.techniquesUsed,
        giTagNumber: form.giTagNumber,
        contactInfo: {
          phone: form.phone,
          email: form.email,
          websiteOrSocial: form.websiteOrSocial,
          preferredContactMethod: form.preferredContactMethod
        },
        artworkImages: cleanedImages
      });

      setCreatedArtisan(res.artisan);
      setForm({
        name: '',
        submittedBy: 'artisan',
        craftName: '',
        craftCategory: '',
        specialization: '',
        yearsOfExperience: '',
        region: '',
        culturalOrigin: '',
        workshopAddress: '',
        background: '',
        techniquesUsed: '',
        giTagNumber: '',
        phone: '',
        email: '',
        websiteOrSocial: '',
        preferredContactMethod: 'Phone / WhatsApp'
      });
      setArtworkImages([{ url: '', caption: '' }]);
    } catch (err) {
      setError(err.message || 'Submission failed. Please verify all required fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 880 }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>Artisan &amp; Workshop Onboarding</h1>
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
            Submit your master artisan profile, family workshop, or cooperative society to the Traditional Craft
            Directory. All new submissions enter the queue with <code>verified: false</code> until reviewed by an
            administrator.
          </p>
        </div>

        <div className="alert alert-info" style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Verification Policy:</strong> Profiles appear immediately in the registry as <em>Pending Review</em>{' '}
            and receive the <strong>Verified Artisan</strong> badge once cluster location and technique details are
            validated in the Admin Dashboard.
          </div>
        </div>

        {createdArtisan && (
          <div className="alert alert-success" style={{ padding: '1.15rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontWeight: 700, marginBottom: '0.35rem' }}>
              <CheckCircle2 size={18} /> Registration Submitted Successfully
            </div>
            <p style={{ margin: '0 0 0.75rem' }}>
              <strong>{createdArtisan.name}</strong> has been registered with status{' '}
              <code>verified: {String(createdArtisan.verified)}</code> and is queued for administrative approval.
            </p>
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link to={`/artisans/${createdArtisan._id}`} className="btn btn-secondary btn-sm">
                View Submitted Profile
              </Link>
              <Link to="/artisans?verified=false" className="btn btn-outline btn-sm">
                View Pending Queue in Directory
              </Link>
            </div>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <form className="card" style={{ padding: '1.75rem' }} onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '1.65rem', marginBottom: '1rem' }}>1. Artisan / Guild Identity</h2>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Artisan or Cooperative Name *
              </label>
              <input
                id="reg-name"
                className="form-input"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Bhujodi Vankar Weaving Guild"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-submitter">
                Applicant Type *
              </label>
              <select
                id="reg-submitter"
                className="form-select"
                value={form.submittedBy}
                onChange={(e) => setForm({ ...form, submittedBy: e.target.value })}
              >
                <option value="artisan">Individual Master Artisan / Family Workshop</option>
                <option value="cooperative">Artisan Cooperative / Producer Society</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-craft-name">
                Traditional Craft Name *
              </label>
              <input
                id="reg-craft-name"
                className="form-input"
                list="seeded-craft-names"
                required
                value={form.craftName}
                onChange={(e) => setForm({ ...form, craftName: e.target.value })}
                placeholder="e.g., Pochampally Ikat Handloom"
              />
              <datalist id="seeded-craft-names">
                {crafts.map((c) => (
                  <option key={c._id} value={c.name} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-category">
                Craft Category *
              </label>
              <select
                id="reg-category"
                className="form-select"
                required
                value={form.craftCategory}
                onChange={(e) => setForm({ ...form, craftCategory: e.target.value })}
              >
                <option value="">Select a category...</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-spec">
                Craft Specialization *
              </label>
              <input
                id="reg-spec"
                className="form-input"
                type="text"
                required
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="e.g., Natural Indigo Dabu & Ajrakh Cotton Yardage"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-exp">
                Years of Craft Experience *
              </label>
              <input
                id="reg-exp"
                className="form-input"
                type="number"
                min="0"
                max="120"
                required
                value={form.yearsOfExperience}
                onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
                placeholder="e.g., 22"
              />
            </div>
          </div>

          <h2 style={{ fontSize: '1.65rem', margin: '1.25rem 0 1rem' }}>2. Region, Cluster &amp; Techniques</h2>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-region">
                State / Region *
              </label>
              <select
                id="reg-region"
                className="form-select"
                required
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              >
                <option value="">Select state/region...</option>
                {regions.map((r) => (
                  <option key={r._id} value={r.state}>
                    {r.state}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-origin">
                Cultural Origin / Cluster *
              </label>
              <input
                id="reg-origin"
                className="form-input"
                type="text"
                required
                value={form.culturalOrigin}
                onChange={(e) => setForm({ ...form, culturalOrigin: e.target.value })}
                placeholder="e.g., Gujarat — Bhujodi Kutch Cluster"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-address">
              Full Workshop / Cooperative Address *
            </label>
            <input
              id="reg-address"
              className="form-input"
              type="text"
              required
              value={form.workshopAddress}
              onChange={(e) => setForm({ ...form, workshopAddress: e.target.value })}
              placeholder="House/Plot No., Cluster Street, Village/Town, District, State, PIN"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-bg">
              Artisan Background &amp; Heritage Lineage *
            </label>
            <textarea
              id="reg-bg"
              className="form-textarea"
              required
              value={form.background}
              onChange={(e) => setForm({ ...form, background: e.target.value })}
              placeholder="Describe generational training, cooperative members, awards, or cluster heritage..."
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-tech">
              Techniques, Tools &amp; Raw Materials Used *
            </label>
            <textarea
              id="reg-tech"
              className="form-textarea"
              required
              value={form.techniquesUsed}
              onChange={(e) => setForm({ ...form, techniquesUsed: e.target.value })}
              placeholder="Detail step-by-step traditional techniques (e.g., pit-loom weaving, lost-wax beeswax threads, mineral pigments)..."
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-gi">
              GI Tag / Artisan ID Reference (Optional)
            </label>
            <input
              id="reg-gi"
              className="form-input"
              type="text"
              value={form.giTagNumber}
              onChange={(e) => setForm({ ...form, giTagNumber: e.target.value })}
              placeholder="e.g., GI-004 or Pahchan Artisan Card Reference"
            />
          </div>

          <h2 style={{ fontSize: '1.65rem', margin: '1.25rem 0 1rem' }}>3. Direct Contact Details</h2>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">
                Phone / WhatsApp
              </label>
              <input
                id="reg-phone"
                className="form-input"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91-..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <input
                id="reg-email"
                className="form-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="workshop@domain.org"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-web">
                Website or Portfolio Link
              </label>
              <input
                id="reg-web"
                className="form-input"
                type="text"
                value={form.websiteOrSocial}
                onChange={(e) => setForm({ ...form, websiteOrSocial: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-pref">
                Preferred Contact Channel
              </label>
              <select
                id="reg-pref"
                className="form-select"
                value={form.preferredContactMethod}
                onChange={(e) => setForm({ ...form, preferredContactMethod: e.target.value })}
              >
                <option value="Phone / WhatsApp">Phone / WhatsApp</option>
                <option value="Email">Email</option>
                <option value="In-Person Workshop Visit">In-Person Workshop Visit</option>
                <option value="Cooperative Office">Cooperative Office</option>
              </select>
            </div>
          </div>

          <h2 style={{ fontSize: '1.65rem', margin: '1.25rem 0 0.75rem' }}>4. Sample Artwork Image URLs</h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginTop: 0 }}>
            Provide public URLs (or local curated paths such as <code>/images/crafts/pochampally-ikat.svg</code>) for
            sample craft pieces.
          </p>

          <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.25rem' }}>
            {artworkImages.map((img, idx) => (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.4fr 1fr auto',
                  gap: '0.6rem',
                  alignItems: 'center'
                }}
              >
                <input
                  className="form-input"
                  type="text"
                  value={img.url}
                  onChange={(e) => updateImageRow(idx, 'url', e.target.value)}
                  placeholder="Image URL (https://... or /images/crafts/...)"
                  aria-label={`Artwork image URL ${idx + 1}`}
                />
                <input
                  className="form-input"
                  type="text"
                  value={img.caption}
                  onChange={(e) => updateImageRow(idx, 'caption', e.target.value)}
                  placeholder="Caption / technique note"
                  aria-label={`Artwork image caption ${idx + 1}`}
                />
                {artworkImages.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeImageRow(idx)}
                    aria-label="Remove image row"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
            <div>
              <button type="button" className="btn btn-outline btn-sm" onClick={addImageRow}>
                <Plus size={15} /> Add Another Artwork Image URL
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={16} />
            <span>{submitting ? 'Submitting Profile...' : 'Submit Artisan Profile for Verification'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
