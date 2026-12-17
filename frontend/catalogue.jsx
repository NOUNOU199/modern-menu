import { useState } from 'react';
import { dishPhoto, DishThumbnail, money, uid } from './shared.jsx';

const fold = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();

export function Catalogue({ snapshot, edit, manage, busy }) {
  const { catalogue, categories } = snapshot;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [archive, setArchive] = useState(false);
  const archived = catalogue.filter(item => item.archived).length;
  const unavailable = catalogue.filter(item => !item.archived && !item.available).length;
  const needle = fold(query);
  const groups = categories.filter(group => !category || group.id === category).map(group => ({
    ...group, items: catalogue.filter(item => item.category === group.id && item.archived === archive &&
      (!needle || fold(item.fr + ' ' + item.ar).includes(needle)))
  })).filter(group => group.items.length);
  return <>
    <header className="admin-heading"><div><h1>La carte</h1>
      <p>{catalogue.length - archived} à la carte · {unavailable} épuisé{unavailable > 1 ? 's' : ''}</p>
    </div><button className="button button-dark" onClick={() => edit()} disabled={busy}>+ Ajouter un plat</button></header>
    <div className="catalogue-tools">
      <input type="search" placeholder="Rechercher" aria-label="Rechercher un plat" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="Catégorie" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">Toute la carte</option>
        {categories.map(group => <option value={group.id} key={group.id}>{group.fr}</option>)}
      </select>
      {(archived > 0 || archive) && <button type="button" className="text-button" onClick={() => {setArchive(!archive); setQuery(''); setCategory('');}}>
        {archive ? 'Retour à la carte' : 'Archives (' + archived + ')'}
      </button>}
    </div>
    {archive && <p className="muted">Les plats archivés sont masqués sur la carte. Les ventes passées restent dans vos statistiques.</p>}
    {!groups.length && <p className="empty" role="status">{archive ? 'Aucun plat archivé.' : 'Aucun plat trouvé.'}</p>}
    {groups.map(group => <section key={group.id} className="catalogue-group">
      <h2>{group.fr}</h2>
      {group.items.map(item => <div className="editor-row" key={item.id} data-item={item.id}>
        <button type="button" className="editor-link" aria-label={'Modifier ' + item.fr} onClick={() => edit(item)} disabled={busy}>
          <DishThumbnail src={item.image} />
          <span><strong>{item.fr}</strong><small lang="ar" dir="rtl">{item.ar}</small></span>
          <span className="editor-price">{money(item.price)}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M4 16 16.5 3.5a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
        {archive ? <button className="text-button" type="button" disabled={busy} onClick={() => manage({
          action:'archive', itemId:item.id, revision:item.revision, archived:false
        })}>Restaurer</button> : <button type="button" className="stock-switch" role="switch" aria-checked={item.available}
          aria-label={'Disponible · ' + item.fr} disabled={busy}
          onClick={() => manage({ action:'stock', itemId:item.id, revision:item.revision, available:!item.available })}>
          <span aria-hidden="true"/>{item.available ? 'Disponible' : 'Épuisé'}
        </button>}
      </div>)}
    </section>)}
  </>;
}

// Keep the original on the phone and send a resized JPEG without camera metadata.
async function preparePhoto(file) {
  if (file.size > 25 * 1024 * 1024) throw new Error('Choisissez une photo de moins de 25 Mo.');
  let image;
  try {
    image = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#faf8f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [.88, .77, .63, .48]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.startsWith('data:image/jpeg;base64,') && data.length <= 1200000) return data;
    }
  } catch {
    throw new Error('Photo illisible. Choisissez une image JPEG, PNG ou WebP.');
  } finally {
    image?.close();
  }
  throw new Error('Photo trop volumineuse. Choisissez une autre image.');
}

export function DishForm({ item, categories, save, busy, error }) {
  const [extras, setExtras] = useState(() => (item?.extras ?? []).map(extra => ({...extra, key:extra.id})));
  const [photo, setPhoto] = useState();
  const [converting, setConverting] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [featured, setFeatured] = useState(item?.featured ?? false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const preview = photo === undefined && item?.image ? dishPhoto(item.image) : photo;
  async function selectPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    setPhotoError('');
    setConverting(true);
    try { setPhoto(await preparePhoto(file)); }
    catch (failure) { setPhotoError(failure.message); }
    finally { setConverting(false); }
  }
  function submit(event) {
    event.preventDefault();
    if (busy || converting) return;
    const form = new FormData(event.currentTarget);
    save({
      action:'dish', itemId:item?.id, revision:item?.revision, fr:form.get('fr'), ar:form.get('ar'),
      price:Number(form.get('price')), category:form.get('category'), available:form.has('available'), featured, photo,
      extras:extras.map(({id, key}) => ({
        id, fr:form.get('fr-' + key), ar:form.get('ar-' + key), price:Number(form.get('price-' + key))
      }))
    });
  }
  return <form className="dish-form" onSubmit={submit}>
    <div className="photo-picker">
      {preview && <img src={preview} alt="Aperçu du plat" />}
      <label className="button button-light">{converting ? 'Préparation…' : preview ? 'Changer la photo' : 'Choisir une photo'}
        <input aria-label="Photo du plat" type="file" accept="image/*" disabled={busy || converting} onChange={selectPhoto} />
      </label>
      {preview && <button type="button" className="text-button" disabled={busy || converting} onClick={() => {
        setPhoto(null); setFeatured(false); setPhotoError('');
      }}>Retirer</button>}
    </div>
    {photoError && <p role="alert" className="inline-error">{photoError}</p>}
    <label>Nom en français<input name="fr" required maxLength="90" defaultValue={item?.fr} /></label>
    <label>Nom en arabe<input name="ar" lang="ar" dir="rtl" required maxLength="90" defaultValue={item?.ar} /></label>
    <div className="dish-fields">
      <label>Prix (DA)<input type="number" inputMode="numeric" name="price" min="1" max="999999" required defaultValue={item?.price} /></label>
      <label>Catégorie<select name="category" defaultValue={item?.category} required>
        {categories.map(group => <option key={group.id} value={group.id}>{group.fr}</option>)}
      </select></label>
    </div>
    <div className="dish-options">
      <label><input type="checkbox" name="available" defaultChecked={item?.available ?? true} />Disponible</label>
      <label title={!preview ? 'Une photo est nécessaire' : undefined}><input type="checkbox" checked={featured}
        disabled={!preview} onChange={e => setFeatured(e.target.checked)} />Choix du chef</label>
    </div>
    <fieldset><legend>Suppléments</legend>
      {extras.map(extra => <div key={extra.key} className="extra-entry">
        <input name={'fr-' + extra.key} defaultValue={extra.fr} maxLength="65" required placeholder="Français" aria-label="Supplément en français" />
        <input name={'ar-' + extra.key} defaultValue={extra.ar} maxLength="65" required placeholder="العربية" lang="ar" dir="rtl" aria-label="Supplément en arabe" />
        <input name={'price-' + extra.key} defaultValue={extra.price} required placeholder="DA" type="number" min="0" max="999999" inputMode="numeric" aria-label="Prix du supplément en DA" />
        <button type="button" className="icon-close" aria-label="Retirer ce supplément" onClick={() => setExtras(extras.filter(e => e.key !== extra.key))}>×</button>
      </div>)}
      {extras.length < 20 && <button className="text-button" type="button" onClick={() => setExtras([...extras,{ key:uid() }])}>+ Ajouter un supplément</button>}
    </fieldset>
    {item && !item.archived && <div className="archive-row">
      {confirmArchive ? <>
        <p>Masquer ce plat sur la carte ? Vous pourrez le restaurer depuis les archives.</p>
        <button type="button" className="text-button" disabled={busy} onClick={() => save({
          action:'archive', itemId:item.id, revision:item.revision, archived:true
        })}>Confirmer l’archivage</button>
        <button type="button" className="text-button" onClick={() => setConfirmArchive(false)}>Annuler</button>
      </> : <button type="button" className="text-button" onClick={() => setConfirmArchive(true)}>Archiver le plat</button>}
    </div>}
    <div className="dish-save">
      {error && <p className="inline-error" role="alert">{error}</p>}
      <button className="button button-dark full" type="submit" disabled={busy || converting || confirmArchive}>
        {busy ? 'Enregistrement…' : item ? 'Enregistrer' : 'Ajouter à la carte'}
      </button>
    </div>
  </form>;
}
