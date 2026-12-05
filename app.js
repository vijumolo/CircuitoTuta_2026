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

  // Muestra solo el diploma de una persona. Sin búsqueda no se muestra ninguno;
  // si la búsqueda coincide con varias personas, se pide el dorsal.
  function renderDiplomas() {
    const q = norm(document.getElementById('q-dip').value.trim());
    const cat = document.getElementById('f-cat-dip').value;
    const lista = document.getElementById('lista-dip');
    const conteo = document.getElementById('count-dip');
    if (!q) {
      conteo.textContent = '';
      lista.innerHTML = '<li class="vacio">Escribe el nombre o el dorsal del deportista para ver su diploma.</li>';
      return;
    }
    const coincidencias = diplomas.filter((d) =>
      (!cat || d.categoria === cat) &&
      (norm(d.nombre).includes(q) || String(d.dorsal) === q)
    );
    conteo.textContent = '';
    if (coincidencias.length === 0) {
      const sinDip = validacion && validacion.filas_sin_diploma.find((f) => String(f.dorsal) === q || norm(f.nombre_equipo).includes(q));
      lista.innerHTML = sinDip
        ? `<li class="aviso">Este deportista aparece en la clasificación (${esc(sinDip.estado)}), pero no tiene diploma en el PDF.</li>`
        : '<li class="vacio">No se encontró ningún diploma con ese nombre o dorsal.</li>';
      return;
    }
    if (coincidencias.length > 1) {
      lista.innerHTML = `<li class="aviso">Hay ${coincidencias.length} coincidencias. Escribe el dorsal para ver un solo diploma.</li>`;
      return;
    }
    const d = coincidencias[0];
    lista.innerHTML = `
      <li class="card">
        <div class="cabeza"><span class="nombre">${esc(d.nombre)}</span><span class="badge">${esc(d.categoria)}</span></div>
        <div class="meta">Dorsal ${esc(d.dorsal)}${d.equipo ? ' · ' + esc(d.equipo) : ''}</div>
        <div class="meta">Tiempo en el diploma: ${esc(d.tiempo)}${d.posicion_en_etapa ? ' · Posición en la etapa: ' + esc(d.posicion_en_etapa) : ''}</div>
        ${d.observacion ? `<div class="aviso">${esc(d.observacion)}</div>` : ''}
        <iframe class="visor" title="Diploma de ${esc(d.nombre)}" src="docs/DIPLOMAS.pdf#page=${d.pagina}&view=FitH"></iframe>
        <a class="enlace" href="docs/DIPLOMAS.pdf#page=${d.pagina}" target="_blank" rel="noopener">Abrir diploma original (página ${d.pagina})</a>
      </li>`;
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
    document.getElementById('evento').textContent = `${ev.nombre} · ${ev.distancia} total`;
    renderResultados();
    renderDiplomas();
  }).catch(() => {
    document.getElementById('lista-res').innerHTML = '<li class="vacio">No se pudieron cargar los datos.</li>';
  });
})();
