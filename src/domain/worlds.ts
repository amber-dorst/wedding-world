import type { World, WorldId } from './types'

/** The eight starting looks. Copy and palettes come from the PRD. */
export const WORLDS: readonly World[] = [
  {
    id: 'storm-lighthouse',
    name: 'Storm Lighthouse',
    palette: [
      { name: 'Storm white', hex: '#F6F5F2' },
      { name: 'Black diamond', hex: '#15191D' },
      { name: 'Superior slate', hex: '#4D5B64' },
      { name: 'Fog', hex: '#9AA6AD' },
      { name: 'Burgundy bloom', hex: '#6B1C27' },
    ],
    looks: {
      dress: 'Ivory lace, a deep plunge and long sleeves, with black cathedral tulle made to catch the wind',
      suit: 'Charcoal or black wool, a heavy overcoat, a burgundy flower at the lapel',
      'something-else': 'Black wide-leg trousers and a long lace coat that moves in the wind',
    },
    bouquet: 'Black and burgundy roses, white peonies, trailing lace ribbon',
    setting: 'A lighthouse on a cliff over a cold lake in late October',
    details: ['Lace-up boots for the rocks', 'A warm jacket between photos', 'A stone from the shore for everyone there'],
    closingLine: 'Let it storm. We were built for weather.',
  },
  {
    id: 'candlelit-cathedral',
    name: 'Candlelit Cathedral',
    palette: [
      { name: 'Bone', hex: '#EDE6DA' },
      { name: 'Raven', hex: '#0E0D0F' },
      { name: 'Oxblood', hex: '#4A0F17' },
      { name: 'Old gold', hex: '#A68A4B' },
      { name: 'Smoke', hex: '#5B5560' },
    ],
    looks: {
      dress: 'Black velvet or lace, high neck, bishop sleeves, a train that drags on stone, a lace mantilla',
      suit: 'Black velvet dinner jacket, oxblood silk at the collar, an old ring',
      'something-else': 'A black velvet jumpsuit or a long brocade coat over black',
    },
    bouquet: 'Black calla lilies, dark red roses, trailing ivy',
    setting: 'A stone chapel at night, lit by a hundred candles',
    details: ['Candelabras', 'A vintage ring', 'A string quartet playing slow'],
    closingLine: 'Vowed in candlelight, and meant forever.',
  },
  {
    id: 'forest-witch',
    name: 'Forest Witch',
    palette: [
      { name: 'Moss', hex: '#4B5A3A' },
      { name: 'Bark', hex: '#3B2E25' },
      { name: 'Mushroom', hex: '#CDBFAE' },
      { name: 'Fern shadow', hex: '#1F2A1E' },
      { name: 'Plum', hex: '#5A3550' },
    ],
    looks: {
      dress: 'Soft ivory or sage chiffon with floral embroidery and sheer sleeves, a crown of leaves',
      suit: 'Moss or brown tweed, waistcoat, sleeves rolled, a fern in the buttonhole',
      'something-else': 'A flowing sage cape over linen, boots, a handfasting cord at the wrist',
    },
    bouquet: 'Ferns, wild thistle, dark dahlias, dried grasses',
    setting: 'Deep woods in fog, a clearing ringed with old trees',
    details: ['Lanterns in the branches', 'Handfasting cord', 'Boots in the moss'],
    closingLine: 'Married where the old trees could witness it.',
  },
  {
    id: 'desert-moon',
    name: 'Desert Moon',
    palette: [
      { name: 'Sand', hex: '#E3D3BC' },
      { name: 'Rust', hex: '#A4502E' },
      { name: 'Night sky', hex: '#1B1D2E' },
      { name: 'Sage', hex: '#9AA58A' },
      { name: 'Clay rose', hex: '#B97C6E' },
    ],
    looks: {
      dress: 'Flowing crepe or chiffon, open back, cut to move, a long sheer cape instead of a veil',
      suit: 'Sand or rust linen suit, no tie, open collar, gold at the wrist',
      'something-else': 'A rust jumpsuit, or a long open robe over linen, gold jewelry',
    },
    bouquet: 'Pampas grass, dried palm, rust roses, desert succulents',
    setting: 'Open desert at golden hour, then under a full moon',
    details: ['Rugs on the sand', 'A campfire after', 'Gold jewelry'],
    closingLine: 'Nothing for miles but us and the moon.',
  },
  {
    id: 'city-after-dark',
    name: 'City After Dark',
    palette: [
      { name: 'Onyx', hex: '#0B0B0C' },
      { name: 'Champagne', hex: '#E7D7B8' },
      { name: 'Chrome', hex: '#A8ABAF' },
      { name: 'Wine', hex: '#5E1424' },
      { name: 'Pearl', hex: '#F3F0EA' },
    ],
    looks: {
      dress: 'A sleek satin column or a sharp black gown, a birdcage veil or none at all',
      suit: 'A black tux, sharp and simple, maybe velvet slippers',
      'something-else': 'A tailored white or black jumpsuit, or a tux jacket over a slip',
    },
    bouquet: 'A single sculptural bloom, or tight white orchids and black roses',
    setting: 'A rooftop with the skyline lit up behind you',
    details: ['Martinis', 'A jazz trio', 'A dramatic exit through the lobby'],
    closingLine: 'The whole city came to watch.',
  },
  {
    id: 'garden-romance',
    name: 'Garden Romance',
    palette: [
      { name: 'Petal', hex: '#F4E1E1' },
      { name: 'Cream', hex: '#FBF7EF' },
      { name: 'Sage leaf', hex: '#A7B59A' },
      { name: 'Lavender', hex: '#C7B8D8' },
      { name: 'Dusty rose', hex: '#C98F8F' },
    ],
    looks: {
      dress: 'A tulle ball gown with soft floral appliqué and a chapel veil scattered with blossoms',
      suit: 'A light grey or sage suit, a garden rose at the lapel',
      'something-else': 'Floral-print separates or a pastel suit with a flower crown',
    },
    bouquet: 'Garden roses, sweet peas, peonies, all spilling over',
    setting: 'A garden or glass greenhouse in full spring bloom',
    details: ['Long tables under string lights', 'Pastel linens', 'A tiered cake with real flowers'],
    closingLine: 'Everything bloomed, including us.',
  },
  {
    id: 'classic-ivory',
    name: 'Classic Ivory',
    palette: [
      { name: 'Ivory', hex: '#FAF6EC' },
      { name: 'Pearl grey', hex: '#DADAD6' },
      { name: 'Soft gold', hex: '#C7A96B' },
      { name: 'Navy', hex: '#1E2A44' },
      { name: 'Blush', hex: '#EBD3CC' },
    ],
    looks: {
      dress: 'A structured satin ball gown, off the shoulder, with a cathedral veil',
      suit: 'A navy or black tux, white shirt, pearl studs',
      'something-else': 'An ivory tuxedo, or a satin jumpsuit with a long veil or cape',
    },
    bouquet: 'White roses and lily of the valley, tightly wrapped',
    setting: 'A grand ballroom or historic hotel',
    details: ['Pearls', 'A string orchestra', 'A first dance everyone remembers'],
    closingLine: 'Timeless, because we will be.',
  },
  {
    id: 'golden-coast',
    name: 'Golden Coast',
    palette: [
      { name: 'Sunlit sand', hex: '#EADBC4' },
      { name: 'Seafoam', hex: '#9CC5BE' },
      { name: 'Driftwood', hex: '#8E7B67' },
      { name: 'Linen white', hex: '#FAF8F3' },
      { name: 'Sunset coral', hex: '#E08A6C' },
    ],
    looks: {
      dress: 'A light linen or chiffon slip, nothing that fights the breeze, flowers in the hair',
      suit: 'A sand or white linen suit, sleeves rolled, barefoot',
      'something-else': 'Loose linen separates, or a slip dress over trousers, barefoot',
    },
    bouquet: 'White orchids, eucalyptus, a little tropical green',
    setting: 'Barefoot on a beach at sunset',
    details: ['Bare feet', 'A shell ring dish', 'Dinner on the sand'],
    closingLine: 'Salt in our hair and nowhere else to be.',
  },
]

export function getWorld(id: WorldId): World {
  const world = WORLDS.find((w) => w.id === id)
  if (!world) throw new Error(`Unknown world: ${id}`)
  return world
}
