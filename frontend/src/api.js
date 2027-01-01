async function pedir(ruta) {
  const resp = await fetch(ruta);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return resp.json();
}

export const cargarSalud = () => pedir('/api/salud');

export function cargarTablero(prevision) {
  const filtro = prevision ? `?prevision=${prevision}` : '';
  return Promise.all([
    pedir(`/api/kpis${filtro}`),
    pedir('/api/espera-por-especialidad' + filtro),
    pedir('/api/brecha'),
    pedir('/api/evolucion-mensual' + filtro),
  ]).then(([kpis, porEspecialidad, brecha, evolucion]) =>
    ({ kpis, porEspecialidad, brecha, evolucion })
  );
}
