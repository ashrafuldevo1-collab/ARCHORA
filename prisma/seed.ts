/**
 * ARCHORA seed — populates a complete demo dataset.
 * Run: bun prisma/seed.ts
 */
import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/auth'
import { IMG } from '../src/lib/images'

const db = new PrismaClient()

async function main() {
  console.log('Seeding ARCHORA…')

  await db.activityLog.deleteMany()
  await db.notification.deleteMany()
  await db.projectDocument.deleteMany()
  await db.projectMilestone.deleteMany()
  await db.clientProject.deleteMany()
  await db.quotationItem.deleteMany()
  await db.consultationAppointment.deleteMany()
  await db.quotation.deleteMany()
  await db.consultationRequest.deleteMany()
  await db.projectImage.deleteMany()
  await db.project.deleteMany()
  await db.projectCategory.deleteMany()
  await db.service.deleteMany()
  await db.teamMember.deleteMany()
  await db.testimonial.deleteMany()
  await db.blogPost.deleteMany()
  await db.mediaLibrary.deleteMany()
  await db.websiteSettings.deleteMany()
  await db.adminUser.deleteMany()
  await db.role.deleteMany()
  await db.client.deleteMany()

  // ── Roles & admins ──
  const superAdmin = await db.role.create({
    data: { name: 'SUPER_ADMIN', description: 'Full platform control', permissions: JSON.stringify(['*']) },
  })
  await db.role.create({
    data: { name: 'EDITOR', description: 'Content management', permissions: JSON.stringify(['cms:*']) },
  })

  await db.adminUser.create({
    data: {
      email: 'admin@archora.studio',
      passwordHash: hashPassword('Archora@2024'),
      name: 'Ayesha Rahman',
      roleId: superAdmin.id,
    },
  })
  await db.adminUser.create({
    data: {
      email: 'editor@archora.studio',
      passwordHash: hashPassword('Editor@2024'),
      name: 'Tanvir Ahmed',
      roleId: (await db.role.findUnique({ where: { name: 'EDITOR' } }))!.id,
    },
  })

  // ── Demo client ──
  const demoClient = await db.client.create({
    data: {
      email: 'client@demo.com',
      passwordHash: hashPassword('demo1234'),
      name: 'Farhan Chowdhury',
      phone: '+880 1811 234567',
      company: 'Chowdhury Holdings',
      address: 'Gulshan Avenue, Dhaka 1212',
      internalNotes: 'VIP client. Prefers WhatsApp over email. Planning a second villa project in 2025.',
    },
  })
  const client2 = await db.client.create({
    data: {
      email: 'nusrat@meridianhotels.com',
      passwordHash: hashPassword('demo1234'),
      name: 'Nusrat Jahan',
      phone: '+971 50 555 1234',
      company: 'Meridian Hotels Group',
      address: 'Business Bay, Dubai',
    },
  })

  // ── Categories ──
  const catData = [
    { slug: 'residential', name: 'Residential', nameBn: 'আবাসিক', description: 'Private homes, villas and urban residences' },
    { slug: 'commercial', name: 'Commercial', nameBn: 'বাণিজ্যিক', description: 'Workplaces, retail and mixed-use landmarks' },
    { slug: 'interior', name: 'Interior', nameBn: 'ইন্টেরিয়র', description: 'Bespoke luxury interior compositions' },
    { slug: 'landscape', name: 'Landscape', nameBn: 'ল্যান্ডস্কেপ', description: 'Gardens, courtyards and terrain design' },
    { slug: 'hospitality', name: 'Hospitality', nameBn: 'হসপিটালিটি', description: 'Hotels, resorts and destinations' },
  ]
  const cats: Record<string, string> = {}
  for (const [i, c] of catData.entries()) {
    const row = await db.projectCategory.create({ data: { ...c, order: i } })
    cats[c.slug] = row.id
  }

  // ── Projects ──
  interface SeedProject {
    slug: string; title: string; titleBn: string; cat: string; location: string;
    clientName: string; clientPrivate?: boolean; status: string; completionDate: string; size: string;
    cover: string; featured?: boolean;
    description: string; descriptionBn: string; concept: string;
    specs: [string, string][];
    images: { url: string; type: string; caption: string }[];
    videoUrl?: string;
  }

  const projects: SeedProject[] = [
    {
      slug: 'villa-azure-coast', title: 'Villa Azure Coast', titleBn: 'ভিলা অ্যাজুর কোস্ট', cat: 'residential',
      location: 'Cox’s Bazar, Bangladesh', clientName: 'Private Client', status: 'COMPLETED', completionDate: '2023', size: '12,400 sq ft',
      cover: IMG.villaAzure, featured: true,
      description: 'A cliff-edge family villa where every room frames the Bay of Bengal. Cantilevered volumes, deep terraces and a continuous stone plinth anchor the house against the monsoon.',
      descriptionBn: 'বঙ্গোপসাগরের দৃশ্য উপভোগের জন্য নকশাকৃত পাড়ের ধারে একটি পারিবারিক ভিলা। ক্যান্টিলিভার্ড ভলিউম, গভীর টেরেস ও অবিচ্ছিন্ন পাথরের প্লিন্থ বর্ষার বিরুদ্ধে বাড়িটিকে স্থিতিশীল করে।',
      concept: 'The villa is conceived as three stacked horizontal planes — living, resting, and observing — each rotated to capture prevailing sea breezes while shielding interiors from the western sun.',
      specs: [['Structure', 'RCC frame + steel cantilevers'], ['Facade', 'Local sandstone & floor-to-ceiling glazing'], ['Pool', '22m infinity edge'], ['Landscape', '1.2 acre native coastal garden'], ['Completion', '2023']],
      images: [
        { url: IMG.villaAzure, type: 'GALLERY', caption: 'West elevation at dusk' },
        { url: IMG.poolVilla, type: 'GALLERY', caption: 'Infinity pool toward the sea' },
        { url: IMG.livingGold, type: 'GALLERY', caption: 'Double-height living hall' },
        { url: IMG.terrace, type: 'GALLERY', caption: 'Primary suite terrace' },
        { url: IMG.kitchenStone, type: 'GALLERY', caption: 'Chef’s kitchen in quartzite' },
        { url: IMG.bedroom, type: 'GALLERY', caption: 'Guest suite' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Early massing render' },
        { url: IMG.site1, type: 'BEFORE', caption: 'Site before construction' },
        { url: IMG.villaAzure, type: 'AFTER', caption: 'Completed residence' },
      ],
    },
    {
      slug: 'meridian-sky-hotel', title: 'Meridian Sky Hotel', titleBn: 'মেরিডিয়ান স্কাই হোটেল', cat: 'hospitality',
      location: 'Downtown Dubai, UAE', clientName: 'Meridian Hotels Group', clientPrivate: false, status: 'COMPLETED', completionDate: '2024', size: '180,000 sq ft',
      cover: IMG.duskHouse, featured: true,
      description: 'A 42-key boutique hotel suspended above the Dubai skyline. Guests arrive through a sky lobby on level 38; every suite opens onto a private balcony with framed city views.',
      descriptionBn: 'দুবাই স্কাইলাইনের উপরে ঝুলে থাকা ৪২ কী-বিশিষ্ট বুটিক হোটেল। লেভেল ৩৮-এর স্কাই লবি দিয়ে অতিথিদের প্রবেশ; প্রতিটি স্যুটে প্রাইভেট বালকনি ও নগর দৃশ্য।',
      concept: 'Hospitality as theatre — a choreographed vertical journey from compressed, shadowed arrival to expansive, light-filled sky suites.',
      specs: [['Keys', '42 suites + 4 penthouses'], ['F&B', 'Rooftop restaurant, 2 bars'], ['Amenities', 'Sky pool, spa, private cinema'], ['Certification', 'LEED Gold'], ['Completion', '2024']],
      images: [
        { url: IMG.duskHouse, type: 'GALLERY', caption: 'Tower at golden hour' },
        { url: IMG.hotelSuite, type: 'GALLERY', caption: 'Signature suite interior' },
        { url: IMG.atrium, type: 'GALLERY', caption: 'Sky lobby atrium' },
        { url: IMG.marbleBath, type: 'GALLERY', caption: 'Suite bathroom in travertine' },
        { url: IMG.officeLounge, type: 'GALLERY', caption: 'Members’ lounge' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Podium visualization' },
        { url: IMG.site2, type: 'CONSTRUCTION', caption: 'Level 30 slab pour' },
        { url: IMG.site1, type: 'BEFORE', caption: 'Site in 2021' },
        { url: IMG.duskHouse, type: 'AFTER', caption: 'Completed tower' },
      ],
      videoUrl: 'https://www.youtube.com/results?search_query=architecture+tour',
    },
    {
      slug: 'casa-lumen', title: 'Casa Lumen', titleBn: 'কাসা লুমেন', cat: 'residential',
      location: 'Bali, Indonesia', clientName: 'Private Client', status: 'COMPLETED', completionDate: '2022', size: '6,800 sq ft',
      cover: IMG.glassPavilion, featured: true,
      description: 'A tropical glass pavilion composed around a central rain-tree courtyard. Sliding walls dissolve the boundary between the great room and the jungle garden.',
      descriptionBn: 'কেন্দ্রীয় বৃষ্টি-গাছের কোর্টইয়ার্ড ঘিরে সাজানো একটি ক্রান্তীয় গ্লাস প্যাভিলিয়ন। স্লাইডিং দেয়াল লিভিং রুম ও জাঙ্গল গার্ডেনের সীমানা মুছে দেয়।',
      concept: 'One room, many weathers — the house as a shaded threshold between mountain air and tropical rain.',
      specs: [['Structure', 'Timber + steel hybrid'], ['Glazing', 'Frameless sliding, 4.2m height'], ['Court', 'Rain-tree courtyard with water channel'], ['Completion', '2022']],
      images: [
        { url: IMG.glassPavilion, type: 'GALLERY', caption: 'Living pavilion toward courtyard' },
        { url: IMG.softInterior, type: 'GALLERY', caption: 'Lounge with rattan accents' },
        { url: IMG.poolCourtyard, type: 'GALLERY', caption: 'Court plunge pool' },
        { url: IMG.landscapeDusk, type: 'GALLERY', caption: 'Garden at dusk' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Courtyard study' },
        { url: IMG.site2, type: 'BEFORE', caption: 'Overgrown site' },
        { url: IMG.glassPavilion, type: 'AFTER', caption: 'Completed pavilion' },
      ],
    },
    {
      slug: 'the-lattice-workspace', title: 'The Lattice Workspace', titleBn: 'দ্য ল্যাটিস ওয়ার্কস্পেস', cat: 'commercial',
      location: 'Gulshan, Dhaka', clientName: 'Lattice Technologies Ltd.', clientPrivate: false, status: 'COMPLETED', completionDate: '2023', size: '48,000 sq ft',
      cover: IMG.officeGlass, featured: true,
      description: 'A seven-storey headquarters for a software company. A breathing terracotta lattice wraps the building, filtering harsh light into a calm, planted workplace.',
      descriptionBn: 'একটি সফটওয়্যার কোম্পানির সাততলা হেডকোয়ার্টার। টেরাকোটা ল্যাটিস প্রচণ্ড আলো ছেঁকে শান্ত, সবুজে ভরা কর্মক্ষেত্রে রূপ দেয়।',
      concept: 'Work as a garden — the section is organized as stepped terraces around a full-height planted atrium.',
      specs: [['Floors', 'G+6'], ['Facade', 'Terracotta breeze lattice'], ['Atrium', '28m planted void'], ['Occupancy', '480 workpoints'], ['Completion', '2023']],
      images: [
        { url: IMG.officeGlass, type: 'GALLERY', caption: 'Lattice facade' },
        { url: IMG.officeOpen, type: 'GALLERY', caption: 'Open studio floor' },
        { url: IMG.officeWarm, type: 'GALLERY', caption: 'Collaboration court' },
        { url: IMG.study, type: 'GALLERY', caption: 'Focus library' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Facade module render' },
        { url: IMG.site1, type: 'BEFORE', caption: 'Site before demolition' },
        { url: IMG.officeGlass, type: 'AFTER', caption: 'Completed headquarters' },
      ],
    },
    {
      slug: 'penthouse-oberon', title: 'Penthouse Oberon', titleBn: 'পেন্টহাউস ওবেরন', cat: 'interior',
      location: 'Bandra West, Mumbai', clientName: 'Private Client', status: 'COMPLETED', completionDate: '2024', size: '4,500 sq ft',
      cover: IMG.penthouse, featured: true,
      description: 'A duplex penthouse composed in a quiet palette of travertine, smoked oak and brushed brass. Art hangs like punctuation across double-height plaster walls.',
      descriptionBn: 'ট্রাভারটাইন, স্মোকড ওক ও ব্রাশড ব্রাসের শান্ত রঙে সাজানো ডুপ্লেক্স পেন্টহাউস। ডাবল-হাইট প্লাস্টার দেয়ালে শিল্পকর্ম।',
      concept: 'Luxury as silence — reducing material to three, letting light and art carry the room.',
      specs: [['Palette', 'Travertine, smoked oak, brass'], ['Lighting', 'Architectural-only, 2700K'], ['Furniture', 'Bespoke, studio-designed'], ['Completion', '2024']],
      images: [
        { url: IMG.penthouse, type: 'GALLERY', caption: 'Living room in travertine' },
        { url: IMG.loungeNeutral, type: 'GALLERY', caption: 'Formal lounge' },
        { url: IMG.dining, type: 'GALLERY', caption: 'Dining under sculptural light' },
        { url: IMG.bedroom2, type: 'GALLERY', caption: 'Primary bedroom' },
        { url: IMG.bathMarble, type: 'GALLERY', caption: 'Primary bath' },
        { url: IMG.stairs, type: 'GALLERY', caption: 'Sculptural stair' },
        { url: IMG.materialBoard, type: 'RENDER', caption: 'Material palette study' },
        { url: IMG.loft, type: 'BEFORE', caption: 'Shell condition' },
        { url: IMG.penthouse, type: 'AFTER', caption: 'Completed interior' },
      ],
    },
    {
      slug: 'stone-court-residence', title: 'Stone Court Residence', titleBn: 'স্টোন কোর্ট রেসিডেন্স', cat: 'residential',
      location: 'Chattogram, Bangladesh', clientName: 'Private Client', status: 'COMPLETED', completionDate: '2021', size: '9,200 sq ft',
      cover: IMG.courtyard,
      description: 'A house organized around three stone courts — for morning sun, afternoon shade, and evening rain. Built with craftsmen from local granite and hand-made brick.',
      descriptionBn: 'তিনটি পাথরের কোর্ট ঘিরে সাজানো বাড়ি — সকালের রোদ, বিকেলের ছায়া ও সন্ধ্যার বৃষ্টির জন্য। স্থানীয় গ্রানাইট ও হাতে তৈরি ইটে নির্মিত।',
      concept: 'Courtyards as climate instruments — each one tuned to a specific time of day.',
      specs: [['Courts', '3 stone courts'], ['Materials', 'Granite, handmade brick, teak'], ['Roof', 'Terracotta shingle'], ['Completion', '2021']],
      images: [
        { url: IMG.courtyard, type: 'GALLERY', caption: 'Main court and entrance' },
        { url: IMG.hallway, type: 'GALLERY', caption: 'Gallery corridor' },
        { url: IMG.lounge2, type: 'GALLERY', caption: 'Family lounge' },
        { url: IMG.kitchenWood, type: 'GALLERY', caption: 'Teak kitchen' },
        { url: IMG.bathLux, type: 'GALLERY', caption: 'Stone bathroom' },
        { url: IMG.site1, type: 'BEFORE', caption: 'Plot condition' },
        { url: IMG.courtyard, type: 'AFTER', caption: 'Completed court' },
      ],
    },
    {
      slug: 'arc-pavilion-gallery', title: 'Arc Pavilion Gallery', titleBn: 'আর্ক প্যাভিলিয়ন গ্যালারি', cat: 'commercial',
      location: 'Santiniketan, India', clientName: 'Arc Foundation', clientPrivate: false, status: 'ONGOING', completionDate: '2025 (expected)', size: '15,600 sq ft',
      cover: IMG.curve,
      description: 'A single-storey art pavilion whose 90-metre arched roof floats above a monolithic plinth. Galleries are lit entirely by calibrated north-facing roof monitors.',
      descriptionBn: '৯০ মিটার লম্বা খিলান ছাদের একতলা আর্ট প্যাভিলিয়ন। গ্যালারিগুলো উত্তরমুখী রুফ মনিটরের নিয়ন্ত্রিত আলোয় আলোকিত।',
      concept: 'Art under one continuous gesture — a single unbroken arc that gathers all programs.',
      specs: [['Roof', '90m steel arch'], ['Galleries', '4 spaces, 320 linear meters'], ['Lighting', 'North roof monitors only'], ['Completion', '2025 (expected)']],
      images: [
        { url: IMG.curve, type: 'GALLERY', caption: 'Arc roof study' },
        { url: IMG.museum, type: 'GALLERY', caption: 'Gallery interior reference' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Structural render' },
        { url: IMG.model, type: 'RENDER', caption: '1:100 physical model' },
        { url: IMG.site2, type: 'CONSTRUCTION', caption: 'Arch erection in progress' },
      ],
    },
    {
      slug: 'casa-arena', title: 'Casa Arena', titleBn: 'কাসা এরিনা', cat: 'residential',
      location: 'Alibaug, India', clientName: 'Private Client', status: 'COMPLETED', completionDate: '2023', size: '7,900 sq ft',
      cover: IMG.modernHouse,
      description: 'A weekend house conceived as a series of concentric rings around a sunken court. Living spaces orbit the fire-pit; bedrooms retreat to the quiet outer ring.',
      descriptionBn: 'সানকেন কোর্ট ঘিরে কেন্দ্রীয় বৃত্তে সাজানো উইকেন্ড বাড়ি। লিভিং স্পেস ফায়ার-পিটের চারপাশে; বেডরুমগুলো বাইরের শান্ত বৃত্তে।',
      concept: 'The house as an amphitheatre for family life.',
      specs: [['Plan', 'Concentric rings'], ['Court', 'Sunken fire-pit court'], ['Structure', 'RCC + exposed brick'], ['Completion', '2023']],
      images: [
        { url: IMG.modernHouse, type: 'GALLERY', caption: 'Approach elevation' },
        { url: IMG.interiorWarm, type: 'GALLERY', caption: 'Living room' },
        { url: IMG.reading, type: 'GALLERY', caption: 'Reading corner' },
        { url: IMG.poolEdge, type: 'GALLERY', caption: 'Pool deck' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Ring concept render' },
        { url: IMG.site2, type: 'BEFORE', caption: 'Empty plot' },
        { url: IMG.modernHouse, type: 'AFTER', caption: 'Completed home' },
      ],
    },
    {
      slug: 'harbour-law-offices', title: 'Harbour Law Offices', titleBn: 'হারবার ল অফিসেস', cat: 'interior',
      location: 'Kuala Lumpur, Malaysia', clientName: 'Harbour & Partners', clientPrivate: false, status: 'COMPLETED', completionDate: '2022', size: '11,000 sq ft',
      cover: IMG.officeWarm,
      description: 'A law firm headquarters balancing gravitas and warmth — oak-panelled argument rooms, a two-storey library stair, and clients arriving through a brass-lined corridor.',
      descriptionBn: 'মার্জিত ও উষ্ণ আইন ফার্ম হেডকোয়ার্টার — ওক-প্যানেল আরগুমেন্ট রুম, দুইতলা লাইব্রেরি স্টেয়ার ও ব্রাস-লাইন্ড করিডোর।',
      concept: 'Law as craft — joinery, leather and library light replace corporate glass.',
      specs: [['Levels', '2 connected floors'], ['Library', '2,400 volumes'], ['Meeting', '8 argument rooms'], ['Completion', '2022']],
      images: [
        { url: IMG.officeWarm, type: 'GALLERY', caption: 'Reception corridor' },
        { url: IMG.study, type: 'GALLERY', caption: 'Partner’s office' },
        { url: IMG.hallway, type: 'GALLERY', caption: 'Library stair' },
        { url: IMG.officeOpen, type: 'GALLERY', caption: 'Associates’ floor' },
        { url: IMG.materialBoard, type: 'RENDER', caption: 'Oak & brass study' },
        { url: IMG.loft, type: 'BEFORE', caption: 'Tenant shell' },
        { url: IMG.officeWarm, type: 'AFTER', caption: 'Completed office' },
      ],
    },
    {
      slug: 'garden-of-edges', title: 'Garden of Edges', titleBn: 'গার্ডেন অফ এজেস', cat: 'landscape',
      location: 'Kandy, Sri Lanka', clientName: 'Private Client', status: 'COMPLETED', completionDate: '2022', size: '2.4 acres',
      cover: IMG.gardenPath,
      description: 'A terraced hillside garden where clipped hedges collide with wild grass meadows. A stone stair descends 40 meters through successive climate bands.',
      descriptionBn: 'সোপানযুক্ত পাহাড়ি বাগান যেখানে কাটা হেজের সাথে বুনো ঘাসের মাঠের মেলবন্ধন। ৪০ মিটার নিচে পাথরের সিঁড়ি।',
      concept: 'Gardening the edge between control and wilderness.',
      specs: [['Terraces', '9 levels'], ['Water', '3 pools + stream'], ['Planting', '180 native species'], ['Completion', '2022']],
      images: [
        { url: IMG.gardenPath, type: 'GALLERY', caption: 'Hedge corridor' },
        { url: IMG.gardenWall, type: 'GALLERY', caption: 'Stone retaining walls' },
        { url: IMG.landscapeDusk, type: 'GALLERY', caption: 'Meadow at dusk' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Terrace concept' },
        { url: IMG.site1, type: 'BEFORE', caption: 'Abandoned slope' },
        { url: IMG.gardenPath, type: 'AFTER', caption: 'Completed garden' },
      ],
    },
    {
      slug: 'residence-twelve', title: 'Residence Twelve', titleBn: 'রেসিডেন্স টুয়েলভ', cat: 'residential',
      location: 'London, UK', clientName: 'Private Client', status: 'ONGOING', completionDate: '2025 (expected)', size: '5,600 sq ft',
      cover: IMG.minimal,
      description: 'A Victorian terraced house re-imagined for a collection-driven family. A bronze-lined extension opens the rear façade to a walled garden.',
      descriptionBn: 'ভিক্টোরিয়ান টেরেস বাড়ির আধুনিক পুনর্ব্যাখ্যা। ব্রোঞ্জ-লাইন্ড এক্সটেনশন পেছনের দেয়াল-ঘেরা বাগানে খুলে যায়।',
      concept: 'Old walls, new light — preserving street presence while rebuilding the interior around daylight.',
      specs: [['Type', 'Victorian terrace + extension'], ['Facade', 'Bronze & reclaimed brick'], ['Garden', 'Walled 80ft garden'], ['Completion', '2025 (expected)']],
      images: [
        { url: IMG.minimal, type: 'GALLERY', caption: 'Street elevation' },
        { url: IMG.interiorClass, type: 'GALLERY', caption: 'Parlour restoration' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Extension render' },
        { url: IMG.site2, type: 'CONSTRUCTION', caption: 'Extension steelwork' },
        { url: IMG.site1, type: 'BEFORE', caption: 'Before works' },
      ],
    },
    {
      slug: 'obsidian-retreat', title: 'Obsidian Retreat', titleBn: 'অবসিডিয়ান রিট্রিট', cat: 'hospitality',
      location: 'Ubud, Bali', clientName: 'Obsidian Resorts', clientPrivate: false, status: 'UPCOMING', completionDate: '2026 (planned)', size: '65,000 sq ft',
      cover: IMG.hillside,
      description: 'A 24-villa wellness retreat carved into volcanic terraces. Each villa is a shadow — dark stone, dark timber, and a single frame of the valley.',
      descriptionBn: 'আগ্নেয় সোপানে নির্মিত ২৪ ভিলার ওয়েলনেস রিট্রিট। প্রতিটি ভিলা ছায়ার মতো — কালো পাথর, কালো কাঠ ও উপত্যকার এক ফ্রেম।',
      concept: 'Silence as architecture — subtraction until only shadow, stone and one view remain.',
      specs: [['Villas', '24 + wellness pavilion'], ['Terraces', 'Volcanic stone lining'], ['Spa', '4,200 sq ft'], ['Completion', '2026 (planned)']],
      images: [
        { url: IMG.hillside, type: 'GALLERY', caption: 'Terrace studies' },
        { url: IMG.render3d, type: 'RENDER', caption: 'Villa render' },
        { url: IMG.model, type: 'RENDER', caption: 'Site model' },
      ],
    },
  ]

  const projectIds: Record<string, string> = {}
  for (const [i, p] of projects.entries()) {
    const row = await db.project.create({
      data: {
        slug: p.slug, title: p.title, titleBn: p.titleBn,
        categoryId: cats[p.cat],
        location: p.location,
        clientName: p.clientName,
        clientPrivate: p.clientPrivate !== false,
        description: p.description, descriptionBn: p.descriptionBn,
        concept: p.concept,
        completionDate: p.completionDate, size: p.size, status: p.status,
        coverImage: p.cover,
        videoUrl: p.videoUrl,
        specs: JSON.stringify(p.specs.map(([label, value]) => ({ label, value }))),
        isFeatured: !!p.featured,
        order: i,
        images: { create: p.images.map((img, idx) => ({ ...img, order: idx })) },
      },
    })
    projectIds[p.slug] = row.id
  }

  // ── Services ──
  const services = [
    {
      slug: 'architecture', title: 'Architecture Services', titleBn: 'স্থাপত্য সেবা', icon: 'Landmark',
      excerpt: 'Full-scope architectural design from feasibility to handover — residences, workplaces and cultural landmarks.',
      excerptBn: 'সম্ভাব্যতা যাচাই থেকে হস্তান্তর পর্যন্ত পূর্ণাঙ্গ স্থাপত্য নকশা — বাসভবন, কর্মক্ষেত্র ও সাংস্কৃতিক ল্যান্ডমার্ক।',
      description: 'Our architectural practice covers the complete arc of a building’s life. We begin with site studies and feasibility, develop concept and schematic design, steer approvals and permits, then document and administer construction to the last detail. Every commission is led by a partner and supported by our in-house engineering coordinators.',
      image: IMG.archDetail, priceFrom: 'USD 40 / sq ft',
      features: [
        { title: 'Feasibility & Site Studies', desc: 'Massing options, orientation, regulatory capacity and cost bands before you commit.' },
        { title: 'Concept & Schematic Design', desc: 'Narrative-driven concepts developed in model, sketch and 3D.' },
        { title: 'Design Development', desc: 'Materials, structure, MEP coordination and detailing at 1:20.' },
        { title: 'Construction Documentation', desc: 'Permit-ready drawings, specifications and BOQ.' },
        { title: 'Site Administration', desc: 'Weekly site reviews, quality control and contractor coordination.' },
      ],
    },
    {
      slug: 'interior', title: 'Interior Design', titleBn: 'ইন্টেরিয়র ডিজাইন', icon: 'Sofa',
      excerpt: 'Bespoke interior compositions — spatial planning, lighting design, custom furniture and full styling.',
      excerptBn: 'বেশামর্জি ইন্টেরিয়র — স্পেস প্ল্যানিং, লাইটিং ডিজাইন, কাস্টম ফার্নিচার ও সম্পূর্ণ স্টাইলিং।',
      description: 'Interiors are where architecture is touched. Our interior studio plans space, light and movement, then designs the objects that fill it — furniture, rugs, door hardware, joinery — all produced with our network of master craftspeople across Asia and Europe.',
      image: IMG.livingGold, priceFrom: 'USD 35 / sq ft',
      features: [
        { title: 'Spatial Planning', desc: 'Circulation, ergonomics and room choreography.' },
        { title: 'Lighting Design', desc: 'Layered architectural and decorative lighting with scenes.' },
        { title: 'Custom Furniture & Joinery', desc: 'Studio-designed, craft-produced pieces.' },
        { title: 'Material & Finish Curation', desc: 'Stone, timber, textile palettes sampled and mocked-up.' },
        { title: 'Full Styling & Installation', desc: 'Art curation, accessories and final dress.' },
      ],
    },
    {
      slug: 'residential', title: 'Residential Design', titleBn: 'আবাসিক ডিজাইন', icon: 'Home',
      excerpt: 'Private villas, family homes and urban residences shaped by climate, site and ritual.',
      excerptBn: 'জলবায়ু, জায়গা ও জীবনযাত্রা অনুযায়ী গড়া প্রাইভেট ভিলা, পারিবারিক বাড়ি ও শহুরে বাসভবন।',
      description: 'A home is the most personal architecture we make. Our residential work spans cliff-edge villas, courtyard houses and heritage renovations — each tuned to how a family actually lives: morning light at breakfast, evening shade at the pool, quiet for reading, celebration for gathering.',
      image: IMG.poolVilla, priceFrom: 'USD 45 / sq ft',
      features: [
        { title: 'Private Villas', desc: 'Bespoke homes from 4,000 to 30,000 sq ft.' },
        { title: 'Heritage Renovation', desc: 'Sensitive restoration with modern services.' },
        { title: 'Urban Residences', desc: 'Apartments and penthouses in dense contexts.' },
        { title: 'Estate Landscape Integration', desc: 'Gardens, pools and terrain as one composition.' },
      ],
    },
    {
      slug: 'commercial', title: 'Commercial Design', titleBn: 'বাণিজ্যিক ডিজাইন', icon: 'Building2',
      excerpt: 'Headquarters, retail destinations and mixed-use landmarks engineered for brand and performance.',
      excerptBn: 'ব্র্যান্ড ও পারফরম্যান্সের জন্য নকশাকৃত হেডকোয়ার্টার, রিটেইল গন্তব্য ও মিক্সড-ইউজ ল্যান্ডমার্ক।',
      description: 'Commercial buildings must work hard and mean something. We design headquarters, offices, retail and mixed-use developments that perform — energy, efficiency, leasing — while carrying a brand identity strong enough to anchor a skyline.',
      image: IMG.officeGlass, priceFrom: 'USD 38 / sq ft',
      features: [
        { title: 'Corporate Headquarters', desc: 'Identity-driven workplaces for 100–1,500 staff.' },
        { title: 'Retail & Showrooms', desc: 'Experiential environments that convert footfall.' },
        { title: 'Mixed-Use Developments', desc: 'Vertical neighbourhoods balancing uses and returns.' },
        { title: 'Fit-to-Suit Workplaces', desc: 'Tenant interiors with 8–14 week delivery tracks.' },
      ],
    },
    {
      slug: 'landscape', title: 'Landscape Design', titleBn: 'ল্যান্ডস্কেপ ডিজাইন', icon: 'Trees',
      excerpt: 'Gardens, courtyards and terrain design — native planting, water management and edible landscapes.',
      excerptBn: 'বাগান, কোর্টইয়ার্ড ও ভূ-নকশা — দেশি উদ্ভিদ, পানি ব্যবস্থাপনা ও ভোজ্য ল্যান্ডস্কেপ।',
      description: 'Landscape is the longest relationship a building has. We design gardens that mature over decades: native planting palettes, rainwater harvesting, shaded outdoor rooms and landscapes that produce — fruit, herbs, shade.',
      image: IMG.gardenPath, priceFrom: 'USD 12 / sq ft',
      features: [
        { title: 'Estate Gardens', desc: 'Masterplanned grounds with seasonal succession.' },
        { title: 'Courtyards & Rooftops', desc: 'Intimate green rooms in dense sites.' },
        { title: 'Water Systems', desc: 'Pools, streams and rain-harvest ecologies.' },
        { title: 'Edible Landscapes', desc: 'Orchards and kitchen gardens woven into design.' },
      ],
    },
    {
      slug: 'visualization', title: '3D Visualization', titleBn: 'থ্রিডি ভিজ্যুয়ালাইজেশন', icon: 'Boxes',
      excerpt: 'Photorealistic renders, cinematic walk-throughs and VR — see your space before it exists.',
      excerptBn: 'ফটোরিয়ালিস্টিক রেন্ডার, সিনেমাটিক ওয়াক-থ্রু ও ভিআর — নির্মাণের আগেই আপনার স্পেস দেখুন।',
      description: 'Our visualization studio turns drawings into experiences. Photorealistic stills resolve every material decision; animated walk-throughs carry clients through space and time; VR previews let owners stand inside unbuilt rooms and change finishes in real time.',
      image: IMG.render3d, priceFrom: 'USD 900 / image',
      features: [
        { title: 'Photorealistic Stills', desc: 'Exterior and interior renders with human-grade light.' },
        { title: 'Cinematic Walk-throughs', desc: '60–180 second films with sound design.' },
        { title: 'VR Previews', desc: 'Headset-ready environments with finish swapper.' },
        { title: 'Physical Models', desc: '1:100 to 1:20 craft models in our workshop.' },
      ],
    },
  ]
  for (const [i, s] of services.entries()) {
    await db.service.create({ data: { ...s, order: i, features: JSON.stringify(s.features) } })
  }

  // ── Team ──
  const team = [
    { name: 'Ayesha Rahman', nameBn: 'আয়েশা রহমান', role: 'Founding Principal Architect', roleBn: 'প্রতিষ্ঠাতা প্রিন্সিপাল স্থপতি', photo: IMG.teamAyesha, featured: true,
      bio: 'Ayesha founded ARCHORA after a decade at leading practices in London and Singapore. Her work pursues climatic architecture with editorial calm — buildings that feel inevitable. She lectures internationally and leads the studio’s design reviews.',
      bioBn: 'লন্ডন ও সিঙ্গাপুরের শীর্ষ প্রতিষ্ঠানে এক দশকের অভিজ্ঞতার পর আয়েশা আর্কোরা প্রতিষ্ঠা করেন। তাঁর কাজ জলবায়ু-সচেতন স্থাপত্য ও শান্ত সৌন্দর্যের অনুসন্ধান।' },
    { name: 'Daniel Okafor', nameBn: 'ড্যানিয়েল ওকাফোর', role: 'Design Director, Architecture', roleBn: 'ডিজাইন ডিরেক্টর, স্থাপত্য', photo: IMG.teamDaniel, featured: true,
      bio: 'Daniel leads the architecture team across Dubai and Dhaka. Twenty years of built work spans hospitality towers, civic pavilions and private houses on three continents.',
      bioBn: 'ড্যানিয়েল দুবাই ও ঢাকার স্থাপত্য দলের নেতৃত্ব দেন। তিন মহাদেশে তাঁর নির্মিত কাজ ছড়িয়ে আছে।' },
    { name: 'Sofia Marchetti', nameBn: 'সোফিয়া মার্চেট্টি', role: 'Head of Interior Design', roleBn: 'ইন্টেরিয়র ডিজাইন প্রধান', photo: IMG.teamSofia, featured: true,
      bio: 'Milan-trained, Sofia composes interiors like still lifes — reduced palettes, bespoke furniture, and light treated as material.',
      bioBn: 'মিলান-প্রশিক্ষিত সোফিয়া ইন্টেরিয়র সাজান স্থিরচিত্রের মতো — সংক্ষিপ্ত রং, বেশামর্জি ফার্নিচার ও উপকরণ হিসেবে আলো।' },
    { name: 'Arif Chowdhury', nameBn: 'আরিফ চৌধুরী', role: 'Technical Director', roleBn: 'টেকনিক্যাল ডিরেক্টর', photo: IMG.teamArif, featured: true,
      bio: 'Arif translates concept into constructible detail, leading documentation, specification and site quality for every commission.',
      bioBn: 'আরিফ ধারণাকে নির্মাণযোগ্য বিস্তারিতে রূপ দেন — ডকুমেন্টেশন, স্পেসিফিকেশন ও সাইট কোয়ালিটির নেতৃত্বে।' },
    { name: 'Priya Nair', nameBn: 'প্রিয়া নায়ার', role: 'Head of 3D Visualization', roleBn: 'থ্রিডি ভিজ্যুয়ালাইজেশন প্রধান', photo: IMG.teamPriya,
      bio: 'Priya’s renders are indistinguishable from photography. She leads the visualization studio’s films, VR and real-time engines.',
      bioBn: 'প্রিয়ার রেন্ডার আলোকচিত্রের মতো বাস্তব। তিনি ভিজ্যুয়ালাইজেশন স্টুডিওর চলচ্চিত্র, ভিআর ও রিয়েল-টাইম ইঞ্জিনের নেতৃত্বে।' },
    { name: 'Marcus Hale', nameBn: 'মার্কাস হেল', role: 'Landscape Director', roleBn: 'ল্যান্ডস্কেপ ডিরেক্টর', photo: IMG.teamMarcus,
      bio: 'Marcus designs gardens that mature for decades — native meadows, water ecologies and shaded outdoor rooms.',
      bioBn: 'মার্কাস এমন বাগান ডিজাইন করেন যা দশকের পর দশক পরিণত হয় — দেশি ঘাস, পানি বাস্তুতন্ত্র ও ছায়া-ঘেরা বাইরের কক্ষ।' },
    { name: 'Nadia Islam', nameBn: 'নাদিয়া ইসলাম', role: 'Senior Architect, Residential', roleBn: 'সিনিয়র স্থপতি, আবাসিক', photo: IMG.teamNadia,
      bio: 'Nadia leads the residential studio’s villa commissions, with a specialty in courtyard houses for hot-humid climates.',
      bioBn: 'নাদিয়া আবাসিক স্টুডিওর ভিলা কমিশন পরিচালনা করেন; উষ্ণ-আর্দ্র জলবায়ুর কোর্টইয়ার্ড বাড়িতে বিশেষ দক্ষতা।' },
    { name: 'Kenji Watanabe', nameBn: 'কেনজি ওয়াতানাবে', role: 'Creative Technologist', roleBn: 'ক্রিয়েটিভ টেকনোলজিস্ট', photo: IMG.teamKenji,
      bio: 'Kenji bridges design and computation — parametric studies, environmental simulation and the studio’s digital craft pipeline.',
      bioBn: 'কেনজি ডিজাইন ও কম্পিউটেশনের সেতু — প্যারামেট্রিক গবেষণা, পরিবেশ সিমুলেশন ও স্টুডিওর ডিজিটাল পাইপলাইন।' },
  ]
  for (const [i, m] of team.entries()) {
    const { featured, bioBn, bio, ...rest } = m
    await db.teamMember.create({
      data: { ...rest, bio, bioBn, isFeatured: !!featured, order: i },
    })
  }

  // ── Testimonials ──
  const testimonials = [
    { clientName: 'Farhan Chowdhury', clientRole: 'Chairman', clientCompany: 'Chowdhury Holdings', projectRef: 'Villa Azure Coast', rating: 5,
      quote: 'ARCHORA listened for three months before drawing a single line. The villa they delivered understands our family better than we articulated it ourselves.',
      quoteBn: 'একটি রেখা টানার আগেই তিন মাস ধরে আর্কোরা শুনেছে। তাঁরা যে ভিলা বানিয়েছে, সেটি আমাদের পরিবারকে আমাদের চেয়েও ভালো বোঝে।', featured: true },
    { clientName: 'Nusrat Jahan', clientRole: 'COO', clientCompany: 'Meridian Hotels Group', projectRef: 'Meridian Sky Hotel', rating: 5,
      quote: 'They delivered a 180,000 sq ft hotel on schedule with a design language our guests photograph every single day. RevPAR is up 34% year on year.',
      quoteBn: 'তাঁরা সময়মতো ১,৮০,০০০ বর্গফুটের হোটেল ডেলিভার করেছে — এমন ডিজাইন যা অতিথিরা প্রতিদিন ছবি তোলে। বার্ষিক RevPAR ৩৪% বেড়েছে।', featured: true },
    { clientName: 'Ravi Menon', clientRole: 'CEO', clientCompany: 'Lattice Technologies', projectRef: 'The Lattice Workspace', rating: 5,
      quote: 'Our attrition dropped the year we moved in. People arrive early to sit in the atrium. That is what architecture did for our culture.',
      quoteBn: 'নতুন ভবনে আসার পর কর্মী ছাড়ার হার কমে গেছে। মানুষ আগে এসে অ্যাট্রিয়ামে বসে। স্থাপত্য আমাদের সংস্কৃতির জন্য যা করেছে।', featured: true },
    { clientName: 'Private Client', clientRole: 'Homeowner', clientCompany: 'Casa Lumen', projectRef: 'Casa Lumen', rating: 5,
      quote: 'Every evening at five, light crosses the courtyard exactly the way Ayesha sketched it on day one. It feels like the house was always here.',
      quoteBn: 'প্রতি সন্ধ্যা পাঁচটায় আলো ঠিক সেভাবে কোর্টইয়ার্ড পার হয়, যেভাবে প্রথম দিনে আয়েশা স্কেচ করেছিলেন। মনে হয় বাড়িটি চিরকাল থেকেই এখানে ছিল।', featured: true },
    { clientName: 'Imran Khan', clientRole: 'Managing Partner', clientCompany: 'Harbour & Partners', projectRef: 'Harbour Law Offices', rating: 5,
      quote: 'Clients now walk into our office and immediately trust us with their biggest disputes. The space argues our case before we do.',
      quoteBn: 'ক্লায়েন্টরা এখন অফিসে প্রবেশ করেই আমাদের বিশ্বাস করে। স্পেস আমাদের হয়ে যুক্তি দেয়।' },
    { clientName: 'Amelia Hart', clientRole: 'Art Collector', clientCompany: 'Penthouse Oberon', projectRef: 'Penthouse Oberon', rating: 5,
      quote: 'They designed the walls around my collection, not the collection around walls. Sofia’s restraint gave my paintings room to breathe.',
      quoteBn: 'তাঁরা আমার সংগ্রহের চারপাশে দেয়াল ডিজাইন করেছে, দেয়ালের চারপাশে সংগ্রহ নয়। সোফিয়ার সংযম আমার ছবিগুলোকে নিঃশ্বাস নেওয়ার জায়গা দিয়েছে।' },
    { clientName: 'Dr. Senaka Perera', clientRole: 'Private Client', clientCompany: 'Garden of Edges', projectRef: 'Garden of Edges', rating: 5,
      quote: 'Two years on, the meadows have taken over exactly as promised. Marcus designed a garden that knows what it wants to become.',
      quoteBn: 'দুই বছর পর ঘাসের মাঠ হুবহু প্রতিশ্রুতি অনুযায়ী বিস্তৃত হয়েছে। মার্কাস এমন বাগান ডিজাইন করেছেন যা জানে সে কী হতে চায়।' },
    { clientName: 'Lena Hoffmann', clientRole: 'Director', clientCompany: 'Arc Foundation', projectRef: 'Arc Pavilion Gallery', rating: 5,
      quote: 'The first model review moved me to tears — a single 90-meter arc holding all our dreams. Construction is faithful to that promise.',
      quoteBn: 'প্রথম মডেল রিভিউতে আমি কেঁদে ফেলেছিলাম — একটাই ৯০ মিটার খিলান আমাদের সব স্বপ্ন ধরে রেখেছে। নির্মাণ সেই প্রতিশ্রুতিতে অবিচল।' },
  ]
  for (const t of testimonials) {
    const { featured, ...rest } = t
    await db.testimonial.create({ data: { ...rest, isFeatured: !!featured } })
  }

  // ── Journal ──
  const posts = [
    {
      slug: 'designing-with-light-not-lamps', title: 'Designing with Light, Not Lamps', titleBn: 'ল্যাম্প নয়, আলো দিয়ে ডিজাইন',
      excerpt: 'Our philosophy of daylight-first interiors — and why the best room in a house should need no switch before 6pm.',
      excerptBn: 'দিনের আলোকে প্রাধান্য দেওয়া ইন্টেরিয়র দর্শন — কেন ঘরের সেরা কক্ষে সন্ধ্যা ছয়টার আগে সুইচ লাগে না।',
      category: 'Philosophy', readMinutes: 6, cover: IMG.reading,
      content: `The most expensive object in any ARCHORA interior is not the stone or the brass. It is the section of the building — the height, the depth, the orientation that lets daylight travel.\n\nWe begin every interior by mapping the sun for all four seasons. Rooms are named after their light before they are named after their function: the breakfast room faces east because morning light should fall on the table where the day begins; the library faces north because reading wants shadow, not sun.\n\nOnly after daylight is choreographed do we place a single lamp. Artificial light then becomes punctuation — a sculpture over the dining table, a wash of warmth at the entrance, a reading pool beside the chair. If a room needs many lamps before 6pm, we did not design the section correctly.\n\nThis discipline costs nothing extra. It simply demands that architects and interior designers share one drawing — and one obsession.`,
    },
    {
      slug: 'material-honesty-stone-timber-brass', title: 'Material Honesty: Stone, Timber, Brass', titleBn: 'উপকরণের সততা: পাথর, কাঠ, পিতল',
      excerpt: 'Why we specify three materials, not thirty — and how restraint ages into richness.',
      excerptBn: 'ত্রিশ নয়, তিনটি উপকরণ কেন নির্দিষ্ট করি — আর কীভাবে সংযম সময়ের সাথে সমৃদ্ধ হয়।',
      category: 'Craft', readMinutes: 5, cover: IMG.materialBoard,
      content: `A room with thirty materials is a showroom. A room with three is a home.\n\nOur material library holds thousands of samples, yet our specifications rarely exceed three families per project. One stone for floors and wet areas. One timber for all joinery. One metal for every touch — handles, switches, hinges.\n\nThe rule sounds simple; keeping it is brutal. Every temptation to add a fourth material is really an admission that the composition needs more thought, not more stuff.\n\nThe reward arrives years later. Stone wears into patina, timber darkens where hands touch, brass loses its shine and gains a story. Three materials, aging together, become a single quiet biography of a family.`,
    },
    {
      slug: 'courtyards-for-hot-humid-cities', title: 'Courtyards for Hot, Humid Cities', titleBn: 'উষ্ণ ও আর্দ্র শহরের জন্য কোর্টইয়ার্ড',
      excerpt: 'Field notes from Dhaka, Chennai and Jakarta on the oldest air-conditioning technology: the courtyard.',
      excerptBn: 'ঢাকা, চেন্নাই ও জাকার্তা থেকে প্রাচীনতম এয়ার-কন্ডিশনিং প্রযুক্তির ফিল্ড নোট: কোর্টইয়ার্ড।',
      category: 'Field Notes', readMinutes: 7, cover: IMG.courtyard,
      content: `Before compressors, cities in the tropics cooled themselves with architecture. The courtyard was the machine: a vertical chimney of moving air, a rain collector, a private sky.\n\nMeasuring three of our built courtyards across monsoon seasons taught us precise lessons. Water matters more than shade — a courtyard with a small water channel drops perceived temperature by two degrees. Height beats width — a narrow 1:2 court moves air better than a wide plaza. Cross-ventilation must be designed at furniture level, not just plan level: a louvered window behind a bed cools sleep better than any duct.\n\nWe now refuse to design a hot-humid residence without a court. It is not nostalgia. It is the most efficient machine we know.`,
    },
    {
      slug: 'the-first-meeting-what-we-ask-clients', title: 'The First Meeting: What We Ask Clients', titleBn: 'প্রথম সাক্ষাৎ: ক্লায়েন্টকে আমরা যা জিজ্ঞেস করি',
      excerpt: 'Our senior architects share the seven questions that shape every commission before a single sketch.',
      excerptBn: 'একটিও স্কেচের আগে প্রতিটি কমিশনকে রূপ দেয় এমন সাতটি প্রশ্ন — আমাদের সিনিয়র স্থপতিদের ভাষ্য।',
      category: 'Process', readMinutes: 4, cover: IMG.sketch,
      content: `1. Where does your family gather on a Sunday afternoon? — Architecture is social choreography.\n\n2. What time do you wake, and what is the first thing you want to see? — Mornings design bedrooms.\n\n3. What do you want to get rid of from your current home? — Complaints are programs in disguise.\n\n4. What must this house be able to host at its absolute maximum? — Design for the peak, live in the average.\n\n5. What will this house look like in twenty years — who grows, who leaves? — Time is the invisible client.\n\n6. What is the one view you would protect at all costs? — Every building sacrifices; choose the sacrifice consciously.\n\n7. What does luxury mean to you — in one sentence? — We have never received the same answer twice.`,
    },
    {
      slug: 'rendering-into-reality-visualization-pipeline', title: 'From Render to Reality: Our Visualization Pipeline', titleBn: 'রেন্ডার থেকে বাস্তবতা: আমাদের ভিজ্যুয়ালাইজেশন পাইপলাইন',
      excerpt: 'How a villa moves from massing model to photoreal still — and why clients cry at render reviews.',
      excerptBn: 'একটি ভিলা কীভাবে মাসিং মডেল থেকে ফটোরিয়াল স্টিলে পৌঁছায় — এবং কেন রেন্ডার রিভিউতে ক্লায়েন্টরা কাঁদেন।',
      category: 'Studio', readMinutes: 5, cover: IMG.render3d,
      content: `Week 1: massing in real-time engine. Sun study, wind study, view corridors — decisions, not images.\n\nWeek 3: material resolution. Every surface receives its true specification — the exact sandstone, the exact brass. This is where renders stop being pictures and start being previews.\n\nWeek 5: light. A render of an evening room takes eleven lighting passes before the team agrees it feels like 6:40pm.\n\nWeek 7: the human. One figure, walking naturally. Without her, spaces read as museums; with her, they become homes.\n\nThe result: by the time clients approve the final still, they have emotionally moved in. Construction is simply the house catching up with the decision they already made.`,
    },
    {
      slug: 'why-we-model-every-project-in-timber', title: 'Why We Still Model Every Project in Timber', titleBn: 'প্রতিটি প্রকল্প এখনো কেন কাঠে মডেল করি',
      excerpt: 'Inside the ARCHORA model workshop — and what a 1:100 model reveals that no screen ever will.',
      excerptBn: 'আর্কোরা মডেল ওয়ার্কশপের ভেতরে — এবং ১:১০০ মডেল কী প্রকাশ করে যা কোনো স্ক্রিন পারে না।',
      category: 'Craft', readMinutes: 4, cover: IMG.model,
      content: `Every ARCHORA commission is modeled in basswood at 1:100 before design freeze. Not for clients — for us.\n\nScreens seduce. A render can hide a dead corridor behind a beautiful camera angle. A model confesses. Hold a model to your eye at inhabitant height and the truth appears instantly: where sightlines die, where rooms feel pinched, where the plan is lying.\n\nOur workshop has produced over two hundred models. Each takes eleven days. Each has saved us from at least one irreversible mistake.\n\nThe computer tells us whether a building works. The model tells us whether it is loved.`,
    },
  ]
  const now = Date.now()
  for (const [i, p] of posts.entries()) {
    await db.blogPost.create({
      data: { ...p, publishedAt: new Date(now - i * 14 * 24 * 3600 * 1000) },
    })
  }

  // ── Consultations ──
  const consults = [
    { ref: 'AR-C-240001', name: 'Rahim Uddin', phone: '+880 1712 345678', email: 'rahim.uddin@example.com', projectType: 'Residential Villa', propertyType: 'Private plot', size: '8,000 sq ft', location: 'Purbachal, Dhaka', budget: 'USD 400k–600k', preferredDate: '2024-07-15', message: 'Looking for a family villa with courtyard and pool. Three generations will live together.', status: 'PENDING' },
    { ref: 'AR-C-240002', name: 'Sarah Thompson', phone: '+971 50 123 4567', email: 'sarah.t@example.com', projectType: 'Interior Design', propertyType: 'Apartment', size: '2,400 sq ft', location: 'Marina, Dubai', budget: 'USD 150k–250k', preferredDate: '2024-07-20', message: 'Full renovation of a 3BR apartment. Love the Penthouse Oberon palette.', status: 'APPROVED' },
    { ref: 'AR-C-240003', name: 'Farhan Chowdhury', phone: '+880 1811 234567', email: 'client@demo.com', projectType: 'Residential Villa', propertyType: 'Private plot', size: '14,000 sq ft', location: 'Savar, Dhaka', budget: 'USD 800k+', preferredDate: '2024-08-01', message: 'Second villa project. Want to discuss the Obsidian palette for a lakeside plot.', status: 'COMPLETED' },
    { ref: 'AR-C-240004', name: 'Miguel Alvarez', phone: '+44 7700 900123', email: 'miguel.a@example.com', projectType: 'Commercial', propertyType: 'Office building', size: '30,000 sq ft', location: 'Camden, London', budget: 'USD 1.5M+', message: 'Boutique co-working HQ, 4 floors, needs façade redesign.', status: 'SCHEDULED' },
    { ref: 'AR-C-240005', name: 'Anika Das', phone: '+880 1934 567890', email: 'anika.das@example.com', projectType: '3D Visualization', propertyType: 'Existing project', size: 'N/A', location: 'Remote', budget: 'Under USD 20k', message: 'Need 8 exterior renders for a condo we are marketing.', status: 'PENDING' },
  ]
  const consultIds: Record<string, string> = {}
  for (const [i, c] of consults.entries()) {
    const row = await db.consultationRequest.create({
      data: { ...c, createdAt: new Date(now - (i + 1) * 3 * 24 * 3600 * 1000) },
    })
    consultIds[c.ref] = row.id
  }
  await db.consultationAppointment.create({
    data: {
      consultationId: consultIds['AR-C-240004'],
      scheduledAt: new Date(now + 5 * 24 * 3600 * 1000),
      mode: 'VIDEO',
      meetingNote: 'Zoom call with Miguel + facilities lead. Prepare Camden case studies.',
    },
  })
  const editor = await db.adminUser.findUnique({ where: { email: 'editor@archora.studio' } })
  await db.consultationRequest.update({ where: { id: consultIds['AR-C-240002'] }, data: { assignedToId: editor?.id, adminNotes: 'Strong lead — portfolio sent, loves Casa Lumen. Follow up Friday.' } })

  // ── Client project + milestones + documents for demo client ──
  const cp = await db.clientProject.create({
    data: {
      clientId: demoClient.id,
      projectId: projectIds['villa-azure-coast'],
      progress: 68,
      startedAt: '2023-03-01',
      dueDate: '2024-09-30',
      milestones: {
        create: [
          { title: 'Concept Design Approval', titleBn: 'কনসেপ্ট ডিজাইন অনুমোদন', description: 'Concept, massing and budget band signed off.', status: 'COMPLETED', completedAt: '2023-04-15', order: 0 },
          { title: 'Design Development', titleBn: 'ডিজাইন ডেভেলপমেন্ট', description: 'Materials, joinery and lighting design resolved.', status: 'COMPLETED', completedAt: '2023-07-30', order: 1 },
          { title: 'Permits & Approvals', titleBn: 'অনুমতি ও অনুমোদন', description: 'RAJUK clearance and environmental permits.', status: 'COMPLETED', completedAt: '2023-10-12', order: 2 },
          { title: 'Structure Complete', titleBn: 'কাঠামো সম্পন্ন', description: 'RCC frame and cantilever steelwork topped out.', status: 'COMPLETED', completedAt: '2024-03-20', order: 3 },
          { title: 'Facade & MEP Fit-out', titleBn: 'ফ্যাসাদ ও এমইপি ফিট-আউট', description: 'Stone cladding, glazing and services installation.', status: 'IN_PROGRESS', dueDate: '2024-08-15', order: 4 },
          { title: 'Interior Fit-out', titleBn: 'ইন্টেরিয়র ফিট-আউট', description: 'Joinery, kitchen, baths and final styling.', status: 'PENDING', dueDate: '2024-09-20', order: 5 },
          { title: 'Handover', titleBn: 'হস্তান্তর', description: 'Snagging, client orientation and key handover.', status: 'PENDING', dueDate: '2024-09-30', order: 6 },
        ],
      },
      documents: {
        create: [
          { name: 'Villa Azure Coast — Concept Design Report.pdf', url: '/api/media/file/sample-concept.pdf', type: 'PDF' },
          { name: 'Facade Stone Specification.pdf', url: '/api/media/file/sample-facade.pdf', type: 'PDF' },
          { name: 'Progress Report — June 2024.pdf', url: '/api/media/file/sample-progress.pdf', type: 'PDF' },
        ],
      },
    },
  })

  // ── Quotations for demo client ──
  const q1 = await db.quotation.create({
    data: {
      quoteNumber: 'AR-Q-2024-001',
      clientId: demoClient.id,
      consultationId: consultIds['AR-C-240003'],
      projectId: projectIds['villa-azure-coast'],
      title: 'Villa Azure Coast — Full Architectural & Interior Scope',
      projectScope: 'Complete architectural design, interior design and landscape supervision for a 12,400 sq ft cliff-edge villa including infinity pool and 1.2 acre coastal garden.',
      timeline: '14 months from design freeze to handover',
      validUntil: new Date(now + 30 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      status: 'SENT',
      currency: 'USD',
      terms: '1. 40% advance on acceptance, 30% at design freeze, 30% monthly against milestones.\n2. Fees include two major revisions per stage; additional revisions billed at USD 120/hour.\n3. Third-party fees (permits, consultants) are billed at cost.\n4. This proposal is valid until the date stated above.\n5. All intellectual property transfers to the client upon full payment.',
      noteToClient: 'Farhan — the team is genuinely excited about the lakeside concept. This proposal reflects the full scope we discussed on Tuesday. Ayesha has reserved studio capacity for a September start.',
      accessToken: 'qt-demo-azure-coast-2024',
      sentAt: new Date(now - 6 * 24 * 3600 * 1000),
      items: {
        create: [
          { description: 'Architectural Design — Full Scope', detail: 'Concept → construction documentation → site administration', quantity: 1, unit: 'lot', unitPrice: 168000, order: 0 },
          { description: 'Interior Design & Styling', detail: 'All interiors, bespoke furniture coordination, final dress', quantity: 12400, unit: 'sq ft', unitPrice: 11, order: 1 },
          { description: 'Landscape Design', detail: 'Coastal garden, pool deck, native planting plan', quantity: 1, unit: 'lot', unitPrice: 42000, order: 2 },
          { description: '3D Visualization Package', detail: '10 stills + 1 cinematic walk-through', quantity: 1, unit: 'lot', unitPrice: 14500, order: 3 },
        ],
      },
    },
  })
  // totals
  const sub1 = 168000 + 12400 * 11 + 42000 + 14500
  await db.quotation.update({ where: { id: q1.id }, data: { subtotal: sub1, taxRate: 5, discount: 15000, total: sub1 * 1.05 - 15000 } })

  const q2 = await db.quotation.create({
    data: {
      quoteNumber: 'AR-Q-2024-002',
      clientId: demoClient.id,
      title: 'Penthouse Interior — Chattogram Residence',
      projectScope: 'Interior design for a 4,500 sq ft penthouse including custom furniture and art hanging plan.',
      timeline: '6 months',
      validUntil: new Date(now - 10 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      status: 'ACCEPTED',
      currency: 'USD',
      terms: '1. 40% advance on acceptance.\n2. Validity as stated.',
      noteToClient: 'Delighted to have this on the boards. Kick-off scheduled with Sofia.',
      accessToken: 'qt-demo-penthouse-2024',
      sentAt: new Date(now - 80 * 24 * 3600 * 1000),
      respondedAt: new Date(now - 75 * 24 * 3600 * 1000),
      items: {
        create: [
          { description: 'Interior Design & Styling', detail: 'Full penthouse scope', quantity: 4500, unit: 'sq ft', unitPrice: 14, order: 0 },
          { description: 'Bespoke Furniture Package', detail: '12 pieces, craft production', quantity: 1, unit: 'lot', unitPrice: 38000, order: 1 },
        ],
      },
    },
  })
  const sub2 = 4500 * 14 + 38000
  await db.quotation.update({ where: { id: q2.id }, data: { subtotal: sub2, taxRate: 5, discount: 0, total: sub2 * 1.05 } })

  // ── Notifications ──
  await db.notification.createMany({
    data: [
      { clientId: demoClient.id, audience: 'CLIENT', title: 'Facade works ahead of schedule', body: 'Stone cladding on the west elevation is complete. East elevation starts Monday.', type: 'MILESTONE', link: '#/client', createdAt: new Date(now - 2 * 24 * 3600 * 1000) },
      { clientId: demoClient.id, audience: 'CLIENT', title: 'New proposal ready for review', body: 'AR-Q-2024-001 — Villa Azure Coast full scope proposal is awaiting your review.', type: 'QUOTATION', link: `#/quotation/qt-demo-azure-coast-2024`, createdAt: new Date(now - 6 * 24 * 3600 * 1000) },
      { clientId: demoClient.id, audience: 'CLIENT', title: 'Document added', body: 'Progress Report — June 2024 is now available in your documents.', type: 'INFO', link: '#/client', createdAt: new Date(now - 8 * 24 * 3600 * 1000) },
      { clientId: client2.id, audience: 'CLIENT', title: 'Welcome to ARCHORA Client Portal', body: 'Your Meridian Sky Hotel archive is available.', type: 'INFO' },
      { audience: 'ADMIN', title: 'New consultation request AR-C-240001', body: 'Rahim Uddin — Residential Villa — Purbachal, Dhaka', type: 'INFO' },
    ],
  })

  // ── Website settings ──
  await db.websiteSettings.createMany({
    data: [
      { key: 'heroTitle', value: 'Spaces Designed to Inspire.' },
      { key: 'heroSubtitle', value: 'ARCHORA is an international architecture and interior design studio crafting luxury residences, commercial landmarks and timeless interiors across three continents.' },
      { key: 'heroImage', value: IMG.heroVilla },
      { key: 'aboutHeadline', value: 'We do not decorate space. We compose it.' },
      { key: 'contactEmail', value: 'studio@archora.design' },
      { key: 'contactPhone', value: '+880 1711 000 000' },
      { key: 'contactAddress', value: 'House 27, Road 11, Banani, Dhaka 1213' },
      { key: 'seoTitle', value: 'ARCHORA — Spaces Designed to Inspire.' },
      { key: 'seoDescription', value: 'International architecture & interior design studio. Luxury villas, commercial landmarks and bespoke interiors.' },
      { key: 'logoText', value: 'ARCHORA' },
    ],
  })

  // ── Media library ──
  const { ALL_IMAGES } = await import('../src/lib/images')
  for (const url of ALL_IMAGES) {
    await db.mediaLibrary.upsert({
      where: { url },
      create: { url, title: url.split('/').pop()?.split('?')[0] || 'image', source: 'URL' },
      update: {},
    })
  }

  await db.activityLog.create({
    data: { action: 'SEED_COMPLETED', entity: 'System', detail: 'Initial demo dataset', userEmail: 'system@archora.studio' },
  })

  console.log('✓ Seed complete:')
  console.log(`  Projects: ${projects.length} | Services: ${services.length} | Team: ${team.length}`)
  console.log(`  Testimonials: ${testimonials.length} | Posts: ${posts.length} | Consultations: ${consults.length}`)
  console.log(`  Clients: 2 | Quotations: 2 | Admins: 2`)
  console.log('  Admin login: admin@archora.studio / Archora@2024')
  console.log('  Client login: client@demo.com / demo1234')
  console.log(`  Secure quote link: #/quotation/qt-demo-azure-coast-2024`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
