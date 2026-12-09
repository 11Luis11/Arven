// Guía de tallas por producto. Se guarda dentro de product.wholesale_tiers
// como { type: 'size_guide', data: { columns: [...], rows: { S: ['97','84','101'], ... } } }
// (así no hace falta migrar la base de datos).

export const DEFAULT_GUIDE_COLUMNS = ['Pecho (cm)', 'Cintura (cm)', 'Cadera (cm)'];

// Plantilla de ejemplo para cargar rápido y luego editar
export const EXAMPLE_GUIDE_ROWS = {
  S: ['97', '84', '101'],
  M: ['103', '90', '107'],
  L: ['109', '96', '113'],
  XL: ['115', '102', '119'],
};

export const emptyGuide = () => ({ columns: [...DEFAULT_GUIDE_COLUMNS], rows: {} });

export function readGuide(product) {
  const tiers = Array.isArray(product?.wholesale_tiers) ? product.wholesale_tiers : [];
  const data = tiers.find(t => t.type === 'size_guide')?.data;
  const columns = Array.isArray(data?.columns) && data.columns.length ? data.columns : [...DEFAULT_GUIDE_COLUMNS];
  const rows = data?.rows && typeof data.rows === 'object' ? data.rows : {};
  return { columns, rows };
}

// Limpia la guía para guardarla: solo tallas activas, columnas con nombre y filas con algún dato
export function cleanGuide(guide, sizes) {
  const columns = (guide?.columns || []).map(c => String(c || '').trim());
  const keep = columns.map((c, i) => (c ? i : -1)).filter(i => i >= 0);
  const outColumns = keep.map(i => columns[i]);
  const rows = {};
  (sizes || []).forEach(size => {
    const vals = keep.map(i => String(guide?.rows?.[size]?.[i] ?? '').trim());
    if (vals.some(Boolean)) rows[size] = vals;
  });
  return { columns: outColumns, rows };
}

export const guideHasData = (guide, sizes) =>
  (sizes || []).some(s => (guide?.rows?.[s] || []).some(v => String(v ?? '').trim()));
