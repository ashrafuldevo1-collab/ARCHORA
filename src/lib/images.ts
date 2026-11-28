// Curated architectural photography (Unsplash License — free for commercial use)
// Central registry used by seed data and UI fallbacks.

const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const IMG = {
  // Hero / signature exteriors
  heroVilla: u('photo-1600585154340-be6161a56a0c', 2400),
  villaAzure: u('photo-1613490493576-7fde63acd811', 2000),
  glassPavilion: u('photo-1600607687939-ce8a6c25118c', 2000),
  modernHouse: u('photo-1580587771525-78b9dba3b914'),
  poolVilla: u('photo-1600596542815-ffad4c1539a9'),
  duskHouse: u('photo-1560448075-bb485b067938'),
  terrace: u('photo-1600047509807-ba8f99d2cdde'),
  hillside: u('photo-1600210492486-724fe5c67fb0'),
  courtyard: u('photo-1523217582562-09d0def993a6'),
  estate: u('photo-1568605114967-8130f3a36994'),
  landmark: u('photo-1564013799919-ab600027ffc6'),
  archDetail: u('photo-1487958449943-2429e8be8625'),
  curve: u('photo-1493397212122-2b85dda8106b'),
  museum: u('photo-1518005020951-eccb494ad742'),
  facade1: u('photo-1435575653489-b0873ec954e2'),
  facade2: u('photo-1481253127861-534498168948'),
  tower: u('photo-1449824913935-59a10b8d2000'),
  skyline: u('photo-1486406146926-c627a92ad1ab'),
  minimal: u('photo-1479839672679-a46483c0e7c8'),
  atrium: u('photo-1431576901776-e539bd916ba2'),
  lines: u('photo-1484154218962-a197022b5858'),
  concrete: u('photo-1470723710355-95304d8aece4'),
  stair: u('photo-1493809842364-78817add7ffb'),

  // Interiors
  livingGold: u('photo-1618221195710-dd6b41faaea6'),
  loungeNeutral: u('photo-1616486338812-3dadae4b4ace'),
  softInterior: u('photo-1616137466211-f939a420be84'),
  marbleBath: u('photo-1631679706909-1844bbd07221'),
  dining: u('photo-1519710164239-da123dc03ef4'),
  bedroom: u('photo-1505693416388-ac5ce068fe85'),
  bathLux: u('photo-1552321554-5fefe8c9ef14'),
  kitchenStone: u('photo-1600585152220-90363fe7e115'),
  kitchenWood: u('photo-1556911220-bff31c812dba'),
  loft: u('photo-1560448204-e02f11c3d0e2'),
  apartment: u('photo-1560185007-cde436f6a4d0'),
  apartment2: u('photo-1560184897-ae75f418493e'),
  interiorWarm: u('photo-1600566752355-35792bedcfea'),
  reading: u('photo-1600210491369-e753d80a41f3'),
  bedroom2: u('photo-1600210491892-03d54c0aaf87'),
  bathMarble: u('photo-1600047509358-9dc75507daeb'),
  hallway: u('photo-1600607688969-a5bfcd646154'),
  lounge2: u('photo-1586023492125-27b2c045efd7'),
  penthouse: u('photo-1600607687920-4e2a09cf159d'),
  stairs: u('photo-1560185127-6ed189bf02f4'),
  interiorClass: u('photo-1448630360428-65456885c650'),
  hotelSuite: u('photo-1512918728675-ed5a9ecdebfd'),
  residence: u('photo-1600585154526-990dced4db0d'),
  study: u('photo-1416339306562-f3d12fefd36f'),

  // Commercial / office
  officeLounge: u('photo-1497366754035-f200968a6e72'),
  officeOpen: u('photo-1497366811353-6870744d04b2'),
  officeWarm: u('photo-1524758631624-e2822e304c36'),
  officeGlass: u('photo-1486406146926-c627a92ad1ab'),
  retail: u('photo-1582719478250-c89cae4dc85b'),

  // Landscape
  gardenPath: u('photo-1416331108676-a22ccb276e35'),
  landscapeDusk: u('photo-1519974719765-e6559eac2575'),
  poolCourtyard: u('photo-1600566753190-17f0baa2a6c3'),
  poolEdge: u('photo-1600573472592-401b489a3cdc'),
  gardenWall: u('photo-1558618666-fcd25c85cd64'),

  // Visualization / construction / process — custom studio assets (face-free, brand palette)
  render3d: u('photo-1585320806297-9794b3e4eeae'),
  site1: u('photo-1503174971373-b1f69850bded'),
  site2: u('photo-1541888946425-d81bb19240f5'),
  blueprint: '/images/studio/blueprint-concept.jpg',
  sketch: u('photo-1503389152951-9f343605f61e'),
  model: u('photo-1517646287270-a5a9ca602e5c'),
  drafting: '/images/studio/drafting-concept.jpg',
  materialBoard: u('photo-1615873968403-89e068629265'),

  // Team portraits — elegant, featureless studio silhouettes (local assets, brand palette)
  teamAyesha: '/images/team/ayesha-rahman.jpg',
  teamDaniel: '/images/team/daniel-okafor.jpg',
  teamSofia: '/images/team/sofia-marchetti.jpg',
  teamArif: '/images/team/arif-chowdhury.jpg',
  teamPriya: '/images/team/priya-nair.jpg',
  teamMarcus: '/images/team/marcus-hale.jpg',
  teamNadia: '/images/team/nadia-islam.jpg',
  teamKenji: '/images/team/kenji-watanabe.jpg',
}

export const ALL_IMAGES = Object.values(IMG)
