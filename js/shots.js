// Shows a pack on the page: the empty pack, with the full one rising over it as far as it fits.
(function (root) {
  const Site = (root.Site = root.Site || {});
  Site.shotHtml = '<img class="empty" alt="" width="420" height="960"><img class="full" alt="" width="420" height="960">';

  Site.showPack = (shot, pack, drink, delay = 0) => {
    const { empty, full, cut } = Site.packPhoto(pack, drink);
    const [emptyImg, fullImg] = shot.querySelectorAll('img');
    emptyImg.src = empty;
    fullImg.getAnimations().forEach((a) => a.cancel());
    fullImg.style.clipPath = 'inset(100% 0 0 0)';
    if (!full) return;
    fullImg.src = full;
    const wanted = fullImg.src;
    fullImg.decode().catch(() => {}).then(() => {
      if (fullImg.src !== wanted) return; // another drink was picked meanwhile
      fullImg.style.clipPath = `inset(${cut}% 0 0 0)`;
      if (Site.moving()) {
        fullImg.animate([{ clipPath: 'inset(98% 0 0 0)' }, { clipPath: `inset(${cut}% 0 0 0)` }],
          { duration: 1300, delay, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'backwards' });
      }
    });
  };
})(globalThis);
