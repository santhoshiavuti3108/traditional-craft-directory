import React from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Building2, ShieldCheck, BookOpenCheck, Scale, ArrowRight } from 'lucide-react';

const STATE_CORPORATIONS = [
  { state: 'Andhra Pradesh', body: 'Lepakshi — Andhra Pradesh Handicrafts Development Corporation (APHDC)' },
  { state: 'Karnataka', body: 'Cauvery — Karnataka State Handicrafts Development Corporation (KSHDC)' },
  { state: 'Telangana', body: 'Golconda — Telangana State Handicrafts Development Corporation (TSHDC)' },
  { state: 'Rajasthan', body: 'Rajasthali — Rajasthan Small Industries Corporation (RSIC)' },
  { state: 'Gujarat', body: 'Gurjari — Gujarat State Handloom & Handicrafts Development Corporation' },
  { state: 'Uttar Pradesh', body: 'UPICA & Gangotri — UP Export / Handicrafts Marketing & Development Corporations' },
  { state: 'Odisha', body: 'Utkalika & Boyanika — Odisha State Cooperative Handicrafts & Handloom Corporations' },
  { state: 'Bihar', body: 'Upendra Maharathi Shilp Anusandhan Sansthan (UMSAS), Patna' }
];

export default function AboutPage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 980 }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.45rem' }}>
            About, Institutional Support &amp; Ethical Resources
          </h1>
          <p style={{ color: 'var(--ink-muted)', margin: 0, maxWidth: 780 }}>
            Understanding the institutional ecosystem supporting Indian handicrafts, Geographical Indication (GI)
            protections, ethical direct sourcing standards, and the verification methodology powering this directory.
          </p>
        </div>

        {/* Ministry of Textiles */}
        <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Landmark size={22} color="var(--accent-terracotta)" /> Ministry of Textiles &amp; National Craft Bodies
          </h2>
          <p style={{ color: 'var(--ink-muted)' }}>
            At the national level, traditional craft preservation and artisan welfare in India are anchored by the{' '}
            <strong>Ministry of Textiles</strong> through two specialized offices:
          </p>
          <div className="grid-2" style={{ marginTop: '1rem' }}>
            <div style={{ background: 'var(--surface-tinted)', padding: '1.1rem', borderRadius: '10px', border: '1px solid var(--border-sand)' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.4rem' }}>
                Development Commissioner (Handicrafts)
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: 0 }}>
                Administers the <strong>Pahchan Artisan Identity Card</strong> registry, National Handicrafts
                Development Programme (NHDP), Ambedkar Hastshilp Vikas Yojana (AHVY) cluster formation, design
                workshops, and National Craft Awards.
              </p>
            </div>
            <div style={{ background: 'var(--surface-tinted)', padding: '1.1rem', borderRadius: '10px', border: '1px solid var(--border-sand)' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.4rem' }}>
                Development Commissioner (Handlooms)
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: 0 }}>
                Oversees Weavers’ Service Centres (WSCs), the <strong>Handloom Mark</strong> &amp;{' '}
                <strong>India Handloom Brand (IHB)</strong> authenticity tags, raw material yarn subsidies, and
                National Handloom Development Programme (NHDP) cluster upgrades.
              </p>
            </div>
          </div>
        </div>

        {/* State Handicrafts Development Corporations */}
        <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building2 size={22} color="var(--ink-indigo)" /> State Handicrafts Development Corporations
          </h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: '1rem' }}>
            State corporations coordinate craft emporia, artisan credit linkages, raw-material banks, and regional GI
            facilitation across key heritage clusters:
          </p>
          <div className="grid-2" style={{ gap: '0.75rem' }}>
            {STATE_CORPORATIONS.map((item) => (
              <div
                key={item.state}
                style={{
                  border: '1px solid var(--border-sand)',
                  borderRadius: '9px',
                  padding: '0.85rem 1rem',
                  background: 'var(--surface-tinted)'
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--accent-terracotta)' }}>{item.state}</div>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>{item.body}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Ethical Direct Sourcing */}
        <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Scale size={22} color="var(--accent-olive)" /> Ethical Direct Sourcing Charter
          </h2>
          <div className="grid-3">
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>1. Transparent Attribution</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: 0 }}>
                Always credit the exact craft cluster, GI designation, and artisan/cooperative name in research papers,
                exhibitions, and retail tags.
              </p>
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>2. Fair Advance &amp; Lead Times</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: 0 }}>
                Handmade ikat, kadhua brocade, and lost-wax casting require multi-week cycles. Direct buyers commit to
                realistic production timelines and upfront material advances.
              </p>
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>3. Zero Platform Lock-In</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: 0 }}>
                This directory intentionally excludes payment gateways and shipping middlemen—negotiations and
                settlements happen directly with artisans or their cooperatives.
              </p>
            </div>
          </div>
        </div>

        {/* Project Methodology */}
        <div className="card" style={{ padding: '1.75rem', background: 'var(--surface-tinted)' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpenCheck size={22} color="var(--accent-ochre)" /> Project &amp; Verification Methodology
          </h2>
          <ol style={{ margin: '0 0 1.25rem', paddingLeft: '1.25rem', color: 'var(--ink-muted)', display: 'grid', gap: '0.55rem' }}>
            <li>
              <strong>Cluster-First Taxonomy:</strong> Crafts are indexed strictly by Geographical Indication (GI)
              registry records, verified raw materials, and authentic cluster towns.
            </li>
            <li>
              <strong>Default Unverified Onboarding:</strong> Every self-registered artisan or cooperative profile
              starts with <code>verified: false</code> until an administrator validates workshop address, craft
              lineage, and technique accuracy.
            </li>
            <li>
              <strong>Ongoing Content Accuracy Audits:</strong> Administrators monitor incoming buyer/researcher
              inquiries and maintain accuracy flags (<code>accurate</code>, <code>needs_review</code>,{' '}
              <code>updated</code>) alongside live platform adoption and engagement KPIs.
            </li>
          </ol>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/artisans" className="btn btn-primary">
              <ShieldCheck size={16} /> Explore Verified Artisans
            </Link>
            <Link to="/register-artisan" className="btn btn-outline">
              <span>Register a Craft Workshop</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
