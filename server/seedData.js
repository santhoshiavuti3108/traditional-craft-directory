const bcrypt = require('bcryptjs');
const Category = require('./models/Category');
const Region = require('./models/Region');
const Craft = require('./models/Craft');
const Artisan = require('./models/Artisan');
const Inquiry = require('./models/Inquiry');
const AdminUser = require('./models/AdminUser');

const CATEGORIES = [
  {
    name: 'Handloom & Textiles',
    description: 'Traditional pit-loom, frame-loom, resist-dyed ikat, and zari brocade weaving clusters.'
  },
  {
    name: 'Folk & Tribal Painting',
    description: 'Scroll, wall, ritual, and natural-pigment narrative painting traditions across India.'
  },
  {
    name: 'Woodcraft & Lacquerware',
    description: 'Hand-carved softwood figurines, lathe-turned ivory-wood toys, and natural lac finishes.'
  },
  {
    name: 'Pottery & Ceramics',
    description: 'Quartz-paste glazed pottery, terracotta clusters, and mineral-pigment fired ceramics.'
  },
  {
    name: 'Metalcraft & Dhokra',
    description: 'Lost-wax bell-metal casting, silver-inlaid zinc alloys, and traditional metalworking.'
  },
  {
    name: 'Natural Dye & Block Printing',
    description: 'Hand-carved wooden block resist printing, castor-oil rogan painting, and botanical dyeing.'
  }
];

const REGIONS = [
  {
    state: 'Telangana',
    culturalZone: 'South India',
    keyClusters: ['Bhoodan Pochampally', 'Koyyalagudem', 'Gadwal', 'Narayanpet'],
    description: 'Renowned for double-ikat Telia Rumal and Pochampally silk/cotton weaving clusters.'
  },
  {
    state: 'Bihar',
    culturalZone: 'East India',
    keyClusters: ['Jitwarpur', 'Ranti', 'Madhubani', 'Bhagalpur'],
    description: 'Heartland of Mithila narrative painting and tussar silk weaving.'
  },
  {
    state: 'Karnataka',
    culturalZone: 'South India',
    keyClusters: ['Channapatna', 'Bidar', 'Ilkal', 'Mysuru'],
    description: 'Home to natural-dyed lacquerware toys, Bidri silver-inlay metalcraft, and Kasuti embroidery.'
  },
  {
    state: 'Rajasthan',
    culturalZone: 'North-West India',
    keyClusters: ['Jaipur', 'Sanganer', 'Bagru', 'Barmer'],
    description: 'Vibrant hub for quartz-based Blue Pottery, mud-resist Dabu, and Sanganeri block prints.'
  },
  {
    state: 'Uttar Pradesh',
    culturalZone: 'North India',
    keyClusters: ['Varanasi', 'Mubarakpur', 'Bhadohi', 'Chikankari Lucknow'],
    description: 'Historic centre of Banarasi silk brocades, kadhua zari weaves, and hand-knotted carpets.'
  },
  {
    state: 'Andhra Pradesh',
    culturalZone: 'South India',
    keyClusters: ['Kondapalli', 'Etikoppaka', 'Mangalgiri', 'Kalamkari Srikalahasti'],
    description: 'Known for Tella Poniki softwood toys, turned lacquerware, and natural-dye Kalamkari.'
  },
  {
    state: 'Gujarat',
    culturalZone: 'West India',
    keyClusters: ['Nirona', 'Ajrakhpur', 'Bhujodi', 'Patan'],
    description: 'Living heritage of Kutch Rogan castor-oil art, Ajrakh resist block printing, and Patola weaving.'
  },
  {
    state: 'Chhattisgarh',
    culturalZone: 'Central India',
    keyClusters: ['Kondagaon', 'Jagdalpur', 'Bastar', 'Raigarh'],
    description: 'Tribal belt celebrated for lost-wax Bastar Dhokra brassware and wrought-iron craft.'
  },
  {
    state: 'Odisha',
    culturalZone: 'East India',
    keyClusters: ['Raghurajpur', 'Sambalpur', 'Pipli', 'Nuapatna'],
    description: 'Heritage village of Patachitra scroll paintings, talapatra palm-leaf etchings, and Bomkai/Sambalpuri ikat.'
  }
];

const CRAFTS = [
  {
    name: 'Pochampally Ikat Handloom',
    slug: 'pochampally-ikat-handloom',
    category: 'Handloom & Textiles',
    region: 'Telangana',
    clusterLocation: 'Bhoodan Pochampally, Yadadri Bhuvanagiri District, Telangana',
    giTagStatus: 'GI Registered (2005 — Application No. 4)',
    description:
      'Pochampally Ikat is celebrated for geometric precision achieved by tie-dyeing warp and weft yarns prior to weaving on traditional pit looms. Descended from the historic Telia Rumal tradition, the craft produces blurred-edge diamond, chevron, and stepped motifs in mulberry silk and mercerized cotton.',
    techniques:
      'Yarn winding on radial frames (asu), meticulous bundle tying with rubber strips according to graph patterns, sequential resist dyeing in vats, untying, and synchronized warp-and-weft shuttle weaving on throw-shuttle pit looms.',
    materials: ['Mulberry Silk', 'Combed Cotton', 'Natural & Vat Dyes', 'Pit Loom Bamboo Reeds'],
    historicalOrigin: 'Evolved in early 20th-century Nalgonda/Telangana from Chirala Telia Rumal trade weaves.',
    imageUrl: '/images/crafts/pochampally-ikat.svg',
    featured: true
  },
  {
    name: 'Madhubani (Mithila) Painting',
    slug: 'madhubani-mithila-painting',
    category: 'Folk & Tribal Painting',
    region: 'Bihar',
    clusterLocation: 'Jitwarpur & Ranti Villages, Madhubani District, Bihar',
    giTagStatus: 'GI Registered (2007 — Application No. 37)',
    description:
      'Originating as ceremonial wall murals (Bhitti Chitra) painted by women of the Mithila region on freshly plastered mud walls, Madhubani art depicts mythological episodes, flora, fauna, and cosmic motifs with no empty negative space.',
    techniques:
      'Double-line contouring filled with intricate cross-hatching (Kachni) or flat vibrant color fields (Bharni), applied using cotton-wrapped bamboo twigs, matchsticks, and fine nibs on cow-dung-washed handmade paper or cotton canvas.',
    materials: ['Handmade Rag Paper', 'Rice Paste', 'Turmeric, Indigo, Lamp Black & Mineral Pigments', 'Bamboo Twigs'],
    historicalOrigin: 'Documented in Mithila ritual traditions of Kohbar Ghar and Aripan floor drawings.',
    imageUrl: '/images/crafts/madhubani-art.svg',
    featured: true
  },
  {
    name: 'Channapatna Toys & Lacquerware',
    slug: 'channapatna-toys-lacquerware',
    category: 'Woodcraft & Lacquerware',
    region: 'Karnataka',
    clusterLocation: 'Channapatna, Ramanagara District, Karnataka',
    giTagStatus: 'GI Registered (2006 — Application No. 23)',
    description:
      'Known globally as the Toy Town of Karnataka, Channapatna produces non-toxic, tactile turned-wood toys, dolls, and utility objects finished with glossy vegetable-dyed shellac.',
    techniques:
      'Seasoned Wrightia tinctoria (Aale Mara / ivory wood) billets are shaped on hand or power lathes with chisels. Heated sticks of pigmented natural lac are pressed against the spinning wood for friction melting, then polished to a mirror sheen using dried screwpine (hale) leaves.',
    materials: ['Aale Mara (Wrightia tinctoria)', 'Natural Shellac', 'Turmeric, Indigo, Kumkum & Annatto Dyes', 'Screwpine Leaf'],
    historicalOrigin: 'Patronized in the 18th century under Tipu Sultan and refined by local master turner Bavas Miyan.',
    imageUrl: '/images/crafts/channapatna-toys.svg',
    featured: true
  },
  {
    name: 'Jaipur Blue Pottery',
    slug: 'jaipur-blue-pottery',
    category: 'Pottery & Ceramics',
    region: 'Rajasthan',
    clusterLocation: 'Jaipur & Sanganer Cluster, Rajasthan',
    giTagStatus: 'GI Registered (2008 — Application No. 66)',
    description:
      'Unique among Indian ceramics, Jaipur Blue Pottery uses zero clay. Its translucent body is molded from powdered quartz stone, yielding jewel-toned cobalt blue, turquoise, and emerald floral arabesques on crisp white slip.',
    techniques:
      'A dough of crushed quartz, green glass cullet, fuller’s earth (multani mitti), borax, and katira gum is pressed into plaster molds, smoothed with sandpaper, coated in quartz engobe, hand-painted with mineral oxides (cobalt and copper), dipped in lead-free borax glaze, and single-fired in kilns around 800°C.',
    materials: ['Quartz Stone Powder', 'Glass Powder', 'Multani Mitti', 'Cobalt & Copper Oxide Pigments'],
    historicalOrigin: 'Turko-Persian ceramic lineage introduced to Jaipur court artisans in the 19th century and revived by Kripal Singh Shekhawat.',
    imageUrl: '/images/crafts/jaipur-blue-pottery.svg',
    featured: true
  },
  {
    name: 'Varanasi Banarasi Silk Brocade',
    slug: 'varanasi-banarasi-silk-brocade',
    category: 'Handloom & Textiles',
    region: 'Uttar Pradesh',
    clusterLocation: 'Madanpura, Alaipura & Lallapura Clusters, Varanasi, Uttar Pradesh',
    giTagStatus: 'GI Registered (2009 — Application No. 99)',
    description:
      'Varanasi Banarasi brocades represent one of India’s most intricate handloom legacies, famed for lush floral jaals, shikargah hunting motifs, and luminous gold and silver zari woven into fine silk.',
    techniques:
      'Master weavers translate naksha graph motifs onto punched jacquard or traditional jala harnesses on wooden pit looms, interlacing supplementary weft threads via individual spools (kadhua technique) or continuous extra-weft floats (phekwa).',
    materials: ['Katan Mulberry Silk', 'Organza (Kora)', 'Tested & Real Silver-Gilt Zari', 'Jacquard Naksha Cards'],
    historicalOrigin: 'Flourished along the Ganga trade corridors of Kashi from the 16th century onward.',
    imageUrl: '/images/crafts/banarasi-brocade.svg',
    featured: true
  },
  {
    name: 'Bidar Bidriware Metalcraft',
    slug: 'bidar-bidriware-metalcraft',
    category: 'Metalcraft & Dhokra',
    region: 'Karnataka',
    clusterLocation: 'Bidar Old Town, Bidar District, Karnataka',
    giTagStatus: 'GI Registered (2006 — Application No. 20)',
    description:
      'Bidriware creates dramatic visual contrast between velvety matte-black alloy surfaces and gleaming pure silver inlay in Persian-Deccani geometric, poppy, and star patterns.',
    techniques:
      'A molten alloy of ~94% zinc and ~6% copper is sand-cast, filed smooth, etched with copper sulphate solution to accept fine hand-chiseled grooves, inlaid with pure silver wire (tarkashi) or sheet (teh-nishan), and oxidized in a heated bath containing ammonium chloride and historic Bidar Fort soil.',
    materials: ['Zinc-Copper Alloy', 'Pure 99.9% Silver Wire & Sheet', 'Copper Sulphate', 'Bidar Fort Saltpetre Soil'],
    historicalOrigin: 'Developed in the 14th–15th century Bahmani Sultanate at Bidar.',
    imageUrl: '/images/crafts/bidriware-metalcraft.svg',
    featured: false
  },
  {
    name: 'Kondapalli Wooden Toys',
    slug: 'kondapalli-wooden-toys',
    category: 'Woodcraft & Lacquerware',
    region: 'Andhra Pradesh',
    clusterLocation: 'Kondapalli (Bommala Colony), NTR District, Andhra Pradesh',
    giTagStatus: 'GI Registered (2007 — Application No. 79)',
    description:
      'Hand-carved from extraordinarily light softwood, Kondapalli toys portray rural occupations, Dashavatara panels, Ambari elephants, and dancing dolls celebrated during Sankranti Bommala Koluvu displays.',
    techniques:
      'Seasoned Tella Poniki (Givotia rottleriformis) timber is carved separately by limb and torso, joined seamlessly with makku (a paste of tamarind seed powder and sawdust), primed with lime and chalk, and hand-painted in layered watercolors or enamel hues.',
    materials: ['Tella Poniki Softwood', 'Tamarind Seed Paste (Makku)', 'Natural & Mineral Pigments', 'Hand Chisels'],
    historicalOrigin: 'Practiced by the Aryakshatriya artisan community settled in Kondapalli over four centuries ago.',
    imageUrl: '/images/crafts/kondapalli-toys.svg',
    featured: false
  },
  {
    name: 'Kutch Rogan & Ajrakh Craft',
    slug: 'kutch-rogan-ajrakh-craft',
    category: 'Natural Dye & Block Printing',
    region: 'Gujarat',
    clusterLocation: 'Nirona & Ajrakhpur Villages, Kutch District, Gujarat',
    giTagStatus: 'GI Registered (Ajrakh & Kutch Handicrafts Cluster)',
    description:
      'Kutch preserves two extraordinary surface-design traditions: Rogan painting, where thick boiled castor-oil paste is drawn freehand into symmetrical Tree of Life motifs, and Ajrakh, a double-sided indigo-and-madder block print.',
    techniques:
      'Rogan paste (castor oil boiled for 12 hours into rogan gelatin, ground with mineral pigments) is stretched into gossamer threads with a 6-inch iron stylus (kalam) and folded onto fabric for mirror symmetry. Ajrakh uses 14–16 stages of mordant, clay-resist (dabu), indigo vat, and madder boiling with hand-carved teak blocks.',
    materials: ['Castor Oil', 'Indigo, Madder Root & Iron Mordant', 'Hand-Carved Teak Blocks', 'Unbleached Cotton'],
    historicalOrigin: 'Preserved by Khatri artisan families migrating across Sindh and Kutch over 400 years.',
    imageUrl: '/images/crafts/kutch-rogan-ajrakh.svg',
    featured: true
  },
  {
    name: 'Bastar Dhokra Metalcraft',
    slug: 'bastar-dhokra-metalcraft',
    category: 'Metalcraft & Dhokra',
    region: 'Chhattisgarh',
    clusterLocation: 'Kondagaon & Ektaal Clusters, Bastar, Chhattisgarh',
    giTagStatus: 'GI Registered (2008 — Application No. 96)',
    description:
      'Bastar Dhokra preserves one of humanity’s oldest non-ferrous lost-wax metal casting lineages, producing rhythmic tribal deities, ceremonial lamps, bull figurines, and ritual bells.',
    techniques:
      'An inner river-clay core is sun-dried and wrapped in fine hand-extruded beeswax threads (phagni) forming latticework spirals. Encased in refractory clay layers with a pouring channel, the wax is melted out and replaced by molten brass/bell-metal alloy in a pit furnace.',
    materials: ['Riverbed Clay & Rice Husk', 'Natural Beeswax', 'Brass & Bell-Metal Scrap', 'Charcoal Pit Furnace'],
    historicalOrigin: 'Practiced continuously by the Ghadwa community across the Bastar plateau.',
    imageUrl: '/images/crafts/bastar-dhokra.svg',
    featured: false
  },
  {
    name: 'Raghurajpur Odisha Patachitra',
    slug: 'raghurajpur-patachitra',
    category: 'Folk & Tribal Painting',
    region: 'Odisha',
    clusterLocation: 'Raghurajpur Heritage Crafts Village, Puri District, Odisha',
    giTagStatus: 'GI Registered (2008 — Application No. 62)',
    description:
      'Patachitra scroll paintings by Chitrakar families of Raghurajpur depict Jagannath iconography, Radha-Krishna leelas, and Panchatantra tales framed within ornate floral borders.',
    techniques:
      'Two layers of cotton cloth are laminated with tamarind-seed paste, coated with soft chalk-stone (khadi) powder, and burnished with pebbles to create a leathery patta surface. Mineral colors—conch shell white (shankha), lamp soot (kajal), orpiment yellow (haritala), and cinnabar red (hingula)—are applied with fine brushes and sealed with wood-apple gum.',
    materials: ['Cotton Patta Canvas', 'Tamarind Seed Gum', 'Stone & Conch Mineral Pigments', 'Kaintha Wood-Apple Lacquer'],
    historicalOrigin: 'Deeply linked to the ritual calendar and Anavasara traditions of Shree Jagannath Temple, Puri.',
    imageUrl: '/images/crafts/odisha-patachitra.svg',
    featured: false
  }
];

const ARTISANS = [
  {
    name: 'Bhoodan Pochampally Handloom Weavers Cooperative Guild',
    craftName: 'Pochampally Ikat Handloom',
    craftCategory: 'Handloom & Textiles',
    specialization: 'Double-Ikat Mulberry Silk Sarees & Telia Rumal Yardage',
    yearsOfExperience: 34,
    region: 'Telangana',
    culturalOrigin: 'Telangana — Bhoodan Pochampally Cluster',
    workshopAddress: 'Weaver Street, Ward 4, Bhoodan Pochampally, Yadadri Bhuvanagiri District, Telangana 508284',
    background:
      'A multi-generational Padmashali weaving collective of 28 active pit-loom households preserving authentic geometric double-ikat tie-and-dye patterns without middleman markup.',
    techniquesUsed:
      'Manual asu warp-winding, precision graph-based rubber-strip resist tying on both warp and weft bundles, natural/vat dyeing, and synchronized throw-shuttle pit-loom weaving.',
    contactInfo: {
      phone: '+91-8685-242118',
      email: 'guild@pochampallyikatcraft.org',
      websiteOrSocial: 'https://pochampallyhandloomcluster.in',
      preferredContactMethod: 'Cooperative Office'
    },
    artworkImages: [
      { url: '/images/crafts/pochampally-ikat.svg', caption: 'Double-Ikat Diamond & Navratna Border Study' }
    ],
    giTagNumber: 'GI-004 (Pochampally Ikat)',
    verified: true,
    verificationNotes: 'Verified against Handloom Mark & GI Authorized User cluster roster.',
    accuracyStatus: 'accurate',
    viewCount: 184,
    inquiryCount: 12,
    featured: true,
    submittedBy: 'admin'
  },
  {
    name: 'Sita Devi Heritage Mithila Collective (Jitwarpur)',
    craftName: 'Madhubani (Mithila) Painting',
    craftCategory: 'Folk & Tribal Painting',
    specialization: 'Bharni & Kachni Natural-Pigment Mithila Scrolls',
    yearsOfExperience: 29,
    region: 'Bihar',
    culturalOrigin: 'Bihar — Jitwarpur Mithila Cluster',
    workshopAddress: 'Chitrashala Lane, Jitwarpur Village, Rahika Block, Madhubani District, Bihar 847211',
    background:
      'Led by women master painters trained in the Jitwarpur lineage, this workshop creates museum-grade Kohbar, Ramayana, and ecological Mithila compositions on handmade cotton rag paper.',
    techniquesUsed:
      'Preparation of cow-dung and rice-starch ground, fine Kachni cross-hatching with bamboo nibs, and botanical pigment washes extracted from turmeric, palash flowers, and lamp soot.',
    contactInfo: {
      phone: '+91-6276-224890',
      email: 'jitwarpur.mithila@craftarchive.in',
      websiteOrSocial: '',
      preferredContactMethod: 'Phone / WhatsApp'
    },
    artworkImages: [
      { url: '/images/crafts/madhubani-art.svg', caption: 'Kohbar Lotus & Fish Motif in Kachni Linework' }
    ],
    giTagNumber: 'GI-037 (Madhubani Paintings)',
    verified: true,
    verificationNotes: 'Cluster craftswomen hold Development Commissioner (Handicrafts) Artisan Identity Cards.',
    accuracyStatus: 'accurate',
    viewCount: 162,
    inquiryCount: 9,
    featured: true,
    submittedBy: 'admin'
  },
  {
    name: 'Channapatna Hale-Wood Artisans Society',
    craftName: 'Channapatna Toys & Lacquerware',
    craftCategory: 'Woodcraft & Lacquerware',
    specialization: 'Vegetable-Dyed Ivory Wood Educational Toys & Craft Dolls',
    yearsOfExperience: 26,
    region: 'Karnataka',
    culturalOrigin: 'Karnataka — Channapatna Toy Cluster',
    workshopAddress: 'Tipu Nagar Craft Shed No. 11, Bengaluru-Mysuru Road, Channapatna, Ramanagara District, Karnataka 562160',
    background:
      'Workshop of 14 lathe-turners dedicated to child-safe, lead-free wooden toys and traditional Dasara figurines using exclusively natural shellac and botanical dyes.',
    techniquesUsed:
      'Air-seasoned Wrightia tinctoria wood turning on horizontal lathes, friction-applied colored lac sticks (turmeric, indigo, kumkum, catechu), and screwpine leaf buffing.',
    contactInfo: {
      phone: '+91-80-27251904',
      email: 'channapatnalacquer@artisancluster.in',
      websiteOrSocial: '',
      preferredContactMethod: 'Phone / WhatsApp'
    },
    artworkImages: [
      { url: '/images/crafts/channapatna-toys.svg', caption: 'Lathe-Turned Lacquered Stacking Dolls & Tops' }
    ],
    giTagNumber: 'GI-023 (Channapatna Toys & Dolls)',
    verified: true,
    verificationNotes: 'Verified under Karnataka State Handicrafts Development Corporation cluster registry.',
    accuracyStatus: 'accurate',
    viewCount: 149,
    inquiryCount: 11,
    featured: true,
    submittedBy: 'admin'
  },
  {
    name: 'Sanganer Quartz-Glaze Blue Pottery Studio',
    craftName: 'Jaipur Blue Pottery',
    craftCategory: 'Pottery & Ceramics',
    specialization: 'Cobalt-Painted Architectural Tiles, Surahi Vessels & Plates',
    yearsOfExperience: 31,
    region: 'Rajasthan',
    culturalOrigin: 'Rajasthan — Jaipur & Sanganer Ceramic Cluster',
    workshopAddress: 'Plot 19, Kumharon Ka Mohalla, Near Amer Road, Jaipur, Rajasthan 302002',
    background:
      'Third-generation ceramicists preserving the clay-free quartz-paste formulation of Jaipur Blue Pottery, partnering directly with interior architects, museums, and ethical buyers.',
    techniquesUsed:
      'Hand-kneading quartz stone powder, cullet glass, and katira gum; plaster molding; quartz engobe slipping; cobalt and copper oxide brushwork; and low-temperature wood/gas kiln firing.',
    contactInfo: {
      phone: '+91-141-2631482',
      email: 'jaipurbluepottery.studio@craftmail.in',
      websiteOrSocial: '',
      preferredContactMethod: 'Email'
    },
    artworkImages: [
      { url: '/images/crafts/jaipur-blue-pottery.svg', caption: 'Cobalt & Turquoise Floral Arabesque Ceramic Plate' }
    ],
    giTagNumber: 'GI-066 (Blue Pottery of Jaipur)',
    verified: true,
    verificationNotes: 'Verified GI authorized practitioner with active kiln workshop.',
    accuracyStatus: 'accurate',
    viewCount: 138,
    inquiryCount: 8,
    featured: true,
    submittedBy: 'admin'
  },
  {
    name: 'Madanpura Kadhua Banarasi Bunkar Workshop',
    craftName: 'Varanasi Banarasi Silk Brocade',
    craftCategory: 'Handloom & Textiles',
    specialization: 'Kadhua Jangla & Shikargah Pure Katan Silk Brocades',
    yearsOfExperience: 41,
    region: 'Uttar Pradesh',
    culturalOrigin: 'Uttar Pradesh — Madanpura Varanasi Cluster',
    workshopAddress: 'D-34/112, Madanpura Bunkar Basti, Varanasi, Uttar Pradesh 221001',
    background:
      'Family-run handloom workshop preserving slow kadhua spool-interlocking brocade weaving on traditional wooden pit looms, eliminating powerloom imitation.',
    techniquesUsed:
      'Hand-drawn naksha pattern transfer, jala tie-up, pure mulberry katan warp preparation, and manual spool-by-spool kadhua extra-weft zari brocading without back-floats.',
    contactInfo: {
      phone: '+91-542-2450712',
      email: 'madanpurabunkar@kashiweaves.org',
      websiteOrSocial: '',
      preferredContactMethod: 'In-Person Workshop Visit'
    },
    artworkImages: [
      { url: '/images/crafts/banarasi-brocade.svg', caption: 'Crimson Katan Silk with Gold Zari Kadhua Floral Jaal' }
    ],
    giTagNumber: 'GI-099 (Banaras Brocades and Sarees)',
    verified: true,
    verificationNotes: 'Verified handloom pit-loom unit in Madanpura cluster.',
    accuracyStatus: 'accurate',
    viewCount: 205,
    inquiryCount: 15,
    featured: true,
    submittedBy: 'admin'
  },
  {
    name: 'Bidar Old Town Tarkashi Bidri Atelier',
    craftName: 'Bidar Bidriware Metalcraft',
    craftCategory: 'Metalcraft & Dhokra',
    specialization: 'Phooljhadi & Aftabi Pure Silver Wire Inlay Vessels',
    yearsOfExperience: 28,
    region: 'Karnataka',
    culturalOrigin: 'Karnataka — Bidar Fort Cluster',
    workshopAddress: 'H.No. 4-2-88, Bidri Artisans Colony, Near Chaubara Clock Tower, Bidar, Karnataka 585401',
    background:
      'Master metalworkers crafting heirloom surahis, paan-daans, and geometric wall plaques using traditional zinc-copper casting and authentic Bidar Fort mineral oxidation.',
    techniquesUsed:
      'Sand casting of zinc-copper alloy, lathe smoothing, copper-sulphate stencil tracing, manual chisel engraving, pure silver wire hammering (tarkashi), and saltpetre-soil blackening.',
    contactInfo: {
      phone: '+91-8482-226311',
      email: 'bidritarkashi@deccancraft.in',
      websiteOrSocial: '',
      preferredContactMethod: 'Phone / WhatsApp'
    },
    artworkImages: [
      { url: '/images/crafts/bidriware-metalcraft.svg', caption: 'Matte Black Bidri Surahi with Silver Phooljhadi Inlay' }
    ],
    giTagNumber: 'GI-020 (Bidriware)',
    verified: true,
    verificationNotes: 'Verified Bidar cluster artisan workshop.',
    accuracyStatus: 'accurate',
    viewCount: 117,
    inquiryCount: 6,
    featured: false,
    submittedBy: 'admin'
  },
  {
    name: 'Kondapalli Aryakshatriya Bommala Kendra',
    craftName: 'Kondapalli Wooden Toys',
    craftCategory: 'Woodcraft & Lacquerware',
    specialization: 'Dashavatara Sets, Ambari Elephants & Rural Life Dioramas',
    yearsOfExperience: 37,
    region: 'Andhra Pradesh',
    culturalOrigin: 'Andhra Pradesh — Kondapalli Bommala Colony',
    workshopAddress: 'Door No. 3-45, Bommala Colony, Kondapalli, Ibrahimpatnam Mandal, NTR District, Andhra Pradesh 521228',
    background:
      'Dedicated carving collective working directly with forestry-permitted Tella Poniki timber to supply cultural institutions, folk museums, and direct collectors.',
    techniquesUsed:
      'Hand-carving lightweight Givotia rottleriformis wood, assembling multi-part limbs with makku tamarind-seed paste, lime priming, and fine mineral pigment detailing.',
    contactInfo: {
      phone: '+91-866-2871409',
      email: 'kondapallibommala@apcrafts.org',
      websiteOrSocial: '',
      preferredContactMethod: 'Phone / WhatsApp'
    },
    artworkImages: [
      { url: '/images/crafts/kondapalli-toys.svg', caption: 'Hand-Carved Tella Poniki Ambari Elephant & Folk Figurines' }
    ],
    giTagNumber: 'GI-079 (Kondapalli Bommallu)',
    verified: true,
    verificationNotes: 'Verified under Lepakshi / AP Handicrafts artisan directory.',
    accuracyStatus: 'accurate',
    viewCount: 109,
    inquiryCount: 5,
    featured: false,
    submittedBy: 'admin'
  },
  {
    name: 'Nirona & Ajrakhpur Khatri Heritage Studio',
    craftName: 'Kutch Rogan & Ajrakh Craft',
    craftCategory: 'Natural Dye & Block Printing',
    specialization: 'Castor-Oil Rogan Tree of Life & 16-Stage Indigo Ajrakh',
    yearsOfExperience: 32,
    region: 'Gujarat',
    culturalOrigin: 'Gujarat — Nirona & Ajrakhpur Kutch Cluster',
    workshopAddress: 'Khatri Mohalla, Nirona Village, Nakhatrana Taluka, Kutch District, Gujarat 370675',
    background:
      'Preserving rare hand-drawn Rogan castor-oil textiles alongside authentic river-washed natural-dye Ajrakh block printing in the arid craft belt of Kutch.',
    techniquesUsed:
      'Twelve-hour castor oil boiling and natural mineral pigment grinding drawn freehand with iron stylus; plus carved teak block resist printing using clay, alum, indigo, and madder.',
    contactInfo: {
      phone: '+91-2835-282044',
      email: 'kutchrogan.ajrakh@khatricraft.in',
      websiteOrSocial: '',
      preferredContactMethod: 'Email'
    },
    artworkImages: [
      { url: '/images/crafts/kutch-rogan-ajrakh.svg', caption: 'Symmetrical Rogan Tree of Life & Indigo Ajrakh Border' }
    ],
    giTagNumber: 'GI-328 (Kutch Embroidery / Ajrakh Heritage)',
    verified: true,
    verificationNotes: 'Verified Kutch artisan family studio.',
    accuracyStatus: 'accurate',
    viewCount: 176,
    inquiryCount: 10,
    featured: true,
    submittedBy: 'admin'
  },
  {
    name: 'Kondagaon Ghadwa Dhokra Shilpa Kendra',
    craftName: 'Bastar Dhokra Metalcraft',
    craftCategory: 'Metalcraft & Dhokra',
    specialization: 'Lost-Wax Tribal Deities, Ceremonial Lamps & Bastar Bulls',
    yearsOfExperience: 24,
    region: 'Chhattisgarh',
    culturalOrigin: 'Chhattisgarh — Kondagaon Bastar Cluster',
    workshopAddress: 'Shilpagram Road, Bhelwapadar Para, Kondagaon, Bastar Division, Chhattisgarh 494226',
    background:
      'Tribal Ghadwa metalcasters creating singular, unrepeatable lost-wax brass sculptures where every clay mold is broken after firing.',
    techniquesUsed:
      'Hand-built anthill clay cores, beeswax spiral filigree extruded via manual phagni press, layered clay investment molding, and charcoal pit furnace brass casting.',
    contactInfo: {
      phone: '+91-7786-242519',
      email: 'ghadwadhokra@bastarart.org',
      websiteOrSocial: '',
      preferredContactMethod: 'Phone / WhatsApp'
    },
    artworkImages: [
      { url: '/images/crafts/bastar-dhokra.svg', caption: 'Lost-Wax Brass Ceremonial Bull & Spiral Filigree Lamp' }
    ],
    giTagNumber: 'GI-096 (Bastar Dhokra)',
    verified: true,
    verificationNotes: 'Verified Kondagaon tribal craft cluster.',
    accuracyStatus: 'accurate',
    viewCount: 94,
    inquiryCount: 4,
    featured: false,
    submittedBy: 'admin'
  },
  {
    name: 'Raghurajpur Chitrakar Patachitra Workshop',
    craftName: 'Raghurajpur Odisha Patachitra',
    craftCategory: 'Folk & Tribal Painting',
    specialization: 'Jagannath Patachitra Scrolls & Talapatra Palm-Leaf Etching',
    yearsOfExperience: 19,
    region: 'Odisha',
    culturalOrigin: 'Odisha — Raghurajpur Heritage Crafts Village',
    workshopAddress: 'House No. 48, Raghurajpur Craft Village, Chandanpur, Puri District, Odisha 752012',
    background:
      'Emerging cooperative studio of younger Chitrakar artists seeking direct academic, museum, and ethical collector connections without gallery intermediaries.',
    techniquesUsed:
      'Tamarind-gum cotton patta lamination, conch-shell chalk priming, pebble burnishing, mineral pigment brushwork, and iron-stylus palm-leaf incision.',
    contactInfo: {
      phone: '+91-6752-274310',
      email: 'raghurajpur.chitrakar@odishacraft.in',
      websiteOrSocial: '',
      preferredContactMethod: 'Phone / WhatsApp'
    },
    artworkImages: [
      { url: '/images/crafts/odisha-patachitra.svg', caption: 'Mineral-Pigment Patachitra Panel with Floral Shankha Border' }
    ],
    giTagNumber: 'GI-062 (Orissa Pattachitra)',
    verified: false,
    verificationNotes: 'Newly submitted profile awaiting administrator cluster ID verification.',
    accuracyStatus: 'needs_review',
    viewCount: 42,
    inquiryCount: 1,
    featured: false,
    submittedBy: 'artisan'
  }
];

async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Category.deleteMany({}),
      Region.deleteMany({}),
      Craft.deleteMany({}),
      Artisan.deleteMany({}),
      Inquiry.deleteMany({})
    ]);
  }

  // Ensure default admin account exists
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@traditionalcraftdirectory.org';
  const adminPassword = process.env.ADMIN_PASSWORD || 'CraftAdmin@2026';

  const existingAdmin = await AdminUser.findOne({ username: adminUsername });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await AdminUser.create({
      username: adminUsername,
      email: adminEmail,
      passwordHash,
      role: 'admin'
    });
  }

  const existingCraftCount = await Craft.countDocuments();
  if (existingCraftCount > 0 && !reset) {
    return { skipped: true };
  }

  await Category.insertMany(CATEGORIES, { ordered: false }).catch(() => {});
  await Region.insertMany(REGIONS, { ordered: false }).catch(() => {});
  const createdCrafts = await Craft.insertMany(CRAFTS);

  const craftByName = new Map(createdCrafts.map((c) => [c.name, c._id]));

  const artisanDocs = ARTISANS.map((a) => ({
    ...a,
    craft: craftByName.get(a.craftName) || null
  }));

  const createdArtisans = await Artisan.insertMany(artisanDocs);

  // Seed authentic buyer & researcher inquiries for admin monitoring demo
  const sampleInquiries = [
    {
      artisan: createdArtisans[0]._id,
      artisanName: createdArtisans[0].name,
      craftName: createdArtisans[0].craftName,
      senderName: 'Dr. Meenakshi Subramanian',
      senderEmail: 'm.subramanian@textileheritage-research.edu.in',
      senderPhone: '+91-98401-22410',
      senderOrganization: 'Centre for South Asian Textile Studies',
      inquiryType: 'Research / Academic Study',
      message:
        'Requesting permission to document natural dye ratios and double-ikat graph calculations during our January field archive visit to Bhoodan Pochampally.',
      status: 'forwarded',
      adminNotes: 'Verified institutional researcher; cooperative coordinator notified.'
    },
    {
      artisan: createdArtisans[4]._id,
      artisanName: createdArtisans[4].name,
      craftName: createdArtisans[4].craftName,
      senderName: 'Ananya Deshmukh',
      senderEmail: 'ananya@loomethics.in',
      senderPhone: '+91-98204-51892',
      senderOrganization: 'LoomEthics Fair Trade Collective',
      inquiryType: 'Direct Sourcing / Bulk Order',
      message:
        'Looking to commission 12 handwoven kadhua katan silk sarees directly from the Madanpura pit-loom weavers with fair upfront loom wages.',
      status: 'reviewed',
      adminNotes: 'Direct sourcing inquiry aligned with ethical charter.'
    },
    {
      artisan: createdArtisans[9]._id,
      artisanName: createdArtisans[9].name,
      craftName: createdArtisans[9].craftName,
      senderName: 'Rohan Patnaik',
      senderEmail: 'rohan.patnaik@culturalmuseums.org',
      senderPhone: '+91-94370-88120',
      senderOrganization: 'Eastern Craft Documentation Trust',
      inquiryType: 'Workshop Visit',
      message:
        'Planning a curator visit to Raghurajpur to inspect tamarind-gum patta preparation and mineral pigment grinding.',
      status: 'new',
      adminNotes: ''
    }
  ];

  await Inquiry.insertMany(sampleInquiries);

  return {
    skipped: false,
    categories: CATEGORIES.length,
    regions: REGIONS.length,
    crafts: createdCrafts.length,
    artisans: createdArtisans.length,
    inquiries: sampleInquiries.length
  };
}

module.exports = {
  seedDatabase,
  CATEGORIES,
  REGIONS,
  CRAFTS,
  ARTISANS
};
