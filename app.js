(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const DOCS = {
    'ELITE/SUB23': 'docs/ETAPA.pdf',
    'SUB23': 'docs/ETAPA_SUB23.pdf',
  };

  let resultados = [];
  let diplomas = [];

  // Diploma del participante: coincide por dorsal y por nombre dentro de la fila.
  function diplomaPara(r) {
    return diplomas.find((d) => d.dorsal === r.dorsal && norm(r.nombre_equipo).includes(norm(d.nombre))) || null;
  }

  function badgeEstado(estado) {
    const cls = estado === 'DNF' ? 'dnf' : estado === 'DNS' ? 'dns' : 'ok';
    return `<span class="badge ${cls}">${esc(estado)}</span>`;
  }

  function bloqueDiploma(r) {
    const d = diplomaPara(r);
    if (!d) return '<div class="sindip">Sin diploma en el PDF.</div>';
    const pos = d.posicion_en_etapa ? ` · Posición en la etapa: ${esc(d.posicion_en_etapa)}` : '';
    return `
      <div class="diploma">
        <div class="meta">Diploma virtual · Tiempo en el diploma: ${esc(d.tiempo)}${pos}</div>
        ${d.observacion ? `<div class="aviso">${esc(d.observacion)}</div>` : ''}
        <img src="${esc(d.imagen)}" alt="Diploma de ${esc(d.nombre)}" loading="lazy" draggable="false">
        <a class="btn" href="${esc(d.descarga)}" download>Descargar diploma (PDF)</a>
      </div>`;
  }

  function render() {
    const doc = document.getElementById('f-doc').value;
    const q = norm(document.getElementById('q').value.trim());
    const cat = document.getElementById('f-cat').value;
    const estado = document.getElementById('f-estado').value;

    document.getElementById('ver-pdf').href = DOCS[doc];
    document.getElementById('ver-pdf').textContent = doc === 'SUB23' ? 'Ver PDF original (ETAPA SUB23)' : 'Ver PDF original (ETAPA)';

    const base = resultados.filter((r) => r.clasificacion === doc);
    const filtrados = base.filter((r) =>
      (!cat || r.categoria === cat) &&
      (!estado || r.estado === estado) &&
      (!q || norm(r.nombre_equipo).includes(q) || String(r.dorsal) === q)
    );
    document.getElementById('count').textContent = `${filtrados.length} de ${base.length} registros`;

    const lista = document.getElementById('lista');
    if (!filtrados.length) { lista.innerHTML = '<li class="vacio">Sin resultados con esos filtros.</li>'; return; }
    lista.innerHTML = filtrados.map((r) => {
      const tiempo = r.diferencia ? `${esc(r.tiempo_o_diferencia)} · dif. ${esc(r.diferencia)}` : esc(r.tiempo_o_diferencia ?? '—');
      return `<li class="card">
        <div class="cabeza"><span class="nombre">${esc(r.nombre_equipo)}</span>${badgeEstado(r.estado)}</div>
        <div class="meta">Puesto ${esc(r.puesto ?? '—')} · Dorsal ${esc(r.dorsal)} · ${esc(r.categoria)}</div>
        <div class="meta">Vueltas: ${esc(r.vueltas ?? '—')} · Tiempo/diferencia: ${tiempo}</div>
        ${bloqueDiploma(r)}
      </li>`;
    }).join('');
  }

  ['q', 'f-doc', 'f-cat', 'f-estado'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', render);
  });

  Promise.all([
    fetch('data/resultados.json').then((r) => r.json()),
    fetch('data/diplomas.json').then((r) => r.json()),
  ]).then(([res, dip]) => {
    resultados = res.resultados;
    diplomas = dip;
    document.getElementById('evento').textContent = `${res.evento.nombre} · ${res.evento.distancia} total`;
    render();
  }).catch(() => {
    document.getElementById('lista').innerHTML = '<li class="vacio">No se pudieron cargar los datos.</li>';
  });
})();
