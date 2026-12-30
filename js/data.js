// What the format finder knows. Edit the notes here; the page draws itself from this file.
// fit: 'good' | 'conditions' | 'rarely'
(function (root) {
  const Site = (root.Site = root.Site || {});

  Site.fits = { good: 'Good fit', conditions: 'With conditions', rarely: 'Rarely fits' };

  // `many` is how each pack reads mid-sentence.
  Site.packs = {
    can: { name: 'Can', many: 'cans' },
    glass: { name: 'Glass', many: 'glass bottles' },
    pet: { name: 'PET', many: 'PET bottles' },
    carton: { name: 'Carton', many: 'cartons' },
    pouch: { name: 'Pouch', many: 'pouches' },
  };

  const INK = '#0e2e27';
  const WHITE = '#ffffff';

  Site.drinks = {
    sparkling: {
      name: 'Sparkling',
      many: 'sparkling drinks',
      color: '#ff7a93',
      text: INK,
      lead: 'Pressure decides it',
      why: 'A carbonated drink pushes outwards on its pack from filling to opening, and pushes harder when it gets warm. The pack has to hold gas as well as liquid.',
      packs: {
        can: { fit: 'good', decidedBy: ['Carbonation pressure', 'Light', 'Oxygen'], note: 'Holds high carbonation and blocks light and oxygen. Acidic recipes need a liner tested with that recipe, so allow time for it.' },
        glass: { fit: 'good', decidedBy: ['Carbonation pressure', 'Shelf life'], note: 'No gas escapes through the wall, so fizz and flavour last. It is heavier to ship, and the closure becomes the part to specify carefully.' },
        pet: { fit: 'good', decidedBy: ['Carbonation pressure', 'Shelf life'], note: 'The usual choice for resealable sizes. Carbonation slowly escapes through the wall, faster in small bottles, so shelf life sets the bottle weight.' },
        carton: { fit: 'rarely', decidedBy: ['Carbonation pressure'], note: 'Flat board panels bulge under pressure. Standard drinks cartons are made for still products.' },
        pouch: { fit: 'rarely', decidedBy: ['Carbonation pressure'], note: 'Flexible film swells and its seals are strained by carbonation. Standard drinks pouches are made for still products.' },
      },
    },

    juice: {
      name: 'Juice',
      many: 'juice',
      color: '#ff9226',
      text: INK,
      lead: 'Heat and oxygen decide it',
      why: 'How the juice is made safe comes first: hot filled, aseptic, or chilled and pressure treated. Each one rules some packs out. Oxygen then sets how long colour and vitamin C last.',
      packs: {
        can: { fit: 'conditions', decidedBy: ['Oxygen', 'Fill temperature'], note: 'A full barrier to light and oxygen. Acidic juice needs a suitable liner, and a still drink usually needs a dose of nitrogen to keep a thin can rigid.' },
        glass: { fit: 'good', decidedBy: ['Fill temperature', 'Oxygen', 'Light'], note: 'Takes hot filling and keeps oxygen out. Clear glass lets light fade the colour over time, and the weight adds to transport cost.' },
        pet: { fit: 'good', decidedBy: ['Fill temperature', 'Oxygen'], note: 'Suits chilled, aseptic and pressure-treated juice. Hot filling needs a heat-set bottle, and a long ambient life needs an oxygen barrier.' },
        carton: { fit: 'good', decidedBy: ['Shelf life', 'Light', 'Oxygen'], note: 'Aseptic cartons give months of ambient life with light and oxygen kept out. Each carton system needs its own filling machine, which narrows the choice of co-packer.' },
        pouch: { fit: 'conditions', decidedBy: ['Fill temperature', 'Oxygen'], note: 'Well proven for single serves, and can be hot filled. Multi-layer film is hard to recycle in many places, so check the rules where you sell.' },
      },
    },

    dairy: {
      name: 'Dairy or plant-based',
      many: 'dairy or plant-based drinks',
      color: '#f0d3a0',
      text: INK,
      lead: 'Heat treatment and light decide it',
      why: 'These drinks are low in acid, so they are either kept cold with a short life or sterilised for the shelf. Light also spoils the flavour of milk quickly.',
      packs: {
        can: { fit: 'conditions', decidedBy: ['Fill temperature', 'Shelf life'], note: 'Works for shakes and milky drinks sterilised inside the sealed can. The recipe has to come through that heat without separating or browning.' },
        glass: { fit: 'conditions', decidedBy: ['Light', 'Shelf life'], note: 'Suits chilled, short-life drinks and refill schemes. Clear glass leaves the flavour exposed to light, so the time on a lit shelf matters.' },
        pet: { fit: 'good', decidedBy: ['Light', 'Fill temperature'], note: 'Works chilled or filled aseptically. It needs protection from light, such as opaque white PET or a full sleeve. HDPE is the usual alternative for fresh milk.' },
        carton: { fit: 'good', decidedBy: ['Light', 'Shelf life'], note: 'The board blocks light, and the same family of packs covers chilled fresh and long-life aseptic products.' },
        pouch: { fit: 'conditions', decidedBy: ['Shelf life', 'Oxygen'], note: 'Mostly used for drinking yoghurt and children’s sizes. Spout and seal quality decide how long the product stays safe.' },
      },
    },

    beer: {
      name: 'Beer',
      many: 'beer',
      color: '#f5ad1b',
      text: INK,
      lead: 'Oxygen and light decide it',
      why: 'Traces of oxygen picked up at filling make beer taste stale. Light reacts with hops and gives a skunky flavour. The pack, and the filling line, have to keep both out.',
      packs: {
        can: { fit: 'good', decidedBy: ['Light', 'Oxygen', 'Carbonation pressure'], note: 'Blocks light completely and lets in almost no oxygen. What gets in during filling matters most, so seam checks and oxygen readings on the line are essential.' },
        glass: { fit: 'good', decidedBy: ['Light', 'Oxygen'], note: 'Brown glass filters most of the harmful light. Green and clear give far less protection. Crown liners that absorb oxygen help beer stay fresh for longer.' },
        pet: { fit: 'conditions', decidedBy: ['Oxygen', 'Shelf life'], note: 'Useful where glass is not allowed, such as stadiums and festivals. It needs a barrier bottle and a shorter shelf life.' },
        carton: { fit: 'rarely', decidedBy: ['Carbonation pressure'], note: 'Standard cartons cannot hold the carbonation in beer.' },
        pouch: { fit: 'rarely', decidedBy: ['Carbonation pressure', 'Oxygen'], note: 'Standard pouches are not built to hold carbonation, and the film and spout let in more oxygen than beer can take.' },
      },
    },

    wine: {
      name: 'Wine',
      many: 'wine',
      color: '#8a1740',
      text: WHITE,
      lead: 'Time decides it',
      why: 'Wine that will be drunk young can go in many packs. Wine meant to age needs glass and a closure that lets in very little oxygen, at a steady rate.',
      packs: {
        can: { fit: 'conditions', decidedBy: ['Shelf life', 'Oxygen'], note: 'Suits single serves sold young. Sulphites in wine can react with the can and cause off smells, so the wine and the liner have to be tested together.' },
        glass: { fit: 'good', decidedBy: ['Oxygen', 'Shelf life'], note: 'The proven choice for wine that will age. A lighter bottle is often the simplest way to cut both cost and carbon.' },
        pet: { fit: 'conditions', decidedBy: ['Oxygen', 'Shelf life'], note: 'Light and shatterproof, for wine that will be drunk within months. It needs an oxygen barrier to last that long.' },
        carton: { fit: 'conditions', decidedBy: ['Shelf life', 'Oxygen'], note: 'A cost-effective pack for everyday still wine with quick turnover. It is not meant for ageing.' },
        pouch: { fit: 'conditions', decidedBy: ['Oxygen', 'Shelf life'], note: 'Larger pouches with a tap collapse as they empty, so opened wine stays fresh for longer. Unopened life is shorter than in glass.' },
      },
    },

    spirits: {
      name: 'Spirits',
      many: 'spirits',
      color: '#d98032',
      text: INK,
      lead: 'Alcohol strength decides it',
      why: 'Strong alcohol can soften plastics, liners and seals, and pull flavour out of them. Everything the liquid touches has to be tested at the real strength.',
      packs: {
        can: { fit: 'conditions', decidedBy: ['Alcohol strength'], note: 'Right for pre-mixed drinks at low strength. Liners are approved up to a set alcohol level, and full-strength spirits are normally above it.' },
        glass: { fit: 'good', decidedBy: ['Alcohol strength', 'Shelf life'], note: 'Unaffected by alcohol at any strength, and what shoppers expect. Check the closure, because long contact with strong alcohol can damage cork and liners.' },
        pet: { fit: 'conditions', decidedBy: ['Alcohol strength', 'Shelf life'], note: 'Common for miniatures and travel sizes. Test for alcohol loss and for flavour picked up from the bottle over its full shelf life.' },
        carton: { fit: 'rarely', decidedBy: ['Alcohol strength'], note: 'Sold in a few markets, but strong alcohol can attack the inner layers and seals. It needs thorough compatibility testing first.' },
        pouch: { fit: 'conditions', decidedBy: ['Alcohol strength', 'Oxygen'], note: 'Used for pre-mixed cocktails and bar refills. The film, spout and seals all need testing at the strength you fill.' },
      },
    },

    coffee: {
      name: 'Coffee',
      many: 'ready-to-drink coffee',
      color: '#63381f',
      text: WHITE,
      lead: 'Low acidity decides it',
      why: 'Ready-to-drink coffee has too little acid to protect itself. It is either kept cold or fully sterilised for the shelf, and oxygen soon flattens the aroma.',
      packs: {
        can: { fit: 'good', decidedBy: ['Fill temperature', 'Oxygen'], note: 'A well established pack for coffee sold off the shelf, sterilised inside the sealed can. Nitrogen gives nitro cold brew its pressure and its creamy head.' },
        glass: { fit: 'good', decidedBy: ['Oxygen', 'Fill temperature'], note: 'Keeps aroma in and oxygen out, and can be sterilised after filling with the right bottle and closure. Milk coffees also need protecting from light.' },
        pet: { fit: 'conditions', decidedBy: ['Oxygen', 'Fill temperature'], note: 'Suits chilled coffee, or shelf-stable coffee filled aseptically. An oxygen barrier helps the aroma last.' },
        carton: { fit: 'good', decidedBy: ['Light', 'Shelf life'], note: 'Aseptic cartons suit milk coffees and larger sizes for sharing. They block light and need no chilling until opened.' },
        pouch: { fit: 'conditions', decidedBy: ['Shelf life', 'Oxygen'], note: 'Works for chilled concentrate and larger food service sizes. Expect a shorter life than a can or carton.' },
      },
    },
  };

  // The pack to show first for a drink: the first one that suits it.
  Site.defaultPack = (drinkId) => {
    const { packs } = Site.drinks[drinkId];
    return Object.keys(packs).find((id) => packs[id].fit === 'good');
  };
})(globalThis);
