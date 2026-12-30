// Finds the pack photos for a drink. The pictures come from studio/render_packs.py.
(function (root) {
  const Site = (root.Site = root.Site || {});

  // Every picture is a 140 x 320 mm frame, and the pack stands 9 mm above its lower edge.
  const FRAME = 320;
  const STAND = 9;
  // How full a pack is shown when it fits with conditions. Printed packs stop just below the drink's name.
  const HALF = { can: 0.42, carton: 0.42, pouch: 0.36, pet: 0.52, glass: 0.52 };

  const SIZES = {
    can: { volume: '330 ml', height: 115 },
    pet: { volume: '500 ml', height: 225 },
    carton: { volume: '750 ml', height: 226 },
    pouch: { volume: '250 ml', height: 165 },
    longneck: { volume: '330 ml', height: 230 },
    wide: { volume: '250 ml', height: 150 },
    wine: { volume: '750 ml', height: 300 },
    spirit: { volume: '700 ml', height: 240 },
  };
  // Which bottle each drink gets, and which empty bottle picture matches it.
  const BOTTLES = {
    sparkling: ['longneck', 'sparkling'],
    beer: ['longneck', 'sparkling'],
    juice: ['wide', 'juice'],
    dairy: ['wide', 'juice'],
    coffee: ['wide', 'juice'],
    wine: ['wine', 'wine'],
    spirits: ['spirit', 'spirits'],
  };

  Site.packPhoto = (pack, drink) => {
    const [shape, emptyName] = pack === 'glass' ? [BOTTLES[drink][0], `glass-${BOTTLES[drink][1]}-empty`] : [pack, `${pack}-empty`];
    const { volume, height } = SIZES[shape];
    const { fit } = Site.drinks[drink].packs[pack];
    const level = { good: 1, conditions: HALF[pack], rarely: 0 }[fit];
    return {
      empty: `images/packs/${emptyName}.webp`,
      full: level ? `images/packs/${pack}-${drink}.webp` : null,
      // Share of the picture to hide from the top, in percent.
      cut: level === 1 ? 0 : Math.round(1000 * (1 - (STAND + height * level) / FRAME)) / 10,
      volume,
      height,
    };
  };
})(globalThis);
