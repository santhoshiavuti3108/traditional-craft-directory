const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_jwt_secret_for_automated_suite';
process.env.ADMIN_USERNAME = 'admin';
process.env.ADMIN_PASSWORD = 'TestAdminPassword123';

const app = require('../app');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('../seedData');

let server;
let baseUrl;

async function apiFetch(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('Traditional Craft Directory API', () => {
  before(async () => {
    await connectDB();
    await seedDatabase({ reset: true });
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
  });

  it('serves health check and seeded 10 crafts & 10 artisans', async () => {
    const health = await apiFetch('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');

    const craftsRes = await apiFetch('/api/crafts');
    assert.equal(craftsRes.status, 200);
    assert.equal(craftsRes.data.crafts.length, 10);

    const artisansRes = await apiFetch('/api/artisans');
    assert.equal(artisansRes.status, 200);
    assert.equal(artisansRes.data.artisans.length, 10);
  });

  it('filters artisans by category, region, and verified status', async () => {
    const res = await apiFetch('/api/artisans?region=Telangana&verified=true');
    assert.equal(res.status, 200);
    assert.equal(res.data.artisans.length, 1);
    assert.match(res.data.artisans[0].craftName, /Pochampally/i);
  });

  it('automatically increments viewCount when visiting /api/artisans/:id', async () => {
    const listRes = await apiFetch('/api/artisans?region=Telangana');
    const target = listRes.data.artisans[0];
    const initialViews = target.viewCount;

    const visit1 = await apiFetch(`/api/artisans/${target._id}`);
    assert.equal(visit1.status, 200);
    assert.equal(visit1.data.artisan.viewCount, initialViews + 1);

    const visit2 = await apiFetch(`/api/artisans/${target._id}?trackView=false`);
    assert.equal(visit2.data.artisan.viewCount, initialViews + 1);
  });

  it('registers new artisan with verified=false by default', async () => {
    const res = await apiFetch('/api/artisans/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Bhujodi Vankar Collective',
        craftName: 'Kutch Rogan & Ajrakh Craft',
        craftCategory: 'Natural Dye & Block Printing',
        specialization: 'Extra-Weft Kutchi Wool & Kala Cotton Shawls',
        yearsOfExperience: 21,
        region: 'Gujarat',
        culturalOrigin: 'Gujarat — Bhujodi Cluster',
        workshopAddress: 'Vankar Vas, Bhujodi, Kutch, Gujarat 370020',
        background: 'Family handloom weavers collaborating with natural dyers.',
        techniquesUsed: 'Pit-loom extra-weft weaving using indigenous kala cotton.',
        contactInfo: { phone: '+91-2832-240111', email: 'vankar@bhujodi.org' },
        artworkImages: [{ url: '/images/crafts/kutch-rogan-ajrakh.svg', caption: 'Kutch motif' }]
      })
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.artisan.verified, false);
    assert.equal(res.data.artisan.accuracyStatus, 'needs_review');
  });

  it('records buyer/researcher inquiry and increments artisan inquiryCount', async () => {
    const listRes = await apiFetch('/api/artisans?region=Bihar');
    const artisan = listRes.data.artisans[0];
    const prevInquiries = artisan.inquiryCount;

    const res = await apiFetch('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify({
        artisanId: artisan._id,
        senderName: 'Dr. Priya Nair',
        senderEmail: 'priya@heritage.edu',
        inquiryType: 'Research / Academic Study',
        message: 'Interested in documenting Mithila natural pigment recipes.'
      })
    });
    assert.equal(res.status, 201);

    const updated = await apiFetch(`/api/artisans/${artisan._id}?trackView=false`);
    assert.equal(updated.data.artisan.inquiryCount, prevInquiries + 1);
  });

  it('protects admin routes and computes all 5 KPIs after admin login', async () => {
    const unauth = await apiFetch('/api/admin/kpis');
    assert.equal(unauth.status, 401);

    const loginRes = await apiFetch('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        username: 'admin',
        password: 'TestAdminPassword123'
      })
    });
    assert.equal(loginRes.status, 200);
    const token = loginRes.data.token;
    assert.ok(token);

    const kpiRes = await apiFetch('/api/admin/kpis', {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(kpiRes.status, 200);
    const { kpis } = kpiRes.data;
    assert.ok(kpis.totalArtisans >= 10);
    assert.ok(kpis.totalProfileViews > 0);
    assert.equal(typeof kpis.userEngagementRate, 'number');
    assert.equal(typeof kpis.verifiedArtisanRatio, 'number');
    assert.equal(typeof kpis.platformAdoptionRate, 'number');
  });

  it('supports admin verification, taxonomy CRUD, and inquiry monitoring', async () => {
    const loginRes = await apiFetch('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'admin', password: 'TestAdminPassword123' })
    });
    const authHeader = { Authorization: `Bearer ${loginRes.data.token}` };

    // Verify pending artisan
    const pendingRes = await apiFetch('/api/artisans?verified=false');
    assert.ok(pendingRes.data.artisans.length >= 1);
    const pendingId = pendingRes.data.artisans[0]._id;

    const verifyRes = await apiFetch(`/api/artisans/${pendingId}/verify`, {
      method: 'PATCH',
      headers: authHeader,
      body: JSON.stringify({ verified: true, accuracyStatus: 'accurate' })
    });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.data.artisan.verified, true);

    // Create and delete a category
    const catCreate = await apiFetch('/api/taxonomy/categories', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({ name: 'Stone Carving', description: 'Traditional temple & architectural stone' })
    });
    assert.equal(catCreate.status, 201);
    const catDel = await apiFetch(`/api/taxonomy/categories/${catCreate.data.category._id}`, {
      method: 'DELETE',
      headers: authHeader
    });
    assert.equal(catDel.status, 200);

    // Create and delete a region
    const regCreate = await apiFetch('/api/taxonomy/regions', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({ state: 'Assam', culturalZone: 'North-East India', keyClusters: ['Sualkuchi'] })
    });
    assert.equal(regCreate.status, 201);
    const regDel = await apiFetch(`/api/taxonomy/regions/${regCreate.data.region._id}`, {
      method: 'DELETE',
      headers: authHeader
    });
    assert.equal(regDel.status, 200);

    // Update inquiry status
    const inqList = await apiFetch('/api/inquiries', { headers: authHeader });
    assert.ok(inqList.data.inquiries.length >= 1);
    const inqPatch = await apiFetch(`/api/inquiries/${inqList.data.inquiries[0]._id}`, {
      method: 'PATCH',
      headers: authHeader,
      body: JSON.stringify({ status: 'resolved' })
    });
    assert.equal(inqPatch.status, 200);
    assert.equal(inqPatch.data.inquiry.status, 'resolved');
  });
});
