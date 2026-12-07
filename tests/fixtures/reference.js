// Code written with help from Claude (Anthropic)
// The reference offer rebuilt as a Quote. Prices are overrides so the fixture does not depend on a price list.

const item = (id, name, price, extra = {}) => ({
  id, serviceId: null, name, subtitle: '', description: '', bullets: [], qty: 1,
  unitPriceOverride: price, priceFrom: false, subNote: '', sourceQuote: null, ...extra,
});

export const REFERENCE = {
  id: 'reference', kind: 'quote', createdAt: '2026-10-20T12:00:00Z', sentAt: null, status: 'draft',
  client: { name: 'Alex Morgan', company: 'Harbour Light Co', email: '' },
  clientTypeId: 'sole', rush: false, deadline: null,
  coverAssetId: null, sourceMessage: '', missing: [], message: '',
  needs: [
    { label: 'Catalogue', text: 'A professional premium catalogue that catches the eye, reads clearly and suits the dark colours of the website. All current information stays in.' },
    { label: 'Files', text: 'A PDF for sending by email and a PDF for printing.' },
    { label: 'Flyer', text: 'A double sided A5 flyer for meetings with companies and for showrooms. A good first impression, a phone number and a request for the catalogue.' },
    { label: 'Marketing', text: 'Showing the new product on the UK market to every client group: companies, architects, showrooms and private clients.' },
  ],
  coverList: ['Product catalogue', 'A5 flyer', 'Brand marketing'],
  sections: [
    {
      id: 's1', type: 'options', eyebrow: 'Catalogue and flyer', title: 'Two versions of the catalogue',
      intro: 'Both versions have a new, consistent design in the dark colours of the brand. They differ only in the photos.',
      note: '', recommendedId: 'k2',
      items: [
        item('k1', 'Catalogue', 280, { subtitle: 'with your own photos', bullets: [
          'A new layout for every page, less repetitive and more premium',
          'All current information on as few pages as possible',
          'Clear specification tables in one pattern',
          'Light editing of texts, names and numbering',
          'Choosing and fitting the current photos',
        ] }),
        item('k2', 'Catalogue with new photos', 380, { subtitle: 'AI visuals made by me', bullets: [
          'Everything from the version next to it',
          'Up to 12 new, realistic photos of the panels in rooms: basement, bathroom, office, hallway, spa',
          'Natural light and textures, nothing that looks artificial',
          'You can also use the photos on your website and social media',
        ] }),
      ],
    },
    {
      id: 's2', type: 'services', eyebrow: '', title: '', intro: '', note: '',
      items: [item('u1', 'Double sided A5 flyer', 75, { category: 'print', description: 'In the style of the catalogue. Front: a strong first impression and what Harbour Light Co is. Back: the main benefits and series, the phone number and a QR code to the catalogue.' })],
    },
    {
      id: 's3', type: 'bundles', eyebrow: '', title: '', intro: '', note: '', style: 'rows',
      bundles: [
        { id: 'b1', name: 'Bundle: catalogue and flyer', itemIds: ['k1', 'u1'], priceOverride: null, caption: '' },
        { id: 'b2', name: 'Bundle: catalogue with new photos and flyer', itemIds: ['k2', 'u1'], priceOverride: null, caption: '' },
      ],
    },
    {
      id: 's4', type: 'info',
      included: 'Two rounds of revisions for the catalogue and two for the flyer.',
      files: 'PDF for sending, print PDF in CMYK with 3 mm bleed, editable files.',
      time: 'Delivery date to be agreed with the client.',
    },
    {
      id: 's5', type: 'options', eyebrow: 'Monthly marketing', title: 'Social media and advertising packages',
      intro: 'A new product on the UK market needs a regular presence where your clients are. Facebook and Instagram for private clients and showrooms, LinkedIn for companies and architects. Every post is built on new, realistic AI photos and videos of your panels in real rooms.',
      note: 'You pay the budget for paid ads directly to Meta, separately from the package. To start I recommend from £150 a month. Packages are billed monthly and can be cancelled with 30 days notice.',
      recommendedId: 'm2', newPage: true,
      items: [
        item('m1', 'Start', 199, { monthly: true, subtitle: 'Facebook and Instagram', bullets: ['8 posts a month on new AI photos of your panels', 'Stories with the products', 'Captions and hashtags', 'Scheduling', 'Tidying up the profiles'] }),
        item('m2', 'Growth', 329, { monthly: true, subtitle: 'Facebook, Instagram and LinkedIn', bullets: ['12 posts a month on new AI photos, including 2 reels', 'LinkedIn for companies and architects', 'Running ads on Facebook and Instagram', 'A short monthly report'] }),
        item('m3', 'Premium', 479, { monthly: true, subtitle: 'full care of the brand', bullets: ['Everything in the Growth package', '16 posts a month on new AI photos, including 4 reels', 'Posts on the Google Business Profile'] }),
      ],
    },
    {
      id: 's6', type: 'services', eyebrow: 'To start', title: 'One off services', intro: '', note: '', newPage: true,
      items: [
        item('o1', 'Google Business Profile and SEO', 180, { description: 'Setting up and fully completing the Google Business Profile with photos, so clients find you in Maps and in search. Plus basic SEO for the website and a downloadable catalogue.' }),
        item('o2', 'Website refresh', 250, { priceFrom: true, description: 'A better look and clearer reading on the website, so it matches the new catalogue and turns more visitors into enquiries. The exact price follows a review of the site.' }),
        item('o3', 'Series data sheets', 120, { subNote: '8 sheets', description: 'A separate one page PDF sheet for every series (A, B, C, D, E, F, G, H): photo, description and specification. For architects and designers to download from the website or receive by email.' }),
        item('o4', 'Showroom materials', 90, { priceFrom: true, description: 'A poster next to the product display and a flyer stand design in the style of the catalogue. For partner showrooms that were promised sales materials.' }),
      ],
    },
    {
      id: 's7', type: 'bundles', eyebrow: '', title: '', intro: '', note: '', style: 'banner',
      bundles: [{
        id: 'b3', name: 'UK market Start bundle', itemIds: ['k2', 'u1', 'o1', 'm1'], priceOverride: null, caption: 'one off',
        labels: ['Catalogue with new photos', 'Double sided A5 flyer', 'Google Business Profile and SEO', 'First month of the Start package'],
      }],
    },
  ],
};
