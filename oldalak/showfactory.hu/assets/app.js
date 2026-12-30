// Videó: csak kattintásra tölt be külső szerverről (Vimeo), előtte nincs külső kapcsolat.
document.querySelectorAll('.monitor[data-video]').forEach((box) => {
  const id = box.dataset.video;
  const btn = box.querySelector('.play');
  if (!id || !btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://player.vimeo.com/video/${encodeURIComponent(id)}?dnt=1&autoplay=1`;
    f.title = box.dataset.title || 'Videó';
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.loading = 'lazy';
    box.querySelector('.monitor__screen').replaceChildren(f);
  });
});

// Ajánlatkérő űrlap: ha van végpont, oda küldi JSON-ként; ha nincs, levelet nyit a kapcsolati e-mail-címre.
const form = document.getElementById('ajanlat');
if (form) {
  const msg = form.querySelector('.form__msg');
  const say = (text, kind) => { msg.textContent = text; msg.className = 'form__msg ' + (kind || ''); };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(form));
    delete data.consent;
    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say(form.dataset.ok, 'is-ok');
      } catch { say(form.dataset.err, 'is-err'); }
      return;
    }
    const to = form.dataset.mailto;
    if (!to) { say(form.dataset.noendpoint, 'is-err'); return; }
    const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:${to}?subject=${encodeURIComponent('Ajánlatkérés')}&body=${encodeURIComponent(body)}`;
    say(form.dataset.noendpoint, 'is-ok');
  });
}

// „Legyek próbapartner”: előre beírja az űrlapba, miről van szó.
document.getElementById('proba')?.addEventListener('click', () => {
  const t = form?.elements.message;
  if (t && !t.value) t.value = 'A Bemutatlak program próbapartnere szeretnék lenni.';
});
