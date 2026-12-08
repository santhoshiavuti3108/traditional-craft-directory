# Product Requirements Document (PRD): Traditional Craft Directory

**Version:** 1.0 (Phase 1)  
**Product Name:** Traditional Craft Directory  
**Target Domain:** Indian Heritage Handicrafts, GI-Tagged Clusters & Direct Buyer-Artisan Discovery  

---

## 1. Context & Background

India is home to one of the world’s richest living craft ecosystems, encompassing hundreds of Geographical Indication (GI)-tagged handloom, folk painting, woodcraft, pottery, metalcraft, and natural-dye traditions across distinct regional clusters. Despite growing domestic and international demand for authentic handmade heritage works, traditional craftspeople frequently operate in geographically isolated clusters without verified digital presence.

Existing online channels are predominantly commercial marketplaces optimized for consumer e-commerce, discounting, and high platform commissions. Researchers, museum curators, ethical interior/textile buyers, and institutional patrons lack a reliable, non-commercial, cluster-verified public directory where authentic master artisans and cooperative guilds can be discovered directly.

---

## 2. Problem Statement

Traditional Indian artisans and cooperative guilds face three structural barriers:
1. **Middleman Dependency & Margin Erosion:** Multi-tier intermediaries capture 40–70% of final transaction value while obscuring the identity and cluster origin of the original maker.
2. **Lack of Verified Authenticity & Attribution:** Powerloom imitations and unverified resellers dilute GI-tagged heritage traditions (such as Pochampally Ikat, Banarasi Kadhua Brocade, and Jaipur Blue Pottery).
3. **Fragmented Craft & Technique Documentation:** Buyers, students, and cultural researchers lack a unified directory connecting authentic technique metadata, workshop addresses, and direct artisan contact channels.

---

## 3. Primary & Secondary Objectives

### Primary Objectives
- **Verified Artisan & Cluster Discovery:** Provide a fast, searchable, filterable public directory of verified Indian traditional artisans and craft cooperatives across authentic GI-tagged clusters.
- **Zero-Middleman Direct Connections:** Enable buyers, architects, curators, and academic researchers to contact workshops directly via transparent contact records and an integrated direct inquiry workflow.
- **Governed Verification Pipeline:** Ensure every self-submitted artisan registration defaults to unverified (`verified: false`) until validated by platform administrators.

### Secondary Objectives
- **Heritage & Technique Preservation:** Document historical origins, raw materials, and granular step-by-step craft processes (e.g., lost-wax *cire perdue*, double-ikat *asu* winding, quartz-dough glazing).
- **Institutional Alignment:** Surface reference guidance on the Ministry of Textiles, Office of Development Commissioner (Handicrafts/Handlooms), State Handicrafts Development Corporations, and ethical direct sourcing standards.
- **Governance Telemetry:** Track platform health through real-time KPIs—listed artisans, profile views, engagement rate, verified artisan ratio, and regional/category adoption rate.

---

## 4. Scope (In-Scope vs. Out-of-Scope — Phase 1)

### In-Scope (Phase 1)
1. **7 Connected Web Pages:**
   - Home Page (`/`) with mission overview, featured verified crafts, live KPI stats, and quick search.
   - Verified Artisan Directory (`/artisans`) with keyword search and multi-dimensional filters (Craft Category, Region/State, Specialization, Verified status) plus profile view counts.
   - Artisan Profile & Workshop Page (`/artisans/:id`) with automatic `viewCount` increment, complete workshop/technique/contact details, artwork gallery, and Direct Buyer/Researcher Inquiry form.
   - Crafts & Regional Heritage Page (`/crafts`) browsing GI-tagged craft traditions with direct links to practicing artisans.
   - Artisan Onboarding / Registration Page (`/register-artisan`) with artwork image URL inputs and forced `verified: false` moderation default.
   - Protected Admin Dashboard (`/admin`) with JWT authentication, 5 governance KPIs, and 3 operational tabs: (a) Artisan CRUD & Verification, (b) Craft Categories & Regions taxonomy management, and (c) Content Accuracy & Inquiry monitoring.
   - About, Institutional Support & Resources Page (`/about`) detailing Ministry of Textiles bodies, state craft corporations, and ethical sourcing principles.
2. **Authentic Verified Seed Data (`server/seed.js`):** 10 verifiable Indian craft clusters and artisan/cooperative profiles (no placeholder or dummy text).

### Out-of-Scope (Explicitly Excluded in Phase 1)
- **Online Payments & E-Commerce Checkout:** No shopping carts, payment gateways, escrow, invoicing, or platform commissions.
- **Logistics & Delivery Tracking:** No courier APIs, shipment tracking, warehouse inventory, or order fulfillment pipelines.
- **AI Recommendations:** No machine-learning recommender engines, automated personalization, or generative chat widgets.

---

## 5. Functional & Non-Functional Requirements

### Functional Requirements
| ID | Requirement | Endpoint / Page |
| --- | --- | --- |
| FR-01 | Public home overview displaying live KPIs, featured crafts, featured verified artisans, and quick search redirect. | `GET /api/stats/public`, `/` |
| FR-02 | Directory search and filtering by keyword, Craft Category, Region/State, Specialization, Craft Name, and Verified status. | `GET /api/artisans`, `/artisans` |
| FR-03 | Automatic atomic increment of `viewCount` when visiting an artisan profile page. | `GET /api/artisans/:id` |
| FR-04 | Direct Buyer/Researcher inquiry submission linked to target artisan and incrementing `inquiryCount`. | `POST /api/inquiries`, `/artisans/:id` |
| FR-05 | Craft heritage browsing by name, category, region, description, and techniques, linking to practicing artisans. | `GET /api/crafts`, `/crafts` |
| FR-06 | Public artisan onboarding form enforcing `verified: false` and `accuracyStatus: 'needs_review'` on creation. | `POST /api/artisans/register`, `/register-artisan` |
| FR-07 | Protected Admin authentication via JWT (`/api/admin/login`, `/api/admin/me`) and live KPI aggregation (`/api/admin/kpis`). | `/admin` |
| FR-08 | Admin Tab (a): Create, edit, verify/unverify (`PATCH /api/artisans/:id/verify`), and delete artisan profiles. | `/admin` |
| FR-09 | Admin Tab (b): Create, toggle active state, and delete Craft Categories and Regions/States. | `/api/taxonomy/*`, `/admin` |
| FR-10 | Admin Tab (c): Monitor incoming inquiries (status workflow: `new`, `reviewed`, `forwarded`, `resolved`, `flagged`) and audit artisan content accuracy (`accurate`, `needs_review`, `updated`). | `/api/inquiries`, `/admin` |

### Non-Functional Requirements
- **Security:** Password hashing via `bcryptjs`, stateless JWT verification (`12h` expiry) for all admin endpoints, HTTP security headers via `helmet`, parameterized Mongoose queries, and regex escaping for search inputs.
- **Performance:** Indexed Mongoose fields (`craftCategory`, `region`, `verified`, text search indexes) and debounced frontend filter queries (`180ms`).
- **Reliability & Fallbacks:** Graceful image fallback component (`CraftImage.jsx`), curated local SVG craft plates with zero external CDN failures, and strict SPA routing fallback (`vercel.json` / `_redirects`).
- **Accessibility & Responsiveness:** Semantic HTML landmarks, labeled form inputs, high-contrast typography, and responsive grids across desktop, tablet, and mobile viewports.

---

## 6. Tech Stack

- **Frontend:** React.js 19, React Router DOM v7, Vite 6, Lucide React icons, custom CSS design system (`Cormorant Garamond` + `Plus Jakarta Sans`).
- **Backend:** Node.js, Express.js 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `dotenv`.
- **Database:** MongoDB (MongoDB Atlas for production; local MongoDB or `mongodb-memory-server` for zero-setup evaluation).
- **Testing:** Node.js built-in test runner (`node --test`) verifying API health, seed integrity, view increment, registration `verified: false`, inquiry workflow, and admin RBAC/KPIs.

---

## 7. Database Schema (MongoDB / Mongoose)

### `Artisan` (`server/models/Artisan.js`)
- `name` (String, required)
- `craft` (ObjectId, ref `Craft`)
- `craftName` (String, required, indexed)
- `craftCategory` (String, required, indexed)
- `specialization` (String, required)
- `yearsOfExperience` (Number, required, min 0)
- `region` (String, required, indexed)
- `culturalOrigin` (String, required)
- `workshopAddress` (String, required)
- `background` (String, required)
- `techniquesUsed` (String, required)
- `contactInfo`: `{ phone, email, websiteOrSocial, preferredContactMethod }`
- `artworkImages`: `[{ url, caption }]`
- `giTagNumber` (String)
- `verified` (Boolean, default `false`, indexed)
- `verificationNotes` (String)
- `accuracyStatus` (Enum: `accurate` | `needs_review` | `updated`, default `accurate`)
- `accuracyNotes` (String)
- `viewCount` (Number, default `0`)
- `inquiryCount` (Number, default `0`)
- `featured` (Boolean, default `false`)
- `submittedBy` (Enum: `artisan` | `cooperative` | `admin`)
- `timestamps`

### `Craft` (`server/models/Craft.js`)
- `name` (String, unique, required)
- `slug` (String, unique, required)
- `category` (String, required, indexed)
- `region` (String, required, indexed)
- `clusterLocation` (String, required)
- `giTagStatus` (String)
- `description` (String, required)
- `techniques` (String, required)
- `materials` ([String])
- `historicalOrigin` (String)
- `imageUrl` (String)
- `featured` (Boolean)
- `isActive` (Boolean)

### `Category` & `Region` (`server/models/Category.js`, `server/models/Region.js`)
- `Category`: `{ name (unique), description, isActive, timestamps }`
- `Region`: `{ state (unique), culturalZone, keyClusters ([String]), description, isActive, timestamps }`

### `Inquiry` (`server/models/Inquiry.js`)
- `artisan` (ObjectId, ref `Artisan`, required)
- `artisanName`, `craftName`
- `senderName`, `senderEmail`, `senderPhone`, `senderOrganization`
- `inquiryType` (Enum: `Direct Sourcing / Bulk Order`, `Research / Academic Study`, `Workshop Visit`, `Institutional Collaboration`, `Custom Commission`)
- `message` (String, required)
- `status` (Enum: `new` | `reviewed` | `forwarded` | `resolved` | `flagged`, default `new`)
- `adminNotes` (String)

### `AdminUser` (`server/models/AdminUser.js`)
- `username` (unique), `email` (unique), `passwordHash`, `role` (`admin` | `moderator`)

---

## 8. Key Performance Indicators (KPIs)

All five core KPIs are computed dynamically in `/api/admin/kpis` and displayed on the Admin Dashboard:
1. **Number of Artisans Listed (`totalArtisans`):** Total workshops/cooperatives in the registry, broken down into verified vs. pending review.
2. **Profile View Count (`totalProfileViews`):** Sum of `viewCount` across all artisan profiles, incremented upon every profile visit.
3. **User Engagement Rate (`userEngagementRate`):**  
   $$\text{User Engagement Rate} = \frac{\text{Total Direct Inquiries}}{\max(\text{Total Profile Views}, 1)} \times 100$$
4. **Verified Artisan Ratio (`verifiedArtisanRatio`):**  
   $$\text{Verified Artisan Ratio} = \frac{\text{Verified Artisans}}{\max(\text{Total Artisans}, 1)} \times 100$$
5. **Platform Adoption Rate (`platformAdoptionRate`):** Mean coverage across active taxonomy categories and active Indian states/regions represented by at least one verified artisan:  
   $$\text{Platform Adoption Rate} = \frac{\text{Category Coverage} + \text{Regional Coverage}}{2} \times 100$$

---

## 9. Assumptions & Constraints

- **Connectivity & Offline Literacy:** Many rural artisan households rely on cooperative coordinators or NGO facilitators to submit onboarding forms and manage email inquiries; therefore, phone/WhatsApp and in-person workshop addresses are treated as first-class contact channels.
- **Image Hosting:** Phase 1 accepts curated image URLs and static heritage plates rather than building binary cloud object storage (S3/Cloudinary), keeping infrastructure lightweight and free-tier compatible.
- **No Transactional Liability:** Because Phase 1 excludes payments and shipping, the platform acts solely as a verified discovery and communication bridge.

---

## 10. Future Enhancements (Phase 2+)

- **Multilingual Artisan Portal:** Support Hindi, Telugu, Kannada, Gujarati, Odia, Maithili, and Bengali interfaces for self-onboarding.
- **Pahchan / GI Registry API Verification:** Automated cross-verification against Ministry of Textiles artisan identity databases.
- **Direct Media Upload & Audio Oral Histories:** S3/Cloudinary photo uploads and artisan voice notes documenting folk craft stories.
- **Cluster Map Visualization:** Interactive geographic map of India showing GI-tagged craft belts and travel routes for researchers.
- **Email/SMS Inquiry Relay:** Automated notifications via SendGrid/WhatsApp Business API when a buyer submits an inquiry.
