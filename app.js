(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  let resultados = [];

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

  ['q-res', 'f-clasif', 'f-cat-res', 'f-estado'].forEach((id) => document.getElementById(id).addEventListener('input', renderResultados));

  fetch('data/resultados.json')
    .then((r) => r.json())
    .then((res) => {
      resultados = res.resultados;
      const ev = res.evento;
      document.getElementById('evento').textContent = `${ev.nombre} · ${ev.distancia} total`;
      renderResultados();
    })
    .catch(() => {
      document.getElementById('lista-res').innerHTML = '<li class="vacio">No se pudieron cargar los datos.</li>';
    });
})();
