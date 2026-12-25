import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import restaurant from '../server/restaurant.json';
import {
  api, Dialog, dishPhoto, DishThumbnail, enableTapMarkers, money, orderStatus, prefersReducedMotion, readStorage, TicketLines, uid
} from './shared.jsx';

const words = {
  fr: {
    ticket:'Mon ticket', tryTable:'Essayer', prev:'Plat précédent', next:'Plat suivant',
    browse:'Voir la carte', catalogue:'La carte', location:restaurant.location.fr, team:'Espace équipe',
    featured:restaurant.featuredTitle.fr,
    search:'Rechercher un plat', unavailable:'Épuisé', add:'Ajouter', empty:'Votre ticket est vide.', all:'Tout',
    noResults:'Aucun plat ne correspond à cette recherche.', table:'Table', scanFirst:'Scannez le QR de votre table pour créer un ticket.',
    create:'Créer mon ticket', ticketTotal:'Total', choices:'Suppléments', quantity:'Quantité', close:'Fermer',
    decrease:'Diminuer la quantité', increase:'Augmenter la quantité', categories:'Catégories',
    earlier:'Catégories précédentes', later:'Catégories suivantes',
    pause:'Mettre le défilement en pause', play:'Faire défiler les plats',
    changed:'La carte a changé. Vérifiez les prix et les suppléments. Les articles indisponibles seront retirés.',
    review:'Actualiser mon ticket',
    scan:'Montrez ce QR à l’équipe de salle pour vérifier et confirmer la commande.', created:'Commande prise en charge',
    edit:'Modifier mon ticket', newOrder:'Nouvelle commande', remove:'Retirer', expired:'Ce ticket a expiré ou a été remplacé.',
    demoTable:'Essayer la table', call:'Appeler', directions:'Itinéraire', added:'Ajouté au ticket', code:'Code de secours',
    demoNote:'Votre démo privée', demoStaff:'Voir côté restaurant',
    failed:'La carte est momentanément indisponible.', loading:'Chargement de la carte…', preparing:'En préparation', partialReady:'Partiellement prête',
    ready:'Prête', partialServed:'Partiellement servie', served:'Servie', cancelled:'Annulée', paid:'Encaissée', deducted:'non reçu(s)'
  },
  ar: {
    ticket:'طلبي', tryTable:'جرّبها', prev:'الطبق السابق', next:'الطبق التالي',
    browse:'عرض القائمة', catalogue:'القائمة', location:restaurant.location.ar, team:'فضاء الفريق',
    featured:restaurant.featuredTitle.ar,
    search:'ابحث عن طبق', unavailable:'نفد', add:'أضف', empty:'تذكرتك فارغة.', all:'الكل',
    noResults:'لم نجد طبقاً مطابقاً.', table:'الطاولة', scanFirst:'امسح رمز طاولتك لإنشاء تذكرة.',
    create:'أنشئ تذكرتي', ticketTotal:'المجموع', choices:'إضافات', quantity:'الكمية', close:'إغلاق',
    decrease:'قلّل الكمية', increase:'زد الكمية', categories:'الفئات',
    earlier:'الفئات السابقة', later:'الفئات التالية',
    pause:'إيقاف العرض مؤقتًا', play:'تشغيل عرض الأطباق',
    changed:'تغيّرت القائمة. راجع الأسعار والإضافات. سنحذف الأصناف غير المتوفرة.',
    review:'تحديث طلبي',
    scan:'اعرض هذا الرمز على فريق الصالة لمراجعة الطلب وتأكيده.', created:'تم استلام الطلب',
    edit:'عدّل تذكرتي', newOrder:'طلب جديد', remove:'احذف', expired:'انتهت صلاحية التذكرة أو تم استبدالها.',
    demoTable:'جرّب الطاولة', call:'اتصل', directions:'الاتجاهات', added:'تمت الإضافة', code:'الرمز البديل',
    demoNote:'نسختك التجريبية', demoStaff:'جانب المطعم',
    failed:'القائمة غير متاحة مؤقتًا.', loading:'جارٍ تحميل القائمة…', preparing:'قيد التحضير', partialReady:'جاهز جزئيًا',
    ready:'جاهز', partialServed:'تم التقديم جزئيًا', served:'تم التقديم', cancelled:'ملغى', paid:'تم الدفع', deducted:'لم تُقدّم'
  }
};

const tableToken = new URLSearchParams(location.search).get('table');
const menuUrl = '/api/menu' + (tableToken ? '?table=' + encodeURIComponent(tableToken) : '');
const rank = id => restaurant.featured.includes(id) ? restaurant.featured.indexOf(id) : Infinity;
const statusNames = {
  preparation: 'preparing', partiellement_prete: 'partialReady', prete: 'ready', partiellement_servie: 'partialServed',
  servie: 'served', annulee: 'cancelled', paid: 'paid'
};
const slug = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[أإآ]/g, 'ا').trim();
const cartKey = line => line.itemId + ':' + line.extras.join(',');
const selectedExtras = (item, ids) => item.extras.filter(extra => ids.includes(extra.id));
const lineTotal = (item, extras, quantity) => quantity * (item.price + extras.reduce((sum, extra) => sum + extra.price, 0));
const canReveal = typeof IntersectionObserver === 'function' && !prefersReducedMotion();

function Icon({ size = 20, children }) {
  return <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
}
const PlusIcon = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>;
const SearchIcon = () => <Icon size={19}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></Icon>;
const ArrowIcon = () => <Icon size={18}><path d="M12 5v14M6.5 13.5 12 19l5.5-5.5" /></Icon>;
const BagIcon = () => <Icon size={24}><path d="M5 7.5h14L20.5 21h-17z" /><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4" /></Icon>;
const CheckIcon = ({ size }) => <Icon size={size}><path className="check-path" pathLength="26" d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;

const TableIcon = () => <Icon size={27}>
  <path d="M3 10h18l1 6c-1.6 1-3.4 1-5 0-1.5 1-3.5 1-5 0-1.5 1-3.5 1-5 0-1.6 1-3.4 1-5 0l1-6ZM5 17v4m14-4v4M9 10l1-6h5l1 6" />
</Icon>;
const GlobeIcon = () => <Icon size={18}>
  <circle cx="12" cy="12" r="9.5" /><ellipse cx="12" cy="12" rx="4.2" ry="9.5" /><path d="M3 12h18" />
</Icon>;
const NextIcon = () => <Icon size={24}><path d="M2 12h19m-7-7 7 7-7 7" /></Icon>;
const UpRightIcon = () => <Icon size={14}><path d="M5 19 19 5M6 5h13v13" /></Icon>;

function Wordmark() {
  const [first, ...rest] = restaurant.name.split(' ');
  return <span className="wordmark" dir="ltr" lang="fr">
    <span><i>{first}</i>{rest.length ? ' ' + rest.join(' ') : null}</span>
    {restaurant.city && <small>{restaurant.city}</small>}
  </span>;
}

function Masthead({ menu, copy, lang, setLang, room, count, showTicket }) {
  const table = menu?.table;
  return <header className="menu-header">
    <div className="header-place">
      {table?.active ? <a className="table-place" href="#carte" title={copy.browse}>
        <TableIcon />
        <span>{copy.table} <bdi>{table.label}</bdi><small dir="auto">{room}</small></span>
      </a> : menu?.demoTable ? <a className="table-place demo-link" href={'/?table=' + menu.demoTable}
        aria-label={copy.demoTable + ' ' + menu.demoTableLabel}>
        <TableIcon />
        <span>{copy.table} <bdi>{menu.demoTableLabel}</bdi><small>{copy.tryTable} <UpRightIcon /></small></span>
      </a> : <a className="header-browse" href="#carte">{copy.catalogue}</a>}
    </div>
    <a className="masthead-brand" href="#accueil" aria-label={restaurant.name}><Wordmark /></a>
    <div className="header-controls">
      <button className="lang-switch" type="button" lang={lang === 'fr' ? 'ar' : 'fr'}
        onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}><GlobeIcon />{lang === 'fr' ? 'العربية' : 'Français'}</button>
      <button type="button" className="header-bag" disabled={!menu} onClick={showTicket} aria-label={copy.ticket + ' (' + count + ')'}>
        <BagIcon />{count > 0 && <span>{count}</span>}
      </button>
    </div>
  </header>;
}

function Featured({ dishes, copy, name, open, blocked }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [visible, setVisible] = useState(false);
  const hero = useRef(null);
  const start = useRef(null);
  const count = dishes.length;
  useEffect(() => {
    if (!count) return;
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => { if (motion.matches) setPaused(true); };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35;
      sync();
    }, { threshold: .35 });
    observer.observe(hero.current);
    motion.addEventListener('change', stop);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', stop);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [count]);
  const playing = visible && !blocked && !paused && count > 1;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % count), 6500);
    return () => clearInterval(timer);
  }, [playing, count]);
  if (!count) return null;
  const current = index % count;
  const dish = dishes[current];
  const step = delta => {
    setPaused(true);
    setIndex(i => (i + delta + count) % count);
  };
  const [first, ...rest] = name(dish).split(' ');
  const number = n => String(n).padStart(2, '0');
  return <section className="menu-hero" id="featured-carousel" aria-label={copy.featured} ref={hero}
    onFocus={event => { if (event.target.matches(':focus-visible:not(.rotation)')) setPaused(true); }}
    onTouchStart={event => {
      start.current = event.touches.length === 1 ? event.touches[0] : null;
    }}
    onTouchCancel={() => { start.current = null; }}
    onTouchEnd={event => {
      const from = start.current;
      start.current = null;
      if (!from || count < 2) return;
      const to = event.changedTouches[0];
      const dx = from.clientX - to.clientX;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(to.clientY - from.clientY) * 1.5) {
        step((dx > 0 ? 1 : -1) * (document.dir === 'rtl' ? -1 : 1));
      }
    }}>
    <div className="hero-photos" aria-hidden="true">
      {dishes.map((item, i) => {
        const large = item.image.startsWith('/assets/menu/') && restaurant.featuredPhotos?.[item.id];
        return <img key={item.id} className={current === i ? 'is-current' : ''}
          fetchPriority={i === 0 ? 'high' : 'low'} src={dishPhoto(item.image)} alt="" draggable="false"
          style={{ '--mobile-focus': large?.mobileFocus }}
          srcSet={large ? dishPhoto(item.image) + ' 700w, ' + dishPhoto(large.src) + ' ' + large.width + 'w' : undefined}
          sizes="(max-width: 700px) 100vw, 74vw" />;
      })}
    </div>
    <div className="chef-note">
      {copy.featured}
      <svg viewBox="0 0 89 53" fill="none" aria-hidden="true">
        <path d="M84 2C82 23 47 48 9 42M24 35 7 42q9 3 15 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
    <div className="hero-copy">
      <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        <h1 className={name(dish).length > 24 ? 'long-name' : undefined} key={dish.id}>{first}{rest.length > 0 && <> <em>{rest.join(' ')}</em></>}</h1>
        <div className="featured-action">
          <span className="featured-price" dir="ltr">{money(dish.price)}</span>
          <button className="featured-add" type="button" disabled={!dish.available}
            onPointerDown={() => setPaused(true)} onClick={() => open(dish)} aria-label={dish.available ? copy.add + ' · ' + name(dish) : undefined}>
            {dish.available === false ? copy.unavailable : <><PlusIcon />{copy.add}</>}
          </button>
        </div>
      </div>
    </div>
    <div className="hero-foot">
      <a className="hero-cta" href="#carte">{copy.browse}<ArrowIcon /></a>
      {count > 1 && <div className="featured-nav">
        <button className="rotation" type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? copy.play : copy.pause}>
          <Icon size={18}>{paused ? <path d="m7 4 12 8-12 8z" /> : <path d="M8 5v14m8-14v14" />}</Icon>
        </button>
        <button className="previous" type="button" onClick={() => step(-1)} aria-label={copy.prev}><NextIcon /></button>
        <span dir="ltr">{number(current + 1)}<span className="page-rule" aria-hidden="true" />{number(count)}</span>
        <button className="next" type="button" onClick={() => step(1)} aria-label={copy.next}><NextIcon /></button>
      </div>}
    </div>
  </section>;
}

function Categories({ groups, category, choose, name, copy }) {
  const nav = useRef(null);
  const track = useRef(null);
  const [box, setBox] = useState(null);
  const [ready, setReady] = useState(false);
  const [earlier, setEarlier] = useState(false);
  const [later, setLater] = useState(false);
  function updateEdges() {
    const el = track.current;
    const offset = Math.abs(el.scrollLeft);
    setEarlier(offset > 1);
    setLater(el.scrollWidth - offset - el.clientWidth > 1);
  }
  function scrollBy(left) {
    track.current.scrollBy({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }
  function page(delta) {
    scrollBy(delta * track.current.clientWidth * .7 * (document.dir === 'rtl' ? -1 : 1));
  }
  useLayoutEffect(() => {
    const element = track.current;
    const measure = () => {
      if (!element.isConnected) return;
      const button = element.querySelector('[aria-pressed="true"]');
      if (!button) return setBox(null);
      const outer = element.getBoundingClientRect();
      const inner = button.getBoundingClientRect();
      // Language changes can reverse the scroll direction and move the active tab offscreen.
      if (inner.left < outer.left + 44 || inner.right > outer.right - 44) {
        element.scrollBy({ left: inner.left - outer.left + (inner.width - outer.width) / 2, behavior: 'instant' });
      }
      updateEdges();
      setBox({
        x: button.getBoundingClientRect().left - outer.left - element.clientLeft + element.scrollLeft,
        width: inner.width
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.querySelectorAll('button').forEach(button => observer.observe(button));
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [category, groups.length, copy]);
  useEffect(() => {
    if (!box || ready) return;
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, [box, ready]);

  function select(event, id) {
    const button = event.currentTarget.getBoundingClientRect();
    const strip = track.current.getBoundingClientRect();
    const bar = nav.current.getBoundingClientRect();
    const grid = document.getElementById('dish-grid');
    const stuck = bar.top <= parseFloat(getComputedStyle(nav.current).top) + 1;
    if (stuck && grid && grid.getBoundingClientRect().top < bar.bottom) {
      window.scrollBy({ top: grid.getBoundingClientRect().top - bar.bottom, behavior: 'instant' });
    }
    scrollBy(button.left - strip.left + (button.width - strip.width) / 2);
    choose(id);
  }

  const chevron = <Icon><path d="m9 5 7 7-7 7" /></Icon>;
  return <nav className="categories" aria-label={copy.categories} ref={nav}>
    <div className={'category-track' + (box ? ' has-indicator' : '') + (ready ? ' ready' : '')} ref={track} onScroll={updateEdges}>
      <span className="category-indicator" aria-hidden="true"
        style={box ? { width: box.width, transform: 'translateX(' + box.x + 'px)' } : undefined} />
      {groups.map(group => <button type="button" className={'category' + (category === group.id ? ' selected' : '')}
        aria-pressed={category === group.id} onClick={event => select(event, group.id)} key={group.id}>{name(group)}</button>)}
    </div>
    {earlier && <button className="category-edge earlier" type="button" aria-label={copy.earlier} onClick={() => page(-1)}>{chevron}</button>}
    {later && <button className="category-edge later" type="button" aria-label={copy.later} onClick={() => page(1)}>{chevron}</button>}
  </nav>;
}

function DishGrid({ ids, children }) {
  const grid = useRef(null);
  useEffect(() => {
    if (!canReveal) return;
    const observer = new IntersectionObserver(entries => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.style.setProperty('--delay', Math.min(order++, 10) * 45 + 'ms');
        entry.target.dataset.show = '';
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    grid.current.querySelectorAll('.dish:not([data-show])').forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [ids]);
  return <div className={'dish-grid' + (canReveal ? ' reveal' : '')} id="dish-grid" ref={grid}>{children}</div>;
}

function DishCard({ item, lang, copy, name, open }) {
  const secondary = lang === 'fr' ? 'ar' : 'fr';
  return <article className="dish" data-dish={item.id}>
    <button type="button" className="dish-photo" onClick={open} aria-label={name(item)} disabled={!item.available}>
      {item.image ? <img src={dishPhoto(item.image)} loading="lazy" decoding="async" alt="" width="280" height="280" />
        : <span className="photo-mark">{restaurant.monogram}</span>}
    </button>
    <div className="dish-copy">
      <div><h3>{name(item)}</h3><p className="dish-other" lang={secondary}>{item[secondary]}</p></div>
      <div className="dish-bottom"><strong className="dish-price" dir="ltr">{money(item.price)}</strong>
        <button className="dish-add" type="button" onClick={open} disabled={!item.available}
          aria-label={item.available ? copy.add + ' · ' + name(item) : undefined}>
          {item.available ? <PlusIcon /> : copy.unavailable}
        </button>
      </div>
    </div>
  </article>;
}

function ProductForm({ item, lang, copy, name, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [extras, setExtras] = useState([]);
  const count = Math.max(1, Math.min(30, Number(quantity) || 1));
  const secondary = lang === 'fr' ? 'ar' : 'fr';
  return <>
    {item.image && <div className="detail-photo"><img src={dishPhoto(item.image)} alt="" width="260" height="260" /></div>}
    <div className="detail-meta"><span lang={secondary}>{item[secondary]}</span><strong dir="ltr">{money(item.price)}</strong></div>
    <form className="dialog-body" onSubmit={event => {
      event.preventDefault();
      onAdd({ itemId: item.id, quantity: count, extras: [...extras].sort(), revision:item.revision });
    }}>
      {item.extras.length > 0 && <fieldset><legend>{copy.choices}</legend>
        {item.extras.map(extra => <label className="check-row" key={extra.id}>
          <input type="checkbox" checked={extras.includes(extra.id)} onChange={event => setExtras(
            event.target.checked ? [...extras, extra.id] : extras.filter(id => id !== extra.id)
          )} />
          <span>{name(extra)}</span><strong dir="ltr">+{money(extra.price)}</strong>
        </label>)}
      </fieldset>}
      <div className="product-quantity">
        <label htmlFor="dish-quantity">{copy.quantity}</label>
        <div className="stepper" dir="ltr">
          <button type="button" onClick={() => setQuantity(count - 1)} aria-label={copy.decrease} disabled={count <= 1}>−</button>
          <input id="dish-quantity" type="number" inputMode="numeric" min="1" max="30" value={quantity} onChange={event => setQuantity(event.target.value)} required />
          <button type="button" onClick={() => setQuantity(count + 1)} aria-label={copy.increase} disabled={count >= 30}>+</button>
        </div>
      </div>
      <button className="button button-dark full add-to-ticket" type="submit"><span>{copy.add}</span><bdi>{money(lineTotal(item, selectedExtras(item, extras), count))}</bdi></button>
    </form>
  </>;
}

function Cart({ cart, product, menu, tableLabel, copy, name, change, create, busy, error, close, review }) {
  const { table, demoTable, demoTableLabel } = menu;
  const changed = cart.some(line => {
    const item = product(line.itemId);
    return !item?.available || (line.revision ?? 0) !== item.revision;
  });
  const rows = cart.filter(line => product(line.itemId)).map(line => {
    const item = product(line.itemId);
    const extras = selectedExtras(item, line.extras);
    return { line, item, extras, total: lineTotal(item, extras, line.quantity) };
  });
  return <div className="dialog-body">
    {rows.length > 0 && !demoTable && <p className="muted">{tableLabel}</p>}
    {rows.map(({ line, item, extras, total }) => <div className="cart-line" key={cartKey(line)}>
      <div className="line-dish">
        <DishThumbnail src={item.image} />
        <div><strong>{name(item)}</strong><p>{extras.map(name).join(', ')}</p>
          <div className="stepper" dir="ltr">
            <button type="button" onClick={() => change(line, -1)} disabled={busy} aria-label={copy.decrease + ' · ' + name(item)}>−</button>
            <span aria-live="polite">{line.quantity}</span>
            <button type="button" onClick={() => change(line, 1)} disabled={busy || line.quantity >= 30} aria-label={copy.increase + ' · ' + name(item)}>+</button>
          </div>
        </div>
      </div>
      <div className="cart-line-end"><strong className="line-price">{money(total)}</strong>
        <button type="button" className="text-button" onClick={() => change(line, -line.quantity)} disabled={busy}>{copy.remove}</button>
      </div>
    </div>)}
    {rows.length ? <div className="bill-total"><span>{copy.ticketTotal}</span><strong>{money(rows.reduce((sum, row) => sum + row.total, 0))}</strong></div> : <p>{copy.empty}</p>}
    {changed ? <>
      <p role="status" className="inline-error">{copy.changed}</p>
      <button type="button" disabled={busy} className="button button-dark full" onClick={review}>{copy.review}</button>
    </> : !rows.length ? <a className="button button-dark full" href="#carte" onClick={close}>{copy.browse}</a>
      : demoTable ? <a className="button button-dark full" href={'/?table=' + demoTable + '#ticket'}>{copy.demoTable} <bdi>{demoTableLabel}</bdi></a>
        : <button className="button button-dark full create-ticket" type="button" onClick={create} disabled={!table?.active || busy}>{copy.create}</button>}
    {!changed && <p role="alert" className="inline-error">{error}</p>}
  </div>;
}

const isExpired = ticket => !ticket.order && (ticket.replaced || ticket.expiresAt <= Date.now());

function CustomerTicket({ ticket, copy, name, product, edit, busy, expired, error }) {
  const { order } = ticket;
  const status = order && orderStatus(order);
  return <div className="dialog-body ticket-body">
    {order && <div className="ticket-confirmed" key={order.number}><span className="confirm-mark"><CheckIcon size={34} /></span></div>}
    <p className="ticket-ref">{copy.table} {ticket.tableLabel}{order && ' · ' + order.number}</p>
    {status && <strong className="status-pill ticket-status"
      data-order-status={status}>{copy[statusNames[status]]}</strong>}
    {expired ? <p className="inline-error">{copy.expired}</p> : <>
      <div className="ticket-card">
        <img className="ticket-qr" width="220" height="220" alt="QR ticket" src={'/api/tickets/' + ticket.token + '/qr'} />
      </div>
      {!order && <p className="ticket-hint">{copy.scan}</p>}
      <p className="ticket-code">{copy.code} <strong>{ticket.code}</strong></p>
    </>}
    <TicketLines lines={order?.lines ?? ticket.lines} name={name} image={id => product(id)?.image}
      deductedText={quantity => quantity + ' ' + copy.deducted} />
    <div className="bill-total"><span>{copy.ticketTotal}</span><strong>{money(order?.total ?? ticket.total)}</strong></div>
    <button className="button button-dark full" type="button" onClick={edit} disabled={busy}>{copy[order ? 'newOrder' : 'edit']}</button>
    <p className="inline-error" role="alert">{error}</p>
  </div>;
}

function Menu() {
  const [lang, setLang] = useState(() => localStorage.getItem('modern-menu-language') === 'ar' ? 'ar' : 'fr');
  const [menu, setMenu] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [category, setCategory] = useState(restaurant.defaultCategory ?? 'all');
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState(() => {
    const saved = readStorage(localStorage, 'modern-menu-cart', []);
    return Array.isArray(saved) ? saved.filter(line => line && Array.isArray(line.extras) &&
      Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 30) : [];
  });
  const [ticket, setTicket] = useState(() => readStorage(sessionStorage, 'modern-menu-ticket', null));
  const [panel, setPanel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const [added, setAdded] = useState(null);
  const priorTicket = useRef(null);
  const requestId = useRef(null);
  const submitting = useRef(false);
  const copy = words[lang];
  const name = item => item[lang] ?? item.fr;
  const product = id => menu?.products.find(item => item.id === id);
  const room = lang === 'ar' ? menu?.table?.room.replace(/^Salle (\d+)$/, 'القاعة $1') : menu?.table?.room;
  const tableLabel = menu?.table?.active ? room + ' · ' + copy.table + ' ' + menu.table.label : copy.scanFirst;
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cart.reduce((sum, line) => {
    const item = product(line.itemId);
    return item ? sum + lineTotal(item, selectedExtras(item, line.extras), line.quantity) : sum;
  }, 0);
  const ticketLines = ticket ? ticket.order?.lines ?? ticket.lines ?? [] : null;
  const barCount = ticketLines ? ticketLines.reduce((sum, line) => sum + line.quantity, 0) : count;
  const barTotal = ticket ? ticket.order?.total ?? ticket.total : cartTotal;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(null), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  useLayoutEffect(() => {
    document.title = restaurant.name + ' · ' + copy.catalogue;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('modern-menu-language', lang);
  }, [lang]);
  useEffect(() => { localStorage.setItem('modern-menu-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    if (ticket) sessionStorage.setItem('modern-menu-ticket', JSON.stringify(ticket));
    else sessionStorage.removeItem('modern-menu-ticket');
  }, [ticket]);
  useEffect(() => {
    async function load() {
      const data = await api(menuUrl);
      let saved = readStorage(sessionStorage, 'modern-menu-ticket', null);
      if (saved && saved.tableId === undefined) {
        try { saved = await api('/api/tickets/' + saved.token); } catch {}
      }
      if (saved && data.table?.active && data.table.id !== saved.tableId) {
        priorTicket.current = saved.token;
        api('/api/tickets/' + saved.token + '/invalidate', {}).catch(() => {});
        saved = null;
      }
      if (saved && data.publicDemo) {
        // The demo restaurant behind this ticket may have been restarted or erased.
        try { await api('/api/tickets/' + saved.token); }
        catch (failure) { if (failure.status === 404) saved = null; }
      }
      setTicket(saved);
      setMenu(data);
      if (location.hash === '#ticket' && data.table?.active) {
        history.replaceState(null, '', location.pathname + location.search);
        open(saved ? 'ticket' : 'cart');
      }
    }
    load().catch(() => setLoadFailed(true));
  }, []);

  useEffect(() => {
    if (!menu || ticket || busy) return;
    let active = true;
    let loading = false;
    const refreshMenu = async () => {
      if (document.hidden || loading) return;
      loading = true;
      try {
        const next = await api(menuUrl);
        if (active && JSON.stringify(next) !== JSON.stringify(menu)) setMenu(next);
      } catch { /* Keep the last usable menu during a brief interruption. */ }
      finally { loading = false; }
    };
    const timer = setInterval(refreshMenu, 10000);
    document.addEventListener('visibilitychange', refreshMenu);
    window.addEventListener('focus', refreshMenu);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshMenu);
      window.removeEventListener('focus', refreshMenu);
    };
  }, [menu, ticket, busy]);

  const token = ticket?.token;
  const terminal = Boolean(ticket?.order?.paidAt || ticket?.order?.status === 'annulee');
  useEffect(() => {
    if (panel?.type !== 'ticket' || !token || busy || terminal) return;
    let active = true;
    let timer;
    async function refresh() {
      try {
        const latest = await api('/api/tickets/' + token);
        if (active) {
          setTicket(previous => previous?.token === token && JSON.stringify(previous) !== JSON.stringify(latest) ? latest : previous);
          setExpired(isExpired(latest));
        }
      } catch {
        setExpired(previous => active && !ticket?.order && ticket?.expiresAt <= Date.now() ? true : previous);
      }
      if (active) timer = setTimeout(refresh, 3500);
    }
    refresh();
    return () => { active = false; clearTimeout(timer); };
  }, [panel?.type, token, busy, terminal, ticket?.expiresAt, Boolean(ticket?.order)]);

  function open(type, item) {
    if (type === 'ticket' && ticket) setExpired(isExpired(ticket));
    setError('');
    setAdded(null);
    setPanel({ type, item });
  }

  function add(line) {
    setCart(lines => {
      if (!lines.some(existing => cartKey(existing) === cartKey(line))) return [...lines, line];
      return lines.map(existing => cartKey(existing) === cartKey(line) ?
        { ...existing, quantity: Math.min(30, existing.quantity + line.quantity) } : existing);
    });
    requestId.current = null;
    setPanel(null);
    setAdded(line);
  }

  function change(line, delta) {
    setCart(lines => lines.map(existing => cartKey(existing) === cartKey(line) ?
      { ...existing, quantity: Math.min(30, existing.quantity + delta) } : existing).filter(entry => entry.quantity > 0));
    requestId.current = null;
    setError('');
  }

  async function submit(operation) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try { await operation(); }
    catch (failure) { setError(failure.message); }
    finally { submitting.current = false; setBusy(false); }
  }

  function create() {
    submit(async () => {
      requestId.current ??= uid();
      let created;
      try {
        created = await api('/api/tickets', {
          table: tableToken, requestId: requestId.current,
          items: cart.map(line => ({...line, revision:line.revision ?? 0})), previousToken: priorTicket.current
        });
      } catch (failure) {
        if (failure.status !== 409) throw failure;
        setMenu(await api(menuUrl));
        setError(copy.changed);
        return;
      }
      requestId.current = null;
      priorTicket.current = null;
      setTicket(created);
      setExpired(isExpired(created));
      open('ticket');
    });
  }

  function edit() {
    submit(async () => {
      if (ticket.order) setCart([]);
      else if (!isExpired(ticket)) {
        const latest = await api('/api/tickets/' + ticket.token + '/invalidate', {});
        if (latest.order) { setTicket(latest); return; }
      }
      priorTicket.current = ticket.order ? null : ticket.token;
      requestId.current = null;
      setTicket(null);
      open('cart');
    });
  }

  function review() {
    const revised = new Map();
    for (const line of cart) {
      const item = product(line.itemId);
      if (!item?.available) continue;
      const next = { ...line, revision:item.revision, extras:selectedExtras(item, line.extras).map(extra => extra.id).sort() };
      const key = cartKey(next);
      next.quantity = Math.min(30, (revised.get(key)?.quantity ?? 0) + next.quantity);
      revised.set(key, next);
    }
    setCart([...revised.values()]);
    setError('');
    requestId.current = null;
  }

  const featured = menu?.products.filter(item => item.featured && item.image).sort((a,b) => rank(a.id) - rank(b.id)) ?? [];
  const showTicket = () => open(ticket ? 'ticket' : 'cart');
  const chooseDish = item => ticket ? showTicket() : open('product', item);
  const groups = [{ id: 'all', fr: words.fr.all, ar: words.ar.all }, ...(menu?.categories ?? [])];
  const needle = slug(query);
  const dishes = menu?.products.filter(item => needle ? slug(item.fr + ' ' + item.ar).includes(needle)
    : category === 'all' || item.category === category);
  const modalTitle = panel?.type === 'product' ? name(panel.item) : panel?.type === 'ticket' && ticket?.order ? copy.created : copy.ticket;
  return <>
    {menu?.publicDemo && <p className="demo-strip"><span>{copy.demoNote}</span><a href="/admin">{copy.demoStaff}</a></p>}
    <Masthead menu={menu} copy={copy} lang={lang} setLang={setLang} room={room}
      count={barCount} showTicket={showTicket} />
    <main id="accueil">
      <Featured dishes={featured} copy={copy} name={name} open={chooseDish} blocked={Boolean(panel)} />
      <section id="carte" className="catalogue" aria-labelledby="menu-title">
        <div className="catalogue-title">
          <h2 id="menu-title">{copy.catalogue}</h2>
          <label className="search"><SearchIcon />
            <input type="search" autoComplete="off" placeholder={copy.search} aria-label={copy.search} value={query}
              onChange={event => {
                setQuery(event.target.value);
                if (event.target.value) setCategory('all');
              }} />
          </label>
        </div>
        {menu && <Categories groups={groups} category={category} name={name} copy={copy}
          choose={id => { setCategory(id); setQuery(''); }} />}
        <DishGrid key={needle ? 'search' : category} ids={dishes?.map(item => item.id).join() ?? ''}>
          {dishes?.length ? dishes.map(item => <DishCard key={item.id} item={item} copy={copy}
            lang={lang} name={name} open={() => chooseDish(item)} />) :
            <p role="status" className="empty">{loadFailed ? copy.failed : menu ? copy.noResults : copy.loading}</p>}
        </DishGrid>
      </section>
    </main>
    <footer id="restaurant" className="menu-footer">
      <div className="footer-brand"><Wordmark /><p>{copy.location}</p></div>
      <div id="contact">{menu?.settings.hours && <p>{menu.settings.hours}</p>}
        {menu?.settings.phone && <a href={'tel:' + menu.settings.phone}>{copy.call}</a>}
        {menu?.settings.directions && <a href={menu.settings.directions}>{copy.directions}</a>}
        {menu?.settings.instagram && <a href={menu.settings.instagram}>Instagram</a>}
      </div>
      <a href="/admin">{copy.team}</a>
    </footer>
    {menu && (count > 0 || ticket) && <button className="mobile-ticket" id="mobile-ticket" type="button" onClick={showTicket}
      aria-label={copy.ticket + ' (' + barCount + ') · ' + money(barTotal)}>
      <span className="ticket-bar" aria-hidden="true">
        {added ? <CheckIcon size={24} /> : <BagIcon />}
        <span className="ticket-label">{added ? copy.added : copy.ticket}</span>
        {!added && <span className="count">({barCount})</span>}
        <span className="ticket-total" dir="ltr">{money(barTotal)}</span>
        <NextIcon />
      </span>
    </button>}
    <span className="sr-only" role="status">{added && copy.added + ' · ' + money(barTotal)}</span>
    <Dialog id="menu-dialog" title={modalTitle} open={Boolean(panel)} closeLabel={copy.close} onClose={() => { if (!submitting.current) setPanel(null); }}>
      {panel?.type === 'product' && <ProductForm key={panel.item.id} item={panel.item} lang={lang} copy={copy} name={name} onAdd={add} />}
      {panel?.type === 'cart' && <Cart cart={cart} product={product} menu={menu} tableLabel={tableLabel} copy={copy} name={name}
        close={() => setPanel(null)} change={change} create={create} review={review} busy={busy} error={error} />}
      {panel?.type === 'ticket' && ticket && <CustomerTicket ticket={ticket} copy={copy} name={name} product={product} expired={expired}
        error={error} busy={busy} edit={edit} />}
    </Dialog>
  </>;
}

enableTapMarkers();
createRoot(document.getElementById('menu-app')).render(<Menu />);
