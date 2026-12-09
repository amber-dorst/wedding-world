import type { LandscapeId, RegionId, WorldId } from './types'

/**
 * Places the scripted engine can suggest. Every place is real and takes weddings or elopements
 * (by permit, at a venue, or as a symbolic ceremony). Prices are planning ranges in US dollars,
 * checked in December 2026; sources and method are in docs/COSTS.md.
 */
export interface Place {
  id: string
  name: string
  area: string
  region: RegionId
  lat: number
  lon: number
  /** IANA time zone, for local sunset times. */
  timeZone: string
  worlds: readonly WorldId[]
  landscapes: readonly LandscapeId[]
  /** A family-size stay for one night (a suite, two rooms or a rental), low to high season. */
  lodgingPerNight: readonly [number, number]
  /** Local price level for services (photographers, flowers, food), in US dollars: 1 is a typical US price. */
  costIndex: number
  /** One line on why it fits. */
  note: string
  /** Shown only when children are coming. */
  kidNote?: string
}

export const PLACES: readonly Place[] = [
  // US Midwest
  { id: 'split-rock', timeZone: 'America/Chicago', name: 'Split Rock Lighthouse', area: 'North Shore, Minnesota', region: 'us-midwest', lat: 47.2, lon: -91.37, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [200, 450], costIndex: 1, note: 'A lighthouse on a cliff over Lake Superior' },
  { id: 'sleeping-bear', timeZone: 'America/Detroit', name: 'Sleeping Bear Dunes', area: 'Lake Michigan shore', region: 'us-midwest', lat: 44.88, lon: -86.05, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [180, 420], costIndex: 0.95, note: 'Sand dunes over clear fresh water', kidNote: 'The dune bluffs are steep: the climb back up from the water takes hours, not minutes.' },
  { id: 'pictured-rocks', timeZone: 'America/Detroit', name: 'Pictured Rocks', area: 'Munising, Michigan', region: 'us-midwest', lat: 46.49, lon: -86.55, worlds: ['storm-lighthouse', 'forest-witch', 'golden-coast'], landscapes: ['cliffs-water', 'woods', 'beach'], lodgingPerNight: [140, 320], costIndex: 0.9, note: 'Painted sandstone cliffs, birch woods and Superior beaches', kidNote: 'The cliff edges are unfenced and undercut: keep children well back from the rim.' },
  { id: 'ely', timeZone: 'America/Chicago', name: 'Boundary Waters edge', area: 'Ely, Minnesota', region: 'us-midwest', lat: 47.9, lon: -91.87, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [150, 350], costIndex: 0.9, note: 'Pine forest, lakes and quiet' },
  { id: 'badlands', timeZone: 'America/Denver', name: 'Badlands National Park', area: 'South Dakota', region: 'us-midwest', lat: 43.75, lon: -101.94, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [130, 300], costIndex: 0.85, note: 'Striped buttes and a sky full of stars', kidNote: 'Rattlesnakes live here, and the crumbly ridges give way underfoot: stay on the boardwalks.' },
  { id: 'theodore-roosevelt', timeZone: 'America/Denver', name: 'Theodore Roosevelt National Park', area: 'Medora, North Dakota', region: 'us-midwest', lat: 46.92, lon: -103.53, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [130, 300], costIndex: 0.85, note: 'Painted badlands, wild horses and bison', kidNote: 'Bison and wild horses roam free: stay at least 25 yards away, and in the car if they come close.' },
  { id: 'chicago', timeZone: 'America/Chicago', name: 'A Chicago rooftop', area: 'Illinois', region: 'us-midwest', lat: 41.88, lon: -87.63, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [220, 500], costIndex: 1.1, note: 'The skyline lit up behind you' },
  { id: 'drake-chicago', timeZone: 'America/Chicago', name: 'The Drake', area: 'Chicago, Illinois', region: 'us-midwest', lat: 41.9, lon: -87.62, worlds: ['classic-ivory', 'city-after-dark'], landscapes: ['ballroom', 'city'], lodgingPerNight: [280, 600], costIndex: 1.15, note: 'A 1920s ballroom at the top of the Magnificent Mile' },
  { id: 'mackinac', timeZone: 'America/Detroit', name: 'A grand island hotel', area: 'Mackinac Island, Michigan', region: 'us-midwest', lat: 45.85, lon: -84.62, worlds: ['classic-ivory', 'garden-romance'], landscapes: ['ballroom', 'garden'], lodgingPerNight: [300, 900], costIndex: 1.15, note: 'A porch, a ballroom, gardens and no cars' },
  { id: 'little-stone-church', timeZone: 'America/Detroit', name: 'Little Stone Church', area: 'Mackinac Island, Michigan', region: 'us-midwest', lat: 45.86, lon: -84.62, worlds: ['candlelit-cathedral'], landscapes: ['chapel'], lodgingPerNight: [250, 600], costIndex: 1.15, note: 'A fieldstone chapel with stained glass, open May to October' },
  { id: 'old-stone-church', timeZone: 'America/New_York', name: 'Old Stone Church', area: 'Cleveland, Ohio', region: 'us-midwest', lat: 41.5, lon: -81.69, worlds: ['candlelit-cathedral'], landscapes: ['chapel', 'city'], lodgingPerNight: [160, 350], costIndex: 0.95, note: 'An 1850s sandstone church on Public Square, open to all couples' },
  { id: 'chicago-botanic', timeZone: 'America/Chicago', name: 'Chicago Botanic Garden', area: 'Glencoe, Illinois', region: 'us-midwest', lat: 42.15, lon: -87.79, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [180, 400], costIndex: 1.1, note: 'Islands of roses and water gardens' },

  // US Northeast
  { id: 'portland-head', timeZone: 'America/New_York', name: 'Portland Head Light', area: 'Cape Elizabeth, Maine', region: 'us-northeast', lat: 43.62, lon: -70.21, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [250, 550], costIndex: 1.15, note: 'Rocky Atlantic coast and a white lighthouse', kidNote: 'Waves break hard on the ledges below the light: stay above the wet rock.' },
  { id: 'acadia', timeZone: 'America/New_York', name: 'Acadia National Park', area: 'Mount Desert Island, Maine', region: 'us-northeast', lat: 44.34, lon: -68.27, worlds: ['storm-lighthouse', 'forest-witch'], landscapes: ['cliffs-water', 'woods'], lodgingPerNight: [220, 550], costIndex: 1.1, note: 'Pink granite over the sea and spruce woods', kidNote: 'Otter Cliff and Thunder Hole have unfenced drops and surge: hold hands near the edge.' },
  { id: 'block-island', timeZone: 'America/New_York', name: 'Block Island', area: 'Rhode Island', region: 'us-northeast', lat: 41.15, lon: -71.55, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [300, 700], costIndex: 1.25, note: 'Clay bluffs, a brick lighthouse and quiet beaches', kidNote: 'The Mohegan Bluffs stairs are long and steep, and the beach below has rip currents.' },
  { id: 'cape-cod', timeZone: 'America/New_York', name: 'Cape Cod', area: 'Massachusetts', region: 'us-northeast', lat: 41.67, lon: -70, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [250, 600], costIndex: 1.25, note: 'Dune grass and a long sunset' },
  { id: 'catskills', timeZone: 'America/New_York', name: 'The Catskills', area: 'New York', region: 'us-northeast', lat: 42.1, lon: -74.3, worlds: ['forest-witch', 'garden-romance'], landscapes: ['woods', 'garden'], lodgingPerNight: [220, 500], costIndex: 1.15, note: 'Old woods and stone farmhouses' },
  { id: 'longwood', timeZone: 'America/New_York', name: 'A conservatory garden', area: 'Brandywine Valley, Pennsylvania', region: 'us-northeast', lat: 39.87, lon: -75.67, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [180, 400], costIndex: 1.1, note: 'Glass houses in full bloom' },
  { id: 'heinz-chapel', timeZone: 'America/New_York', name: 'Heinz Memorial Chapel', area: 'Pittsburgh, Pennsylvania', region: 'us-northeast', lat: 40.44, lon: -79.95, worlds: ['candlelit-cathedral'], landscapes: ['chapel'], lodgingPerNight: [160, 350], costIndex: 0.95, note: 'A Gothic chapel with towering stained glass, open to all faiths' },
  { id: 'washington-memorial-chapel', timeZone: 'America/New_York', name: 'Washington Memorial Chapel', area: 'Valley Forge, Pennsylvania', region: 'us-northeast', lat: 40.1, lon: -75.44, worlds: ['candlelit-cathedral'], landscapes: ['chapel'], lodgingPerNight: [160, 350], costIndex: 1.05, note: 'A stone chapel with carved oak and a carillon' },
  { id: 'new-york', timeZone: 'America/New_York', name: 'A New York rooftop', area: 'New York City', region: 'us-northeast', lat: 40.71, lon: -74.01, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [350, 750], costIndex: 1.4, note: 'Martinis, a jazz trio, the city below' },
  { id: 'plaza-nyc', timeZone: 'America/New_York', name: 'The Plaza', area: 'New York City', region: 'us-northeast', lat: 40.76, lon: -73.97, worlds: ['classic-ivory', 'city-after-dark'], landscapes: ['ballroom', 'city'], lodgingPerNight: [600, 1400], costIndex: 1.4, note: 'A gilded ballroom on Central Park' },
  { id: 'newport', timeZone: 'America/New_York', name: 'A Newport mansion', area: 'Rhode Island', region: 'us-northeast', lat: 41.47, lon: -71.31, worlds: ['classic-ivory'], landscapes: ['ballroom'], lodgingPerNight: [300, 700], costIndex: 1.3, note: 'Gilded rooms over the sea' },

  // US South
  { id: 'outer-banks', timeZone: 'America/New_York', name: 'The Outer Banks', area: 'North Carolina', region: 'us-south', lat: 35.56, lon: -75.47, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach'], lodgingPerNight: [200, 500], costIndex: 0.95, note: 'Wide beaches, wild horses and the Hatteras light', kidNote: 'Rip currents are common here: swim only near a lifeguard.' },
  { id: 'st-augustine', timeZone: 'America/New_York', name: 'St. Augustine Lighthouse', area: 'Florida', region: 'us-south', lat: 29.89, lon: -81.29, worlds: ['storm-lighthouse'], landscapes: ['beach'], lodgingPerNight: [180, 420], costIndex: 1, note: 'A black-and-white striped tower over the marsh and sea' },
  { id: 'siesta-key', timeZone: 'America/New_York', name: 'Siesta Key', area: 'Sarasota, Florida', region: 'us-south', lat: 27.27, lon: -82.56, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [220, 550], costIndex: 1.05, note: 'Powder-white sand and a Gulf sunset' },
  { id: 'charleston-chapel', timeZone: 'America/New_York', name: 'A candlelit chapel', area: 'Charleston, South Carolina', region: 'us-south', lat: 32.78, lon: -79.93, worlds: ['candlelit-cathedral', 'classic-ivory'], landscapes: ['chapel'], lodgingPerNight: [250, 550], costIndex: 1.1, note: 'Old stone, iron gates and candlelight' },
  { id: 'new-orleans', timeZone: 'America/Chicago', name: 'The French Quarter', area: 'New Orleans, Louisiana', region: 'us-south', lat: 29.96, lon: -90.06, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [180, 450], costIndex: 1.05, note: 'Old chapels, gaslight and a brass band after' },
  { id: 'nashville', timeZone: 'America/Chicago', name: 'A Nashville rooftop', area: 'Tennessee', region: 'us-south', lat: 36.16, lon: -86.78, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [220, 500], costIndex: 1.1, note: 'Neon, live music and the skyline' },
  { id: 'smokies', timeZone: 'America/New_York', name: 'Great Smoky Mountains', area: 'Tennessee', region: 'us-south', lat: 35.65, lon: -83.51, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [150, 350], costIndex: 0.9, note: 'Mist through the ridges at dawn', kidNote: 'Black bears live here: keep food packed away and children close.' },
  { id: 'blue-ridge', timeZone: 'America/New_York', name: 'Blue Ridge Parkway', area: 'Near Asheville, North Carolina', region: 'us-south', lat: 35.7, lon: -82.38, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [160, 380], costIndex: 1, note: 'Rhododendron tunnels and ridge after blue ridge' },
  { id: 'biltmore', timeZone: 'America/New_York', name: 'Biltmore Estate', area: 'Asheville, North Carolina', region: 'us-south', lat: 35.54, lon: -82.55, worlds: ['classic-ivory', 'garden-romance'], landscapes: ['ballroom', 'garden'], lodgingPerNight: [250, 650], costIndex: 1.1, note: 'A chateau, a walled garden and a conservatory' },
  { id: 'savannah-garden', timeZone: 'America/New_York', name: 'A Savannah garden square', area: 'Georgia', region: 'us-south', lat: 32.08, lon: -81.09, worlds: ['garden-romance', 'classic-ivory'], landscapes: ['garden', 'ballroom'], lodgingPerNight: [220, 480], costIndex: 1.05, note: 'Live oaks and Spanish moss' },
  { id: 'marfa', timeZone: 'America/Chicago', name: 'Marfa', area: 'West Texas', region: 'us-south', lat: 30.31, lon: -104.02, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [180, 400], costIndex: 0.95, note: 'High desert and huge stars' },
  { id: 'big-bend', timeZone: 'America/Chicago', name: 'Big Bend National Park', area: 'West Texas', region: 'us-south', lat: 29.27, lon: -103.3, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [150, 350], costIndex: 0.9, note: 'Desert mountains and some of the darkest skies in the country', kidNote: 'Summer heat here is dangerous and help is far away: carry more water than you think.' },

  // US West
  { id: 'point-cabrillo', timeZone: 'America/Los_Angeles', name: 'Point Cabrillo', area: 'Mendocino coast, California', region: 'us-west', lat: 39.35, lon: -123.83, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [250, 550], costIndex: 1.2, note: 'Headland cliffs and Pacific fog', kidNote: 'The bluff edges crumble: stay on the path to the lighthouse.' },
  { id: 'big-sur', timeZone: 'America/Los_Angeles', name: 'Big Sur', area: 'California', region: 'us-west', lat: 36.24, lon: -121.81, worlds: ['storm-lighthouse', 'forest-witch'], landscapes: ['cliffs-water', 'woods'], lodgingPerNight: [350, 900], costIndex: 1.3, note: 'Redwood canyons that end at sea cliffs', kidNote: 'Sneaker waves hit these beaches without warning: never turn your back on the sea.' },
  { id: 'olympic', timeZone: 'America/Los_Angeles', name: 'Hoh Rainforest', area: 'Olympic Peninsula, Washington', region: 'us-west', lat: 47.86, lon: -123.93, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [140, 320], costIndex: 1.05, note: 'Moss-hung trees in green light' },
  { id: 'joshua-tree', timeZone: 'America/Los_Angeles', name: 'Joshua Tree', area: 'California', region: 'us-west', lat: 34.13, lon: -116.31, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [180, 420], costIndex: 1.1, note: 'Boulders, open sky and a full moon', kidNote: 'Summer days pass 100°F: plan a morning or evening ceremony and carry water.' },
  { id: 'sedona', timeZone: 'America/Phoenix', name: 'Sedona', area: 'Arizona', region: 'us-west', lat: 34.87, lon: -111.76, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [250, 600], costIndex: 1.2, note: 'Red rock at golden hour' },
  { id: 'grace-cathedral', timeZone: 'America/Los_Angeles', name: 'Grace Cathedral', area: 'San Francisco, California', region: 'us-west', lat: 37.79, lon: -122.41, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [250, 550], costIndex: 1.35, note: 'Gothic arches on Nob Hill, then the city lights' },
  { id: 'mission-inn', timeZone: 'America/Los_Angeles', name: 'The Mission Inn', area: 'Riverside, California', region: 'us-west', lat: 33.98, lon: -117.37, worlds: ['candlelit-cathedral', 'classic-ivory'], landscapes: ['chapel', 'ballroom'], lodgingPerNight: [250, 550], costIndex: 1.1, note: 'A gold-leaf altar and Tiffany windows inside a historic hotel' },
  { id: 'la-rooftop', timeZone: 'America/Los_Angeles', name: 'A Los Angeles rooftop', area: 'California', region: 'us-west', lat: 34.05, lon: -118.25, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [250, 550], costIndex: 1.3, note: 'Palm silhouettes and a city that glows to the hills' },
  { id: 'hotel-del', timeZone: 'America/Los_Angeles', name: 'Hotel del Coronado', area: 'San Diego, California', region: 'us-west', lat: 32.68, lon: -117.18, worlds: ['classic-ivory', 'golden-coast'], landscapes: ['ballroom', 'beach'], lodgingPerNight: [350, 850], costIndex: 1.25, note: 'A Victorian seaside hotel on a wide beach' },
  { id: 'carmel', timeZone: 'America/Los_Angeles', name: 'Carmel-by-the-Sea', area: 'California', region: 'us-west', lat: 36.55, lon: -121.92, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [300, 700], costIndex: 1.35, note: 'White sand and cypress trees' },
  { id: 'portland-roses', timeZone: 'America/Los_Angeles', name: 'Rose gardens', area: 'Portland, Oregon', region: 'us-west', lat: 45.52, lon: -122.68, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [170, 380], costIndex: 1.05, note: 'Thousands of roses in June' },
  { id: 'descanso', timeZone: 'America/Los_Angeles', name: 'Descanso Gardens', area: 'La Cañada Flintridge, California', region: 'us-west', lat: 34.2, lon: -118.21, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [200, 450], costIndex: 1.25, note: 'Camellias and roses under old oaks' },

  // Canada
  { id: 'peggys-cove', timeZone: 'America/Halifax', name: "Peggy's Cove", area: 'Nova Scotia', region: 'canada', lat: 44.49, lon: -63.92, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [160, 380], costIndex: 0.9, note: 'Granite shore under a lighthouse', kidNote: 'Stay off the black rocks near the water: waves reach farther than they look.' },
  { id: 'tofino', timeZone: 'America/Vancouver', name: 'Tofino', area: 'Vancouver Island, British Columbia', region: 'canada', lat: 49.15, lon: -125.91, worlds: ['storm-lighthouse', 'forest-witch', 'golden-coast'], landscapes: ['beach', 'woods', 'cliffs-water'], lodgingPerNight: [250, 600], costIndex: 1.05, note: 'Winter storms, old cedar rainforest and long surf beaches', kidNote: 'Rogue waves and drifting logs on the beach can roll without warning: stay off the logs.' },
  { id: 'pei', timeZone: 'America/Halifax', name: 'Prince Edward Island National Park', area: 'North shore, Prince Edward Island', region: 'canada', lat: 46.42, lon: -63.15, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [180, 400], costIndex: 0.9, note: 'Red sandstone cliffs, dunes and warm-water beaches' },
  { id: 'old-quebec', timeZone: 'America/Toronto', name: 'Old Québec', area: 'Québec City', region: 'canada', lat: 46.81, lon: -71.21, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [180, 420], costIndex: 0.9, note: 'A walled old town with stone chapels' },
  { id: 'old-montreal', timeZone: 'America/Toronto', name: 'Old Montréal', area: 'Québec', region: 'canada', lat: 45.5, lon: -73.55, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [180, 400], costIndex: 0.9, note: 'Stone basilicas and lamplit cobbled streets' },
  { id: 'toronto', timeZone: 'America/Toronto', name: 'A Toronto rooftop', area: 'Ontario', region: 'canada', lat: 43.65, lon: -79.38, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [200, 450], costIndex: 1, note: 'Lake and skyline after sunset' },
  { id: 'banff', timeZone: 'America/Edmonton', name: 'A castle hotel in the Rockies', area: 'Banff, Alberta', region: 'canada', lat: 51.17, lon: -115.56, worlds: ['classic-ivory', 'forest-witch'], landscapes: ['ballroom', 'woods'], lodgingPerNight: [250, 700], costIndex: 1.1, note: 'Ballroom windows onto mountains', kidNote: 'Elk and bears come into town: give them plenty of room.' },
  { id: 'hatley-castle', timeZone: 'America/Vancouver', name: 'Hatley Castle', area: 'Victoria, British Columbia', region: 'canada', lat: 48.43, lon: -123.47, worlds: ['classic-ivory', 'garden-romance'], landscapes: ['ballroom', 'garden'], lodgingPerNight: [180, 400], costIndex: 1, note: 'An Edwardian castle with Italian and Japanese gardens' },
  { id: 'royal-botanical', timeZone: 'America/Toronto', name: 'Royal Botanical Gardens', area: 'Burlington, Ontario', region: 'canada', lat: 43.29, lon: -79.88, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [160, 350], costIndex: 0.95, note: 'Rose and lilac gardens over Hamilton Harbour' },
  { id: 'osoyoos', timeZone: 'America/Vancouver', name: 'Osoyoos', area: 'Okanagan, British Columbia', region: 'canada', lat: 49.03, lon: -119.47, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [180, 420], costIndex: 0.9, note: 'Sagebrush hills and vineyards in Canada’s warmest valley', kidNote: 'Rattlesnakes live in the sagebrush: stay on the paths.' },

  // UK and Ireland
  { id: 'neist-point', timeZone: 'Europe/London', name: 'Neist Point', area: 'Isle of Skye, Scotland', region: 'uk-ireland', lat: 57.42, lon: -6.79, worlds: ['storm-lighthouse', 'forest-witch'], landscapes: ['cliffs-water'], lodgingPerNight: [250, 500], costIndex: 1.05, note: 'Sheer cliffs above the open Atlantic', kidNote: 'Steep path down to the lighthouse: keep the vows on the upper cliff.' },
  { id: 'cornwall', timeZone: 'Europe/London', name: 'Cornwall coves', area: 'England', region: 'uk-ireland', lat: 50.07, lon: -5.71, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [200, 450], costIndex: 1.05, note: 'Turquoise coves under granite cliffs', kidNote: 'Tides come in fast and cut off coves: check the tide times before going down.' },
  { id: 'harris', timeZone: 'Europe/London', name: 'Luskentyre', area: 'Isle of Harris, Scotland', region: 'uk-ireland', lat: 57.88, lon: -6.94, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [180, 400], costIndex: 1.05, note: 'White sand and turquoise water at the edge of the Atlantic' },
  { id: 'edinburgh', timeZone: 'Europe/London', name: 'Edinburgh Old Town', area: 'Scotland', region: 'uk-ireland', lat: 55.95, lon: -3.19, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [200, 450], costIndex: 1.05, note: 'Gothic stone and a castle on its rock' },
  { id: 'dryburgh', timeZone: 'Europe/London', name: 'Dryburgh Abbey', area: 'Scottish Borders', region: 'uk-ireland', lat: 55.58, lon: -2.65, worlds: ['candlelit-cathedral', 'forest-witch'], landscapes: ['chapel', 'woods'], lodgingPerNight: [150, 320], costIndex: 0.95, note: 'Medieval abbey ruins in woods on the River Tweed' },
  { id: 'london', timeZone: 'Europe/London', name: 'London after dark', area: 'England', region: 'uk-ireland', lat: 51.51, lon: -0.13, worlds: ['city-after-dark', 'classic-ivory'], landscapes: ['city', 'ballroom'], lodgingPerNight: [260, 560], costIndex: 1.2, note: 'A registry office, then the city' },
  { id: 'ashford-castle', timeZone: 'Europe/Dublin', name: 'Ashford Castle', area: 'Cong, County Mayo, Ireland', region: 'uk-ireland', lat: 53.54, lon: -9.28, worlds: ['classic-ivory', 'forest-witch'], landscapes: ['ballroom', 'woods'], lodgingPerNight: [250, 800], costIndex: 1.1, note: 'A lakeside castle hotel in old woodland' },
  { id: 'cotswolds', timeZone: 'Europe/London', name: 'The Cotswolds', area: 'England', region: 'uk-ireland', lat: 51.83, lon: -1.83, worlds: ['garden-romance', 'classic-ivory'], landscapes: ['garden'], lodgingPerNight: [220, 500], costIndex: 1.1, note: 'Honey stone and cottage gardens' },
  { id: 'dawyck', timeZone: 'Europe/London', name: 'Dawyck Botanic Garden', area: 'Scottish Borders', region: 'uk-ireland', lat: 55.61, lon: -3.32, worlds: ['garden-romance', 'forest-witch'], landscapes: ['garden', 'woods'], lodgingPerNight: [150, 320], costIndex: 0.95, note: 'Old trees, azaleas and a burn running through' },

  // Europe
  { id: 'stokksnes', timeZone: 'Atlantic/Reykjavik', name: 'Stokksnes', area: 'South coast, Iceland', region: 'europe', lat: 64.25, lon: -14.97, worlds: ['storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [250, 500], costIndex: 1.35, note: 'Black sand dunes under Vestrahorn', kidNote: "Skip Reynisfjara's shoreline with children: its sneaker waves are deadly." },
  { id: 'algarve', timeZone: 'Europe/Lisbon', name: 'Ponta da Piedade', area: 'Lagos, Algarve, Portugal', region: 'europe', lat: 37.08, lon: -8.67, worlds: ['storm-lighthouse', 'golden-coast'], landscapes: ['cliffs-water', 'beach'], lodgingPerNight: [150, 380], costIndex: 0.85, note: 'A lighthouse over golden sea stacks', kidNote: 'The cliff tops are unfenced and the edges collapse: keep well back.' },
  { id: 'amalfi', timeZone: 'Europe/Rome', name: 'The Amalfi Coast', area: 'Italy', region: 'europe', lat: 40.63, lon: 14.6, worlds: ['golden-coast'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [300, 800], costIndex: 1.2, note: 'Lemon terraces above the sea' },
  { id: 'fuerteventura', timeZone: 'Atlantic/Canary', name: 'Corralejo dunes', area: 'Fuerteventura, Canary Islands, Spain', region: 'europe', lat: 28.68, lon: -13.84, worlds: ['desert-moon', 'golden-coast'], landscapes: ['desert', 'beach'], lodgingPerNight: [130, 300], costIndex: 0.85, note: 'White dunes that run into the sea' },
  { id: 'lanzarote', timeZone: 'Atlantic/Canary', name: 'Lanzarote', area: 'Canary Islands, Spain', region: 'europe', lat: 29.03, lon: -13.66, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [140, 330], costIndex: 0.85, note: 'Black volcanic fields and white villages' },
  { id: 'prague', timeZone: 'Europe/Prague', name: 'Prague', area: 'Czech Republic', region: 'europe', lat: 50.09, lon: 14.42, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [140, 320], costIndex: 0.75, note: 'Baroque chapels lit for evening' },
  { id: 'bled', timeZone: 'Europe/Ljubljana', name: 'Lake Bled', area: 'Slovenia', region: 'europe', lat: 46.36, lon: 14.09, worlds: ['candlelit-cathedral', 'forest-witch'], landscapes: ['chapel', 'woods'], lodgingPerNight: [140, 330], costIndex: 0.8, note: 'An island church reached by wooden boat, ringed by forest' },
  { id: 'black-forest', timeZone: 'Europe/Berlin', name: 'The Black Forest', area: 'Germany', region: 'europe', lat: 48, lon: 8.2, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [150, 330], costIndex: 0.9, note: 'Dark fir forest and old inns' },
  { id: 'paris', timeZone: 'Europe/Paris', name: 'Paris after dark', area: 'France', region: 'europe', lat: 48.86, lon: 2.35, worlds: ['city-after-dark', 'classic-ivory'], landscapes: ['city', 'ballroom'], lodgingPerNight: [250, 550], costIndex: 1.15, note: 'A gilded salon, then the bridges lit up' },
  { id: 'vienna', timeZone: 'Europe/Vienna', name: 'A Vienna palace ballroom', area: 'Austria', region: 'europe', lat: 48.21, lon: 16.37, worlds: ['classic-ivory'], landscapes: ['ballroom'], lodgingPerNight: [180, 420], costIndex: 0.95, note: 'A waltz under chandeliers' },
  { id: 'lake-como', timeZone: 'Europe/Rome', name: 'Lake Como', area: 'Lombardy, Italy', region: 'europe', lat: 45.96, lon: 9.2, worlds: ['garden-romance', 'classic-ivory'], landscapes: ['garden', 'ballroom'], lodgingPerNight: [250, 650], costIndex: 1.15, note: 'Terraced villa gardens over the lake' },
  { id: 'giverny', timeZone: 'Europe/Paris', name: 'Giverny', area: 'Normandy, France', region: 'europe', lat: 49.08, lon: 1.53, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [160, 380], costIndex: 1, note: 'Water lilies and climbing roses' },

  // Mexico and the Caribbean
  { id: 'negril', timeZone: 'America/Jamaica', name: 'Negril', area: 'Jamaica', region: 'mexico-caribbean', lat: 18.26, lon: -78.36, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [180, 450], costIndex: 0.85, note: 'Seven miles of beach, then West End cliffs and a lighthouse', kidNote: 'People jump from the West End cliffs: keep children back from the edges.' },
  { id: 'tulum', timeZone: 'America/Cancun', name: 'Tulum', area: 'Quintana Roo, Mexico', region: 'mexico-caribbean', lat: 20.21, lon: -87.47, worlds: ['golden-coast', 'forest-witch'], landscapes: ['beach', 'woods'], lodgingPerNight: [200, 500], costIndex: 0.9, note: 'Jungle, cenotes and a Caribbean beach', kidNote: 'Cenotes are deep fresh water with rock edges: life jackets for children.' },
  { id: 'todos-santos', timeZone: 'America/Mazatlan', name: 'Todos Santos', area: 'Baja California Sur, Mexico', region: 'mexico-caribbean', lat: 23.45, lon: -110.23, worlds: ['desert-moon', 'golden-coast'], landscapes: ['desert', 'beach'], lodgingPerNight: [150, 380], costIndex: 0.8, note: 'Cactus desert that runs down to Pacific surf', kidNote: 'The Pacific beaches here have strong shore breaks and currents: not for swimming.' },
  { id: 'valle-de-guadalupe', timeZone: 'America/Tijuana', name: 'Valle de Guadalupe', area: 'Baja California, Mexico', region: 'mexico-caribbean', lat: 32.08, lon: -116.6, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [180, 400], costIndex: 0.8, note: 'Boulder hills and vineyards in dry golden light' },
  { id: 'san-miguel', timeZone: 'America/Mexico_City', name: 'San Miguel de Allende', area: 'Guanajuato, Mexico', region: 'mexico-caribbean', lat: 20.91, lon: -100.74, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [150, 400], costIndex: 0.75, note: 'A pink stone parish church and rooftop terraces' },
  { id: 'oaxaca', timeZone: 'America/Mexico_City', name: 'Oaxaca', area: 'Mexico', region: 'mexico-caribbean', lat: 17.06, lon: -96.72, worlds: ['candlelit-cathedral', 'garden-romance'], landscapes: ['chapel', 'garden'], lodgingPerNight: [100, 260], costIndex: 0.6, note: 'Baroque churches, a cactus garden and a street parade after' },
  { id: 'merida', timeZone: 'America/Merida', name: 'A Yucatán hacienda', area: 'Near Mérida, Mexico', region: 'mexico-caribbean', lat: 20.97, lon: -89.62, worlds: ['classic-ivory', 'garden-romance'], landscapes: ['ballroom', 'garden'], lodgingPerNight: [120, 350], costIndex: 0.65, note: 'Old henequen haciendas with courtyards and gardens' },
  { id: 'mexico-city', timeZone: 'America/Mexico_City', name: 'Mexico City after dark', area: 'Mexico', region: 'mexico-caribbean', lat: 19.43, lon: -99.13, worlds: ['city-after-dark', 'classic-ivory'], landscapes: ['city', 'ballroom'], lodgingPerNight: [130, 320], costIndex: 0.7, note: 'Rooftops over the old centre and grand old rooms' },
  { id: 'valle-de-bravo', timeZone: 'America/Mexico_City', name: 'Valle de Bravo', area: 'State of Mexico', region: 'mexico-caribbean', lat: 19.19, lon: -100.13, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [130, 320], costIndex: 0.7, note: 'Pine forest above a mountain lake' },

  // Asia
  { id: 'uluwatu', timeZone: 'Asia/Makassar', name: 'Uluwatu', area: 'Bali, Indonesia', region: 'asia', lat: -8.83, lon: 115.09, worlds: ['golden-coast'], landscapes: ['cliffs-water', 'beach'], lodgingPerNight: [120, 400], costIndex: 0.55, note: 'Limestone cliffs over Indian Ocean surf', kidNote: 'The cliff-top ceremony spots drop straight to the reef: hold hands near the edge.' },
  { id: 'krabi', timeZone: 'Asia/Bangkok', name: 'Railay', area: 'Krabi, Thailand', region: 'asia', lat: 8.01, lon: 98.84, worlds: ['golden-coast'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [90, 280], costIndex: 0.55, note: 'Limestone towers over a white-sand bay' },
  { id: 'karuizawa', timeZone: 'Asia/Tokyo', name: 'Karuizawa', area: 'Nagano, Japan', region: 'asia', lat: 36.35, lon: 138.59, worlds: ['candlelit-cathedral', 'forest-witch'], landscapes: ['chapel', 'woods'], lodgingPerNight: [180, 420], costIndex: 0.9, note: 'A stone-and-glass chapel in a larch forest' },
  { id: 'ubud', timeZone: 'Asia/Makassar', name: 'Ubud', area: 'Bali, Indonesia', region: 'asia', lat: -8.51, lon: 115.26, worlds: ['forest-witch', 'garden-romance'], landscapes: ['woods', 'garden'], lodgingPerNight: [80, 250], costIndex: 0.5, note: 'Jungle ravines, rice terraces and temple gardens' },
  { id: 'kyoto', timeZone: 'Asia/Tokyo', name: 'Kyoto', area: 'Japan', region: 'asia', lat: 35.01, lon: 135.77, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [200, 450], costIndex: 0.95, note: 'Moss gardens, maples and old wooden halls' },
  { id: 'singapore', timeZone: 'Asia/Singapore', name: 'Gardens by the Bay', area: 'Singapore', region: 'asia', lat: 1.28, lon: 103.86, worlds: ['garden-romance', 'city-after-dark'], landscapes: ['garden', 'city'], lodgingPerNight: [250, 550], costIndex: 1.15, note: 'A glass flower dome under the skyline' },
  { id: 'tokyo', timeZone: 'Asia/Tokyo', name: 'Tokyo after dark', area: 'Japan', region: 'asia', lat: 35.68, lon: 139.76, worlds: ['city-after-dark', 'classic-ivory'], landscapes: ['city', 'ballroom'], lodgingPerNight: [200, 450], costIndex: 0.95, note: 'A hotel ballroom high above the lights' },
  { id: 'udaipur', timeZone: 'Asia/Kolkata', name: 'Udaipur', area: 'Rajasthan, India', region: 'asia', lat: 24.58, lon: 73.68, worlds: ['classic-ivory'], landscapes: ['ballroom', 'garden'], lodgingPerNight: [150, 450], costIndex: 0.6, note: 'Lake palaces and marble courtyards' },
  { id: 'jaisalmer', timeZone: 'Asia/Kolkata', name: 'Jaisalmer', area: 'Rajasthan, India', region: 'asia', lat: 26.91, lon: 70.91, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [100, 300], costIndex: 0.5, note: 'A golden sandstone fort and the Thar dunes' },
  { id: 'dubai-desert', timeZone: 'Asia/Dubai', name: 'The desert outside Dubai', area: 'United Arab Emirates', region: 'asia', lat: 24.82, lon: 55.24, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [250, 600], costIndex: 1.15, note: 'Red dunes and a lantern-lit camp', kidNote: 'Midday heat in summer is dangerous: hold the ceremony at sunset.' },

  // Australia and New Zealand
  { id: 'byron-bay', timeZone: 'Australia/Sydney', name: 'Byron Bay', area: 'New South Wales, Australia', region: 'australia-nz', lat: -28.64, lon: 153.61, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [250, 600], costIndex: 1.1, note: 'Surf, a lighthouse on the headland and warm light' },
  { id: 'piha', timeZone: 'Pacific/Auckland', name: 'Piha', area: 'West coast, Auckland, New Zealand', region: 'australia-nz', lat: -36.95, lon: 174.47, worlds: ['storm-lighthouse', 'golden-coast'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [180, 400], costIndex: 1, note: 'Black sand, Lion Rock and wild Tasman surf', kidNote: 'Piha has some of the strongest rips in New Zealand: stay out of the water unless the lifeguards are on.' },
  { id: 'tekapo', timeZone: 'Pacific/Auckland', name: 'Church of the Good Shepherd', area: 'Lake Tekapo, New Zealand', region: 'australia-nz', lat: -44, lon: 170.48, worlds: ['candlelit-cathedral'], landscapes: ['chapel'], lodgingPerNight: [180, 420], costIndex: 1, note: 'A tiny stone church on a glacier-blue lake under dark skies' },
  { id: 'port-arthur', timeZone: 'Australia/Hobart', name: 'Port Arthur', area: 'Tasmania, Australia', region: 'australia-nz', lat: -43.15, lon: 147.85, worlds: ['candlelit-cathedral', 'garden-romance'], landscapes: ['chapel', 'garden'], lodgingPerNight: [150, 330], costIndex: 0.95, note: 'A roofless convict-built stone church and old gardens' },
  { id: 'queenstown', timeZone: 'Pacific/Auckland', name: 'Queenstown and Glenorchy', area: 'Otago, New Zealand', region: 'australia-nz', lat: -45.03, lon: 168.66, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [220, 520], costIndex: 1.05, note: 'Beech forest and mountains at the head of the lake' },
  { id: 'blue-mountains', timeZone: 'Australia/Sydney', name: 'The Hydro Majestic', area: 'Blue Mountains, New South Wales, Australia', region: 'australia-nz', lat: -33.67, lon: 150.28, worlds: ['classic-ivory', 'forest-witch'], landscapes: ['ballroom', 'woods'], lodgingPerNight: [180, 420], costIndex: 1, note: 'A domed 1900s ballroom on the edge of a forested valley', kidNote: 'The lookouts drop hundreds of metres: stay behind the railings.' },
  { id: 'red-centre', timeZone: 'Australia/Darwin', name: 'The Red Centre', area: 'Northern Territory, Australia', region: 'australia-nz', lat: -25.34, lon: 131.04, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [250, 600], costIndex: 1.2, note: 'Red earth under a southern sky', kidNote: 'Summer heat here is extreme: plan for the cooler months and carry water.' },
  { id: 'flinders', timeZone: 'Australia/Adelaide', name: 'Ikara–Flinders Ranges', area: 'South Australia', region: 'australia-nz', lat: -31.53, lon: 138.6, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [180, 400], costIndex: 1, note: 'Ancient red ranges and a ring of mountains' },
  { id: 'melbourne', timeZone: 'Australia/Melbourne', name: 'Melbourne laneways', area: 'Victoria, Australia', region: 'australia-nz', lat: -37.81, lon: 144.96, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [180, 400], costIndex: 1, note: 'Bluestone lanes and late bars' },
  { id: 'sydney', timeZone: 'Australia/Sydney', name: 'Sydney Harbour after dark', area: 'New South Wales, Australia', region: 'australia-nz', lat: -33.86, lon: 151.21, worlds: ['city-after-dark', 'classic-ivory'], landscapes: ['city', 'ballroom'], lodgingPerNight: [220, 500], costIndex: 1.1, note: 'Harbour lights and a ballroom over the water' },
  { id: 'sydney-botanic', timeZone: 'Australia/Sydney', name: 'Royal Botanic Garden Sydney', area: 'New South Wales, Australia', region: 'australia-nz', lat: -33.86, lon: 151.22, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [220, 500], costIndex: 1.1, note: 'A rose garden with the Opera House beyond' },
]

export function getPlace(id: string): Place | undefined {
  return PLACES.find((p) => p.id === id)
}

const COUNTRY: Record<RegionId, string> = {
  'us-midwest': 'US',
  'us-northeast': 'US',
  'us-south': 'US',
  'us-west': 'US',
  canada: 'CA',
  'mexico-caribbean': 'MX',
  'uk-ireland': 'UK',
  europe: 'EU',
  asia: 'ASIA',
  'australia-nz': 'AU',
}

/**
 * Where we assume a couple in each region flies from: its biggest air hub, roughly.
 * Only used to pick a fare band (see estimate.ts), never shown.
 */
export const REGION_HUB: Record<RegionId, { lat: number; lon: number }> = {
  'us-midwest': { lat: 41.88, lon: -87.63 }, // Chicago
  'us-northeast': { lat: 40.71, lon: -74.01 }, // New York
  'us-south': { lat: 33.75, lon: -84.39 }, // Atlanta
  'us-west': { lat: 34.05, lon: -118.24 }, // Los Angeles
  canada: { lat: 43.65, lon: -79.38 }, // Toronto
  'mexico-caribbean': { lat: 19.43, lon: -99.13 }, // Mexico City
  'uk-ireland': { lat: 51.51, lon: -0.13 }, // London
  europe: { lat: 50.11, lon: 8.68 }, // Frankfurt
  asia: { lat: 1.35, lon: 103.82 }, // Singapore
  'australia-nz': { lat: -33.87, lon: 151.21 }, // Sydney
}

/** Great-circle distance in kilometres. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLon = (b.lon - a.lon) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** How far a couple living in `home` flies to reach a place, from their region's hub. */
export function flightKm(home: RegionId, place: Place): number {
  return distanceKm(REGION_HUB[home], place)
}

export type Travel = 'drive' | 'domestic-flight' | 'international'

/** How a couple living in `home` would most likely get to a place. */
export function travelTo(home: RegionId | undefined, place: Place): Travel {
  if (!home || home === place.region) return 'drive'
  return COUNTRY[home] === COUNTRY[place.region] ? 'domestic-flight' : 'international'
}

export const TRAVEL_LABEL: Record<Travel, string> = {
  drive: 'A drive from home',
  'domestic-flight': 'A short flight',
  international: 'Passports needed',
}
