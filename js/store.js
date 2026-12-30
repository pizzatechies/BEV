// Remembers things between pages, for this visit only. Nothing leaves the visitor's browser.
(function (root) {
  const Site = (root.Site = root.Site || {});
  Site.store = {
    get(key) {
      try {
        return JSON.parse(sessionStorage.getItem(key));
      } catch {
        return null; // storage is switched off
      }
    },
    set(key, value) {
      try {
        sessionStorage.setItem(key, JSON.stringify(value));
      } catch {
        // The page still works, it just won't remember.
      }
    },
  };

  // Keeps only drinks and packs the site knows.
  const known = ({ drink, pack }) => ({
    drink: Object.hasOwn(Site.drinks, drink ?? '') ? drink : null,
    pack: Object.hasOwn(Site.packs, pack ?? '') ? pack : null,
  });

  // What the visitor has chosen so far. An address such as ?drink=wine&pack=can wins over what they
  // picked earlier in the finder.
  Site.choice = (search) => {
    const asked = new URLSearchParams(search);
    const inAddress = known({ drink: asked.get('drink'), pack: asked.get('pack') });
    const named = inAddress.drink || inAddress.pack;
    return {
      ...(named ? inAddress : known(Site.store.get('choice') || {})),
      message: (asked.get('message') || '').slice(0, 1500),
    };
  };
})(globalThis);
