import { Plus, X, Ruler, Wand2 } from 'lucide-react';
import { EXAMPLE_GUIDE_ROWS } from '../../utils/sizeGuide';

// Editor de la guía de tallas de un producto: columnas editables (Pecho, Cintura, Cadera, Largo…)
// y una fila por talla activa. Lo que se llene aquí lo ve el público en la página del producto.
export default function SizeGuideEditor({ sizes, guide, onChange, sectionStyle, sectionTitle, sectionHint }) {
  const columns = guide.columns || [];
  const rows = guide.rows || {};

  const setColumn = (i, name) => onChange({ ...guide, columns: columns.map((c, k) => (k === i ? name : c)) });
  const addColumn = () => onChange({ ...guide, columns: [...columns, ''] });
  const removeColumn = (i) => onChange({
    columns: columns.filter((_, k) => k !== i),
    rows: Object.fromEntries(Object.entries(rows).map(([s, vals]) => [s, (vals || []).filter((_, k) => k !== i)])),
  });
  const setCell = (size, i, value) => {
    const vals = [...(rows[size] || [])];
    while (vals.length < columns.length) vals.push('');
    vals[i] = value;
    onChange({ ...guide, rows: { ...rows, [size]: vals } });
  };
  const loadExample = () => {
    const next = {};
    sizes.forEach(s => { if (EXAMPLE_GUIDE_ROWS[s]) next[s] = [...EXAMPLE_GUIDE_ROWS[s]]; });
    onChange({ columns: ['Pecho (cm)', 'Cintura (cm)', 'Cadera (cm)'], rows: next });
  };

  const cell = { padding: '6px 6px', borderBottom: '1px solid var(--border-color)' };

  return (
    <div style={{ ...sectionStyle, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', gap: 6 }}><Ruler size={15} /> Guía de tallas (medidas)</div>
          <p style={{ ...sectionHint, marginBottom: 0 }}>
            Se muestra al público como “Guía de tallas” y, al elegir una talla, sus medidas. Deja en blanco lo que no uses.
          </p>
        </div>
        <button type="button" className="btn-secondary btn-sm" onClick={loadExample} title="Rellena con medidas de ejemplo para S, M, L y XL">
          <Wand2 size={14} /> Cargar ejemplo
        </button>
      </div>

      {sizes.length === 0 ? (
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Activa al menos una talla para cargar sus medidas.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 360 }}>
            <thead>
              <tr>
                <th style={{ ...cell, textAlign: 'left', fontSize: 12, color: 'var(--text-secondary)', width: 64 }}>Talla</th>
                {columns.map((c, i) => (
                  <th key={i} style={{ ...cell, minWidth: 110 }}>
                    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                      <input className="input-field" value={c} placeholder="Ej. Largo (cm)" aria-label={`Nombre de columna ${i + 1}`}
                        onChange={e => setColumn(i, e.target.value)} style={{ fontSize: 12, fontWeight: 600, minHeight: 34, padding: '4px 8px' }} />
                      <button type="button" className="btn-ghost btn-icon btn-sm" aria-label="Quitar columna" onClick={() => removeColumn(i)} style={{ color: 'var(--color-danger)' }}><X size={14} /></button>
                    </div>
                  </th>
                ))}
                <th style={{ ...cell, width: 44 }}>
                  <button type="button" className="btn-ghost btn-icon btn-sm" aria-label="Agregar columna" title="Agregar columna" onClick={addColumn}><Plus size={15} /></button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sizes.map(size => (
                <tr key={size}>
                  <td style={cell}><span className="badge badge-primary">{size}</span></td>
                  {columns.map((_, i) => (
                    <td key={i} style={cell}>
                      <input className="input-field tabular" inputMode="decimal" placeholder="—" aria-label={`${size} ${columns[i] || `columna ${i + 1}`}`}
                        value={rows[size]?.[i] ?? ''} onChange={e => setCell(size, i, e.target.value)}
                        style={{ textAlign: 'center', minHeight: 34, padding: '4px 8px' }} />
                    </td>
                  ))}
                  <td style={cell} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
