# Cost assumptions

The numbers behind `estimate()` in `src/domain/estimate.ts` (the `COSTS` table and `FARE_BANDS`)
and the `lodgingPerNight` / `costIndex` of each place in `src/domain/places.ts`.

**Checked:** 9 December 2026, against figures published in 2025 and 2026. All prices are US
dollars. Re-check once a year; The Knot and Zola publish new studies each winter.

**How to read a range.** Each range covers the sources listed for it. Where sources disagree,
the range is wide enough to hold them, and the disagreement is noted. National surveys report
*averages* across all weddings (117 guests on average), so for elopements we lean on vendor
price lists, which are less rigorous: treat those lines as the softest.

**Method note.** Pages were read through search-engine summaries; the publishers' own pages
(theknot.com, zola.com) could not be opened directly from our research environment. Figures
quoted from secondary coverage of a study are marked "via".

## Per-line assumptions

| Line | Range | Scaled by place `costIndex`? |
| --- | --- | --- |
| Photographer, full day | $2,800 to $6,000 | yes |
| Photographer, about 4 hours (trim) | $1,200 to $3,200 | yes |
| Officiant | $150 to $600 (zero with the "photographer marries you" trim) | yes |
| Flowers, elopement (bouquet and buttonhole) | $150 to $500 | yes |
| Flowers, up to 50 guests | $800 to $2,500 | yes |
| Flowers, over 50 guests | $2,000 to $4,500 | yes |
| Both of the couple's outfits, with alterations | $1,000 to $4,000 | no |
| Each other person in the wedding party | $100 to $300 bought; $60 to $200 rented or pre-loved | no |
| Elopement permit and marriage licence | $100 to $500 | no (government fees) |
| Venue, up to 50 guests | $600 to $3,500 | yes |
| Venue, over 50 guests | $5,000 to $16,000 | yes |
| Reception dinner per guest, with drinks, tax and service | $85 to $175 | yes |
| Meals while away, per person per day | $35 to $70 | yes |
| Driving, per person | $50 to $125 | no |
| Flights, per person round trip | by distance, see below | no |

### Photographer

- The Knot 2026 Real Weddings Study (2025 weddings): average photographer spend about $3,000, 88% of couples hired one (via MoneyLion). The 2025 study put it at $2,900 (via Experian).
  <https://www.theknot.com/content/average-wedding-cost>, <https://moneylion.com/trending/money/wedding-costs-from-knot-study-will-make-you-just-elope>, <https://www.experian.com/blogs/ask-experian/how-much-does-the-average-wedding-cost/>
- Zola: average $4,400, most couples $3,500 to $5,300. <https://www.zola.com/expert-advice/how-much-does-a-wedding-photographer-cost>
- Thumbtack: $122 to $450 an hour, most pay about $150. <https://www.thumbtack.com/p/wedding-photographer-prices>
- Elopement photographers' published packages: full day $4,500 to $8,000 at the top end; 3 hours $1,595 to 9 hours $3,295 for one vendor; entry packages from about $900. <https://candidstudios.net/blog/top-elopement-photography-packages-to-choose>, <https://simplyeloped.com/blog/how-much-does-elopement-photography-cost/>

*Disagreement:* The Knot's average is lower than Zola's. The full-day range starts just under
The Knot's average and ends above Zola's typical high; destination specialists charging $8,000+
sit above the range.

### Officiant

- Zola officiant guide (updated October 2025): average $200 to $450; civil $50 to $500; professional $300 to $800+; a friend ordained online under $50. <https://www.zola.com/expert-advice/wedding-officiant-cost>
- The Knot data: $240 (via Experian) or $260 (via Self). <https://www.experian.com/blogs/ask-experian/how-much-does-the-average-wedding-cost/>, <https://www.self.inc/info/average-wedding-costs/>

### Flowers

- Elopement packages from florists: $89 to $795, most around $150 to $450 for a bouquet and buttonhole; bouquets $100 to $350, buttonholes $15 to $25. <https://www.zola.com/expert-advice/how-much-should-a-bridal-bouquet-cost>, <https://www.zola.com/expert-advice/how-to-set-your-floral-budget>, <https://www.thumbtack.com/p/florists-prices>
- The Knot 2026 Real Weddings Study: average flower spend about $2,800 (via MoneyLion); the 2025 study $2,700 (via Experian). <https://theknot.com/content/average-cost-wedding-flowers>
- Small weddings (up to 50 guests): no national survey splits this out. The range sits between the elopement packages and The Knot's all-weddings average, matching florists' micro-wedding packages and calculators ($500 to $1,500 for "intimate" florals, more with tables).

### Outfits and alterations

- Wedding dress: The Knot 2025 study average about $2,000 (2026 study about $2,100 via MoneyLion); Zola $1,500 to $2,500 typical; David's Bridal average gown about $500. <https://www.theknot.com/content/average-cost-of-wedding-dress>, <https://zola.com/expert-advice/average-wedding-dress-cost>
- Zola 2026 Wedding Spend Survey: average attire spend $2,250 for a wedding-day look; 21% spent $4,000 or more.
- Dress alterations: The Knot $700 to $1,000 average (March 2025); Zola $150 to $800 (November 2024). <https://www.theknot.com/content/wedding-dress-alterations-cost>, <https://www.zola.com/expert-advice/how-much-do-wedding-dress-alterations-cost>
- Suits: tuxedo rental average $205, $150 to $300 (The Knot 2025, via Paperlust); off the rack $300 to $600 plus $50 to $150 tailoring; made to measure $800 to $2,500. <https://paperlust.co/blog/?p=19890>, <https://www.weddingwire.com/cost/wedding-tuxedo>, <https://www.theknot.com/content/suit-alterations-tailoring>

*Disagreement:* alteration averages differ by a factor of about two between The Knot and Zola.
The couple line ($1,000 to $4,000) covers two outfits of any kind, from a modest dress or suit
with light alterations to an average-price dress with heavy alterations and a made-to-measure
suit. A couple choosing two designer gowns will exceed it.

### Venue and permits

- Elopement permits: national park wedding permits are mostly $100 to $300 (Cabrillo $100; Cape Hatteras $100 small, $200 larger; Bryce $100; Sequoia and Kings Canyon $150; Arches $185; Rocky Mountain $300). <https://www.nps.gov/cabr/planyourvisit/wedding-guidelines-and-fees.htm>, <https://www.nps.gov/caha/planyourvisit/wedding-permits.htm>, <https://www.nps.gov/brca/planyourvisit/married.htm>, <https://www.nps.gov/seki/planyourvisit/upload/2025_wedding-permit-conditions.pdf>, <https://www.nps.gov/arch/planyourvisit/weddings.htm>, <https://www.nps.gov/romo/planyourvisit/weddings.htm>
- Marriage licence: Minnesota $125, or $40 with premarital education (Minn. Stat. 517.08, 2025). <https://www.revisor.mn.gov/statutes/?id=517.08>
- Split Rock itself: no published wedding fee was found from the Minnesota Historical Society or the DNR; call the site (splitrock@mnhs.org). <https://www.mnhs.org/splitrock>
- Small venues: Peerspace couples booked micro-wedding venues for $600 to $2,700; Tagvenue lists $175 to $400 an hour (NYC, Dallas, Miami, 2026). <https://www.peerspace.com/resources/?p=106442>, <https://www.tagvenue.com/us/hire/micro-wedding-venues/new-york-city>
- Large venues: The Knot average $12,200 (2024 weddings) and $12,900 (2025 weddings). <https://www.theknot.com/content/average-cost-reception-venue>, <https://www.foxbusiness.com/lifestyle/wedding-season-here-how-much-one-cost-2025>
- Examples from the catalogue: Heinz Memorial Chapel ceremony fee $2,000 (2025 calendar); Mission Inn chapel ceremony $4,000 to $6,000 (venue guide); Royal Botanic Garden Sydney rose garden from A$1,740. <https://heinzchapel.pitt.edu/weddings/wedding-calendar-2025>, <https://www.herecomestheguide.com/wedding-venues/southern-california/mission-inn>, <https://www.botanicgardens.org.au/venues-and-lawns/all-venues-and-lawns/rose-garden-and-pavilion>

*Known gap:* a few famous chapels charge more than the elopement permit line for a ceremony
alone (Heinz Chapel, Mission Inn). The estimate is a range for a place's area, not a quote for
one venue; the plan lets the couple enter the real price.

### Reception dinner

- The Knot: catering average $80 a person, typical $62 to $123. <https://www.theknot.com/content/average-cost-wedding-catering>
- Zola 2025: plated $65 to $85, buffet $40 to $65, family style $50 to $70. <https://www.zola.com/expert-advice/cost-of-wedding-caterers>
- WeddingWire: about $40 a plated meal. <https://www.weddingwire.com/cost/wedding-catering>

These are food only. Our $85 to $175 adds drinks and 20 to 25% for tax and service, since a
small wedding usually means a restaurant's private room. WeddingWire's figure sits below the
range; we think it understates a served dinner.

### Meals while away and driving

- GSA FY2026 meals and incidentals: $68 a day standard, $68 to $92 tiers. Children eat less, so the per-person range starts below it. <https://www.gsa.gov/about-us/newsroom/news-releases/gsa-releases-fy-2026-conus-per-diem-rates-for-federal-travelers-08152025>
- IRS standard mileage: 70 cents (2025), 72.5 cents (2026). A 300 to 900 mile round trip shared by a car of 2 to 5 gives $50 to $125 a person. <https://www.irs.gov/newsroom/irs-increases-the-standard-mileage-rate-for-business-use-in-2025-key-rate-increases-3-cents-to-70-cents-per-mile>

### Flights (per person, round trip, economy)

Fares are picked by the great-circle distance from the home region's main hub (`REGION_HUB`:
Chicago, New York, Atlanta, Los Angeles, Toronto, Mexico City, London, Frankfurt, Singapore,
Sydney) to the place.

| Distance | Fare | Typical trip | Sources |
| --- | --- | --- | --- |
| Up to 1,500 km | $150 to $450 | Within Europe, short US hops | BTS (below), budget-airline fares |
| 1,500 to 5,000 km | $300 to $650 | US domestic, US to Mexico | BTS 2025 annual average domestic fare $387 (quarters $370 to $405); Kayak US to Cancún $319, Trip.com $296, Cheapflights NY to Cancún $568, Booking.com Dallas to Cancún $830 |
| 5,000 to 9,500 km | $700 to $1,400 | US to Europe, US West to Japan | Hopper summer 2025 US to Europe $817; Frommers NY to Paris $897 to $953 (Oct 2026) |
| Over 9,500 km | $1,000 to $2,000 | US to Australia, Midwest to Japan or Bali | Kayak US to Sydney $1,016 (LA $1,087, Honolulu $1,418); Cheapflights US to Tokyo $1,644 |

<https://www.bts.gov/newsroom/2025-annual-average-domestic-air-fare-decreases-2024>,
<https://www.bts.gov/newsroom/first-quarter-2026-average-air-fare-increases-47-fourth-quarter-2025>,
<https://www.kayak.com/flight-routes/United-States-US0/Cancun-CUN>,
<https://www.cheapflights.com/flights-to-cancun/usa>,
<https://media.hopper.com/research/summer-2025-international-travel-guide>,
<https://www.frommers.com/tips/airfare/airfare-is-rising-fast-for-perspective-heres-what-your-grandparents-paid-to-fly/>,
<https://www.kayak.com/flight-routes/United-States-US0/Sydney-Kingsford-Smith-SYD>,
<https://www.cheapflights.com/flights-to-tokyo/usa/>

*Disagreement:* Cancún fares range from about $300 (Kayak) to $830 (Dallas, Booking.com); the band
takes the middle and the Dallas figure sits above it. Fare trackers report search averages,
not tickets bought; BTS reports tickets bought but only for US domestic trips.

## Places: lodging and cost index

`lodgingPerNight` is a family-size stay (a suite, two rooms or a rental) for one night, from a
quiet-season low to a peak-season high. `costIndex` is the local price of services relative to a
typical US price, in US dollars at 2025-26 exchange rates (about US$0.72 per Canadian dollar and
US$0.65 per Australian dollar), so Canada, Australia and New Zealand sit at or a little under 1
and Mexico, Bali, Thailand and India well under 1.

Changes from the first guesses, where figures were found:

| Place | Before | Now | Why |
| --- | --- | --- | --- |
| Mackinac (Grand Hotel) | $300 to $650 | $300 to $900 | Grand Hotel 2025 rates $407 to $679 a couple a night before a 19.5% resort fee and 9% taxes. <https://www.grandhotel.com/packages/2025-celebrate-michigan> |
| Amalfi Coast | $250 to $600 | $300 to $800 | Positano listings run from about $250 to $1,400; most mid-range rooms are above $300. <https://www.booking.com/city/it/positano.html> |
| Carmel-by-the-Sea | $300 to $650 | $300 to $700 | Average hotel $360 (high season about $670) or $546, depending on the source; rentals median about $518. <https://www.budgetyourtrip.com/hotels/united-states-of-america/carmel-by-the-sea-5334320>, <https://www.hotelscombined.com/Place/Carmel_By_the_Sea.htm>, <https://airroi.com/report/world/united-states/california/carmel-by-the-sea> |
| Banff | $300 to $700, index 1.2 | $250 to $700, index 1.1 | 2025 average room rate about C$453 (about US$325); prices in Canadian dollars. <https://www.budgetyourtrip.com/hotels/canada/banff-5892532> |
| New York rooftop | $300 to $650 | $350 to $750 | Rooms for a family in Manhattan rarely fall below $350. |
| Hoh Rainforest | $180 to $400 | $140 to $320 | Lodging is in Forks and nearby towns, which are cheaper. |
| Canadian places | index 0.95 to 1.05 | index 0.9 to 1.0 | Exchange rate. |
| Melbourne, Byron Bay | index 1.15 | index 1.0 and 1.1 | Exchange rate. |
| London | index 1.3 | index 1.2 | Exchange rate and UK vendor prices. |

Smaller moves (Charleston, Sedona, Portland Head, Point Cabrillo and a few others, by $20 to $100 a night or 0.05 on the index) are in the git history of `places.ts`. The new places' ranges follow the same rule and were set from the same kind of listings; they
are planning ranges, not quotes, and the cheapest season is not always the one a couple wants.

## What is not modelled

- Rings and music (the plan adds them), hair and make-up, stationery, a planner, gratuities
  beyond the dinner line, travel insurance, rental cars, and visa or legal-paperwork fees
  abroad.
- Within one region we assume a drive (same as before), even where that is a flight in practice
  (Tokyo to Bali, Sydney to Queenstown). A couple can push back on the estimate on the board.
