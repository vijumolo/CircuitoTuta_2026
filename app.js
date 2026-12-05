(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  let resultados = [];
  let diplomas = [];
  let validacion = null;

  const fuenteUrl = { 'ETAPA.pdf': 'docs/ETAPA.pdf', 'ETAPA_SUB23.pdf': 'docs/ETAPA_SUB23.pdf' };

  function badgeEstado(estado) {
    const cls = estado === 'DNF' ? 'dnf' : estado === 'DNS' ? 'dns' : 'ok';
    return `<span class="badge ${cls}">${esc(estado)}</span>`;
  }

  function renderResultados() {
    const q = norm(document.getElementById('q-res').value.trim());
    const clasif = document.getElementById('f-clasif').value;
    const cat = document.getElementById('f-cat-res').value;
    const estado = document.getElementById('f-estado').value;
    const filtrados = resultados.filter((r) =>
      (!clasif || r.clasificacion === clasif) &&
      (!cat || r.categoria === cat) &&
      (!estado || r.estado === estado) &&
      (!q || norm(r.nombre_equipo).includes(q) || String(r.dorsal) === q || norm(r.categoria).includes(q) || norm(r.clasificacion).includes(q))
    );
    document.getElementById('count-res').textContent = `${filtrados.length} de ${resultados.length} registros`;
    const lista = document.getElementById('lista-res');
    if (!filtrados.length) { lista.innerHTML = '<li class="vacio">Sin resultados con esos filtros.</li>'; return; }
    lista.innerHTML = filtrados.map((r) => {
      const puesto = r.puesto ?? '—';
      const tiempo = r.diferencia ? `${esc(r.tiempo_o_diferencia)} · dif. ${esc(r.diferencia)}` : esc(r.tiempo_o_diferencia ?? '—');
      const vueltas = r.vueltas ?? '—';
      return `<li class="card">
        <div class="cabeza"><span class="nombre">${esc(r.nombre_equipo)}</span>${badgeEstado(r.estado)}</div>
        <div class="meta">Puesto ${esc(puesto)} · Dorsal ${esc(r.dorsal)} · ${esc(r.categoria)} · ${esc(r.clasificacion)}</div>
        <div class="meta">Vueltas: ${esc(vueltas)} · Tiempo/diferencia: ${tiempo}</div>
        <a class="enlace" href="${fuenteUrl[r.fuente]}#page=${r.pagina}" target="_blank" rel="noopener">Ver evidencia en el PDF (página ${r.pagina})</a>
      </li>`;
    }).join('');
  }

  function renderDiplomas() {
    const q = norm(document.getElementById('q-dip').value.trim());
    const cat = document.getElementById('f-cat-dip').value;
    const filtrados = diplomas.filter((d) =>
      (!cat || d.categoria === cat) &&
      (!q || norm(d.nombre).includes(q) || String(d.dorsal) === q || norm(d.equipo).includes(q))
    );
    document.getElementById('count-dip').textContent = `${filtrados.length} de ${diplomas.length} diplomas`;
    const lista = document.getElementById('lista-dip');
    if (!filtrados.length) { lista.innerHTML = '<li class="vacio">Sin diplomas con esos filtros.</li>'; return; }
    lista.innerHTML = filtrados.map((d) => `
      <li class="card">
        <div class="cabeza"><span class="nombre">${esc(d.nombre)}</span><span class="badge">${esc(d.categoria)}</span></div>
        <div class="meta">Dorsal ${esc(d.dorsal)}${d.equipo ? ' · ' + esc(d.equipo) : ''}</div>
        <div class="meta">Tiempo en el diploma: ${esc(d.tiempo)}${d.posicion_en_etapa ? ' · Posición en la etapa: ' + esc(d.posicion_en_etapa) : ''}</div>
        ${d.observacion ? `<div class="aviso">${esc(d.observacion)}</div>` : ''}
        <a class="enlace" href="docs/DIPLOMAS.pdf#page=${d.pagina}" target="_blank" rel="noopener">Ver diploma original (página ${d.pagina})</a>
      </li>`).join('');
    if (validacion && cat === '' && !q) {
      lista.insertAdjacentHTML('beforeend', `<li class="aviso">Filas de la clasificación sin diploma en el PDF: ${validacion.filas_sin_diploma.map((f) => `Dorsal ${esc(f.dorsal)} (${esc(f.estado)})`).join(', ')}.</li>`);
    }
  }

  document.querySelectorAll('.tab').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + btn.dataset.tab));
  }));

  ['q-res', 'f-clasif', 'f-cat-res', 'f-estado'].forEach((id) => document.getElementById(id).addEventListener('input', renderResultados));
  ['q-dip', 'f-cat-dip'].forEach((id) => document.getElementById(id).addEventListener('input', renderDiplomas));

  Promise.all([
    fetch('data/resultados.json').then((r) => r.json()),
    fetch('data/diplomas.json').then((r) => r.json()),
    fetch('data/validacion.json').then((r) => r.json()),
  ]).then(([res, dip, val]) => {
    resultados = res.resultados;
    diplomas = dip;
    validacion = val;
    const ev = res.evento;
    document.getElementById('evento').textContent = `${ev.nombre} · ${ev.lugar} · ${ev.fecha} · ${ev.distancia}`;
    renderResultados();
    renderDiplomas();
  }).catch(() => {
    document.getElementById('lista-res').innerHTML = '<li class="vacio">No se pudieron cargar los datos.</li>';
  });
})();
