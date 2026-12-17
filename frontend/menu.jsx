import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import catalog from '../server/catalog.json';
import restaurant from '../server/restaurant.json';
import {
  api, Dialog, DishThumbnail, enableTapMarkers, money, orderStatus, prefersReducedMotion, readStorage, TicketLines, Toast, uid, useNotice
} from './shared.jsx';

const words = {
  fr: {
    navMenu:'La carte', ticket:'Mon ticket', hero:restaurant.hero.fr,
    intro:restaurant.intro.fr,
    browse:'Voir la carte', catalogue:'La carte', location:restaurant.location.fr, team:'Espace équipe',
    featured:restaurant.featuredTitle.fr,
    search:'Rechercher un plat', unavailable:'Épuisé', add:'Ajouter', empty:'Votre ticket est vide.', all:'Tout',
    noResults:'Aucun plat ne correspond à cette recherche.', table:'Table', scanFirst:'Scannez le QR de votre table pour créer un ticket.',
    create:'Créer mon ticket', ticketTotal:'Total', choices:'Suppléments', quantity:'Quantité', close:'Fermer',
    decrease:'Diminuer la quantité', increase:'Augmenter la quantité', categories:'Catégories',
    scan:'Montrez ce QR à l’équipe de salle pour vérifier et confirmer la commande.', created:'Commande prise en charge',
    edit:'Modifier mon ticket', newOrder:'Nouvelle commande', remove:'Retirer', expired:'Ce ticket a expiré ou a été remplacé.',
    demoTable:'Essayer la table 01', call:'Appeler', directions:'Itinéraire', added:'Article ajouté au ticket.', code:'Code de secours',
    failed:'La carte est momentanément indisponible.', loading:'Chargement de la carte…', preparing:'En préparation', partialReady:'Partiellement prête',
    ready:'Prête', partialServed:'Partiellement servie', served:'Servie', cancelled:'Annulée', paid:'Encaissée', deducted:'non reçu(s)'
  },
  ar: {
    navMenu:'القائمة', ticket:'طلبي', hero:restaurant.hero.ar,
    intro:restaurant.intro.ar,
    browse:'عرض القائمة', catalogue:'القائمة', location:restaurant.location.ar, team:'فضاء الفريق',
    featured:restaurant.featuredTitle.ar,
    search:'ابحث عن طبق', unavailable:'نفد', add:'أضف', empty:'تذكرتك فارغة.', all:'الكل',
    noResults:'لم نجد طبقاً مطابقاً.', table:'الطاولة', scanFirst:'امسح رمز طاولتك لإنشاء تذكرة.',
    create:'أنشئ تذكرتي', ticketTotal:'المجموع', choices:'إضافات', quantity:'الكمية', close:'إغلاق',
    decrease:'قلّل الكمية', increase:'زد الكمية', categories:'الفئات',
    scan:'اعرض هذا الرمز على فريق الصالة لمراجعة الطلب وتأكيده.', created:'تم استلام الطلب',
    edit:'عدّل تذكرتي', newOrder:'طلب جديد', remove:'احذف', expired:'انتهت صلاحية التذكرة أو تم استبدالها.',
    demoTable:'جرّب الطاولة 01', call:'اتصل', directions:'الاتجاهات', added:'تمت إضافة الطبق.', code:'الرمز البديل',
    failed:'القائمة غير متاحة مؤقتًا.', loading:'جارٍ تحميل القائمة…', preparing:'قيد التحضير', partialReady:'جاهز جزئيًا',
    ready:'جاهز', partialServed:'تم التقديم جزئيًا', served:'تم التقديم', cancelled:'ملغى', paid:'تم الدفع', deducted:'لم تُقدّم'
  }
};

const tableToken = new URLSearchParams(location.search).get('table');
const featuredIds = restaurant.featured;
const staticFeatured = featuredIds.map(id => catalog.products.find(item => item.id === id)).filter(item => item?.image);
document.title = restaurant.name + ' · La carte';
const statusNames = {
  preparation: 'preparing', partiellement_prete: 'partialReady', prete: 'ready', partiellement_servie: 'partialServed',
  servie: 'served', annulee: 'cancelled', paid: 'paid'
};
const liveStatuses = new Set(['preparation', 'partiellement_prete']);
const slug = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[أإآ]/g, 'ا').trim();
const cartKey = line => line.itemId + ':' + line.extras.join(',');
const selectedExtras = (item, ids) => item.extras.filter(extra => ids.includes(extra.id));
const lineTotal = (item, extras, quantity) => quantity * (item.price + extras.reduce((sum, extra) => sum + extra.price, 0));
const canReveal = typeof IntersectionObserver === 'function' && !prefersReducedMotion();
const SLIDE_MS = 4000;

function Icon({ size = 20, children }) {
  return <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
}
const PlusIcon = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>;
const SearchIcon = () => <Icon size={19}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></Icon>;
const ArrowIcon = () => <Icon size={18}><path d="M12 5v14M6.5 13.5 12 19l5.5-5.5" /></Icon>;
const BagIcon = () => <Icon size={21}><path d="M5.5 8.5h13l-1.1 11h-10.8z" /><path d="M9 8.5a3 3 0 0 1 6 0" /></Icon>;
const CheckIcon = ({ size }) => <Icon size={size}><path className="check-path" pathLength="26" d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;

function Featured({ dishes, copy, name }) {
  const section = useRef(null);
  const [turn, setTurn] = useState(0);
  const [inView, setInView] = useState(true);
  const [canAnimate, setCanAnimate] = useState(false);
  const count = dishes.length;
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setCanAnimate(!motion.matches && !document.hidden);
    sync();
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(section.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  useEffect(() => {
    for (const dish of dishes) new Image().src = dish.image;
  }, [dishes.map(dish => dish.id).join()]);
  useEffect(() => {
    if (!canAnimate || !inView || count < 2) return;
    const timer = setInterval(() => setTurn(previous => previous + 1), SLIDE_MS);
    return () => clearInterval(timer);
  }, [canAnimate, inView, count]);

  const dishAt = position => dishes[((position % count) + count) % count];
  const dish = dishAt(turn);
  const slots = turn > 0 ? [turn - 1, turn] : [turn];
  return <section className="hero-plate" id="featured-carousel" ref={section} aria-label={copy.featured}
    data-paused={!inView || !canAnimate ? '' : undefined}>
    <p className="featured-eyebrow">{copy.featured}</p>
    <div className="plate-stage" aria-hidden="true" dir="ltr">
      <div className="plate-glow" />
      <svg className="plate-rim" viewBox="0 0 100 100">
        <circle className="rim-line" cx="50" cy="50" r="45.5" />
        <circle className="rim-dash" cx="50" cy="50" r="49" pathLength="360" />
      </svg>
      {slots.map(position => {
        const current = position === turn;
        const item = dishAt(position);
        return <div key={position} className={'plate-slot ' + (current ? 'rolling-in' + (position === 0 ? ' first' : '') : 'rolling-out')}>
          <div className="plate-spin">
            <img src={item.image} alt="" draggable={false} width="560" height="560" decoding="async"
              fetchPriority={position === 0 ? 'high' : undefined} />
          </div>
        </div>;
      })}
    </div>
    <div className="featured-caption" key={turn}>
      <strong className="featured-name">{name(dish)}</strong>
      <span className="featured-price" dir="ltr">{money(dish.price)}</span>
    </div>
  </section>;
}

function Marquee() {
  const group = copyIndex => <div className="marquee-group" key={copyIndex}>
    {catalog.categories.map(item => <Fragment key={item.id}>
      <span>{item.fr}</span><i className="plate-dot" />
      <span lang="ar" dir="rtl">{item.ar}</span><i className="plate-dot" />
    </Fragment>)}
  </div>;
  return <div className="marquee" aria-hidden="true" dir="ltr"><div className="marquee-track">{group(0)}{group(1)}</div></div>;
}

function Categories({ groups, category, choose, name, label }) {
  const nav = useRef(null);
  const track = useRef(null);
  const [box, setBox] = useState(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const element = track.current;
    const measure = () => {
      const button = element.querySelector('[aria-pressed="true"]');
      if (!button) return setBox(null);
      const outer = element.getBoundingClientRect();
      const inner = button.getBoundingClientRect();
      setBox({
        x: inner.left - outer.left - element.clientLeft + element.scrollLeft,
        y: inner.top - outer.top - element.clientTop + element.scrollTop,
        width: inner.width, height: inner.height
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.querySelectorAll('button').forEach(button => observer.observe(button));
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [category, groups.length]);
  useEffect(() => {
    if (!box || ready) return;
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, [box, ready]);

  function select(event, id) {
    const button = event.currentTarget;
    const smooth = prefersReducedMotion() ? 'auto' : 'smooth';
    const bar = nav.current.getBoundingClientRect();
    const grid = document.getElementById('dish-grid');
    const stuck = bar.top <= parseFloat(getComputedStyle(nav.current).top) + 1;
    if (stuck && grid && grid.getBoundingClientRect().top < bar.bottom) grid.scrollIntoView({ block: 'start', behavior: 'auto' });
    button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: smooth });
    choose(id);
  }

  return <nav className="categories" aria-label={label} ref={nav}>
    <div className={'category-track' + (box ? ' has-indicator' : '') + (ready ? ' ready' : '')} ref={track}>
      <span className="category-indicator" aria-hidden="true"
        style={box ? { width: box.width, height: box.height, transform: 'translate(' + box.x + 'px,' + box.y + 'px)' } : undefined} />
      {groups.map(group => <button type="button" className={'category' + (category === group.id ? ' selected' : '')}
        aria-pressed={category === group.id} onClick={event => select(event, group.id)} key={group.id}>{name(group)}</button>)}
    </div>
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
      {item.image ? <img src={item.image} loading="lazy" decoding="async" alt="" width="280" height="280" />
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
    {item.image && <div className="detail-photo"><img src={item.image} alt="" width="260" height="260" /></div>}
    <div className="detail-meta"><span lang={secondary}>{item[secondary]}</span><strong dir="ltr">{money(item.price)}</strong></div>
    <form className="dialog-body" onSubmit={event => {
      event.preventDefault();
      onAdd({ itemId: item.id, quantity: count, extras: [...extras].sort() });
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
      <button className="button button-red full add-to-ticket" type="submit">{copy.add} · <bdi>{money(lineTotal(item, selectedExtras(item, extras), count))}</bdi></button>
    </form>
  </>;
}

function Cart({ cart, product, table, tableLabel, copy, name, change, create, busy, error }) {
  const rows = cart.filter(line => product(line.itemId)).map(line => {
    const item = product(line.itemId);
    const extras = selectedExtras(item, line.extras);
    return { line, item, extras, total: lineTotal(item, extras, line.quantity) };
  });
  return <div className="dialog-body">
    <p className="muted">{tableLabel}</p>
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
    <button className="button button-red full create-ticket" type="button" onClick={create} disabled={!table?.active || !rows.length || busy}>{copy.create}</button>
    <p role="alert" className="inline-error">{error}</p>
  </div>;
}

const isExpired = ticket => !ticket.order && (ticket.replaced || ticket.expiresAt <= Date.now());

function CustomerTicket({ ticket, copy, name, product, edit, busy, expired, error }) {
  const { order } = ticket;
  const status = order && orderStatus(order);
  return <div className="dialog-body ticket-body">
    {order && <div className="ticket-confirmed" key={order.number}><span className="confirm-mark"><CheckIcon size={34} /></span></div>}
    <p className="ticket-ref">{copy.table} {ticket.tableLabel}{order && ' · ' + order.number}</p>
    {status && <strong className={'status-pill ticket-status' + (liveStatuses.has(status) ? ' live' : '')}
      data-order-status={status}>{copy[statusNames[status]]}</strong>}
    {expired ? <p className="inline-error">{copy.expired}</p> : <>
      <div className="ticket-card">
        <img className="ticket-qr" width="220" height="220" alt="QR ticket" src={'/api/tickets/' + ticket.token + '/qr'} />
        {!order && <span className="ticket-check" aria-hidden="true"><CheckIcon size={22} /></span>}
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

// A copy of the plate flies from the dish sheet into the ticket bar. The bar may only render on
// this add, so the target is measured two frames later, from layout offsets that ignore its slide-in.
function flyToTicket(source) {
  const from = source.getBoundingClientRect();
  if (!from.width) return Promise.resolve();
  const flyer = document.createElement('div');
  flyer.className = 'flying-plate';
  flyer.setAttribute('aria-hidden', 'true');
  Object.assign(flyer.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  const image = document.createElement('img');
  image.alt = '';
  image.src = source.currentSrc || source.src;
  flyer.append(image);
  document.body.append(flyer);
  return new Promise(resolve => {
    const done = () => { flyer.remove(); resolve(); };
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const button = document.getElementById('mobile-ticket');
      const bar = button?.querySelector('.ticket-bar');
      const badge = bar?.querySelector('.count');
      if (!badge) return done();
      const box = button.getBoundingClientRect();
      const dx = box.left + bar.offsetLeft + badge.offsetLeft + badge.offsetWidth / 2 - (from.left + from.width / 2);
      const dy = box.top + bar.offsetTop + badge.offsetTop + badge.offsetHeight / 2 - (from.top + from.height / 2);
      const scale = Math.max(badge.offsetHeight * 1.4 / from.width, .08);
      const lift = Math.max(36, Math.min(110, from.height * .5));
      const duration = 780;
      flyer.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + dx + 'px)' }],
        { duration, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
      image.animate([
        { transform: 'translateY(0) scale(1) rotate(0deg)', easing: 'cubic-bezier(.2,.8,.4,1)' },
        { transform: 'translateY(' + -lift + 'px) scale(.78) rotate(150deg)', offset: .3, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: 'translateY(' + dy + 'px) scale(' + scale + ') rotate(420deg)' }
      ], { duration, fill: 'forwards' }).finished.then(done, done);
    }));
  });
}

function bumpTicket() {
  document.querySelector('#mobile-ticket .ticket-bar')?.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(.98)' }, { transform: 'scale(1)' }],
    { duration: 480, easing: 'ease-out' }
  );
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
  const [inFlight, setInFlight] = useState(null);
  const [message, notify] = useNotice();
  const priorTicket = useRef(null);
  const requestId = useRef(null);
  const submitting = useRef(false);
  const copy = words[lang];
  const name = item => item[lang] ?? item.fr;
  const product = id => menu?.products.find(item => item.id === id);
  const tableLabel = menu?.table?.active ? menu.table.room + ' · ' + copy.table + ' ' + menu.table.label : copy.scanFirst;
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cart.reduce((sum, line) => {
    const item = product(line.itemId);
    return item ? sum + lineTotal(item, selectedExtras(item, line.extras), line.quantity) : sum;
  }, 0);
  const ticketLines = ticket ? ticket.order?.lines ?? ticket.lines ?? [] : null;
  const barCount = inFlight?.count ?? (ticketLines ? ticketLines.reduce((sum, line) => sum + line.quantity, 0) : count);
  const barTotal = inFlight?.total ?? (ticket ? ticket.order?.total ?? ticket.total : cartTotal);

  useEffect(() => {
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
      const data = await api('/api/menu' + (tableToken ? '?table=' + encodeURIComponent(tableToken) : ''));
      let saved = readStorage(sessionStorage, 'modern-menu-ticket', null);
      if (saved && saved.tableId === undefined) {
        try { saved = await api('/api/tickets/' + saved.token); } catch {}
      }
      if (saved && data.table?.active && data.table.id !== saved.tableId) {
        priorTicket.current = saved.token;
        api('/api/tickets/' + saved.token + '/invalidate', {}).catch(() => {});
        saved = null;
      }
      setTicket(saved);
      setCart(lines => lines.filter(line => data.products.some(item => item.id === line.itemId)));
      setMenu(data);
    }
    load().catch(() => setLoadFailed(true));
  }, []);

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
    setPanel({ type, item });
  }

  function add(line) {
    const source = document.querySelector('#menu-dialog .detail-photo img');
    const fly = Boolean(source) && !prefersReducedMotion();
    if (fly) setInFlight({ count: barCount, total: barTotal });
    setCart(lines => {
      if (!lines.some(existing => cartKey(existing) === cartKey(line))) return [...lines, line];
      return lines.map(existing => cartKey(existing) === cartKey(line) ?
        { ...existing, quantity: Math.min(30, existing.quantity + line.quantity) } : existing);
    });
    requestId.current = null;
    setPanel(null);
    notify(copy.added);
    if (fly) flyToTicket(source).then(() => {
      setInFlight(null);
      bumpTicket();
    });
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
      const created = await api('/api/tickets', {
        table: tableToken, requestId: requestId.current, items: cart, previousToken: priorTicket.current
      });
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

  const featured = featuredIds.map(product).filter(item => item?.image);
  const groups = [{ id: 'all', fr: words.fr.all, ar: words.ar.all }, ...(menu?.categories ?? [])];
  const needle = slug(query);
  const dishes = menu?.products.filter(item => needle ? slug(item.fr + ' ' + item.ar).includes(needle)
    : category === 'all' || item.category === category);
  const modalTitle = panel?.type === 'product' ? name(panel.item) : panel?.type === 'ticket' && ticket?.order ? copy.created : copy.ticket;
  return <>
    <header className="menu-header">
      <a className="brand" href="#accueil" aria-label={restaurant.name}><img src={restaurant.logo} alt="" width="40" height="40" /><span>{restaurant.name}</span></a>
      <nav className="menu-nav" aria-label={copy.navMenu}><a href="#carte">{copy.navMenu}</a></nav>
      <div className="header-controls"><button className="lang-switch" type="button" lang={lang === 'fr' ? 'ar' : 'fr'}
        onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}>{lang === 'fr' ? 'العربية' : 'Français'}</button></div>
    </header>
    <main id="accueil">
      <section className="menu-hero">
        <div className="hero-copy">
          <p className="hero-ar" lang="ar" dir="rtl">{restaurant.nameAr}</p>
          <h1 key={lang}>{copy.hero.map((line, index) => <span className="hero-line" key={index}>
            <span style={{ '--line': index }}>{line}</span>
          </span>)}</h1>
          <p className="hero-description" key={'intro-' + lang}>{copy.intro}</p>
          <div className="hero-actions">
            <a className="button button-red hero-cta" href="#carte">{copy.browse}<ArrowIcon /></a>
            {menu && (menu.demoTable ? <a className="demo-link" href={'/?table=' + menu.demoTable}>{copy.demoTable}</a>
              : <span className="hero-table">{tableLabel}</span>)}
          </div>
        </div>
        <Featured dishes={featured.length ? featured : staticFeatured} copy={copy} name={name} />
      </section>
      <Marquee />
      <section id="carte" className="catalogue">
        <div className="catalogue-title">
          <div><h2>{copy.catalogue}</h2>{menu && <p className={menu.table?.active ? 'table-ready' : undefined}>{tableLabel}</p>}</div>
          <label className="search"><SearchIcon />
            <input type="search" autoComplete="off" placeholder={copy.search} aria-label={copy.search} value={query}
              onChange={event => {
                setQuery(event.target.value);
                if (event.target.value) setCategory('all');
              }} />
          </label>
        </div>
        {menu && <Categories groups={groups} category={category} name={name} label={copy.categories}
          choose={id => { setCategory(id); setQuery(''); }} />}
        <DishGrid key={needle ? 'search' : category} ids={dishes?.map(item => item.id).join() ?? ''}>
          {dishes?.length ? dishes.map(item => <DishCard key={item.id} item={item} copy={copy}
            lang={lang} name={name} open={() => ticket ? open('ticket') : open('product', item)} />) :
            <p role="status" className="empty">{loadFailed ? copy.failed : menu ? copy.noResults : copy.loading}</p>}
        </DishGrid>
      </section>
    </main>
    <footer id="restaurant" className="menu-footer">
      <div className="footer-brand"><img src={restaurant.logo} alt="" width="52" height="52" />
        <div><h2>{restaurant.name}</h2><p>{copy.location}</p></div>
      </div>
      <div id="contact">{menu?.settings.hours && <p>{menu.settings.hours}</p>}
        {menu?.settings.phone && <a href={'tel:' + menu.settings.phone}>{copy.call}</a>}
        {menu?.settings.directions && <a href={menu.settings.directions}>{copy.directions}</a>}
        {menu?.settings.instagram && <a href={menu.settings.instagram}>Instagram</a>}
      </div>
      <a href="/admin">{copy.team}</a>
    </footer>
    {menu && (count > 0 || ticket) && <button className="mobile-ticket" id="mobile-ticket" type="button" onClick={() => open(ticket ? 'ticket' : 'cart')}>
      <span className="ticket-bar">
        <BagIcon /><span className="ticket-label">{copy.ticket}</span>
        <span className="count" key={'count-' + barCount}>{barCount}</span>
        <span className="ticket-total" key={'total-' + barTotal} dir="ltr">{money(barTotal)}</span>
      </span>
    </button>}
    <Dialog id="menu-dialog" title={modalTitle} open={Boolean(panel)} closeLabel={copy.close} onClose={() => { if (!submitting.current) setPanel(null); }}>
      {panel?.type === 'product' && <ProductForm key={panel.item.id} item={panel.item} lang={lang} copy={copy} name={name} onAdd={add} />}
      {panel?.type === 'cart' && <Cart cart={cart} product={product} table={menu.table} tableLabel={tableLabel} copy={copy} name={name}
        change={change} create={create} busy={busy} error={error} />}
      {panel?.type === 'ticket' && ticket && <CustomerTicket ticket={ticket} copy={copy} name={name} product={product} expired={expired}
        error={error} busy={busy} edit={edit} />}
    </Dialog>
    <Toast message={message} />
  </>;
}

enableTapMarkers();
createRoot(document.getElementById('menu-app')).render(<Menu />);
