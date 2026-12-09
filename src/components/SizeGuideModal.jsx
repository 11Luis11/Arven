import { useEffect } from 'react';
import { X } from 'lucide-react';

// Modal público "Guía de tallas": tabla con las medidas que el admin cargó en el producto
export default function SizeGuideModal({ guide, sizes, selectedSize, onSelect, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const rows = sizes.filter(s => (guide.rows[s] || []).some(v => String(v ?? '').trim()));

  return (
    <div className="sg-overlay" role="dialog" aria-modal="true" aria-label="Guía de tallas" onClick={onClose}>
      <div className="sg-modal" onClick={e => e.stopPropagation()}>
        <div className="sg-head">
          <h3>Guía de tallas</h3>
          <button type="button" className="sg-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        </div>
        <div className="sg-scroll">
          <table className="sg-table">
            <thead>
              <tr>
                <th>Talla</th>
                {guide.columns.map((c, i) => <th key={i}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(size => (
                <tr
                  key={size}
                  className={size === selectedSize ? 'is-selected' : ''}
                  onClick={() => { onSelect?.(size); }}
                >
                  <td className="sg-size">{size}</td>
                  {guide.columns.map((_, i) => <td key={i}>{guide.rows[size]?.[i] || '—'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sg-note">Medidas en centímetros. Toca una fila para elegir esa talla.</p>
      </div>
      <style>{`
        .sg-overlay { position: fixed; inset: 0; z-index: 6000; background: rgba(15,23,42,.55); display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn .2s ease both; }
        .sg-modal { background: #fff; color: #1f2937; border-radius: 14px; width: 100%; max-width: 520px; max-height: calc(100vh - 32px); display: flex; flex-direction: column; padding: 22px 22px 16px; box-shadow: 0 24px 60px -12px rgba(0,0,0,.4); }
        .sg-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; border-bottom: 1px solid #e5e7eb; margin-bottom: 14px; }
        .sg-head h3 { font-size: 22px; font-weight: 700; margin: 0; }
        .sg-close { background: none; border: none; cursor: pointer; color: #111; padding: 4px; display: inline-flex; }
        .sg-scroll { overflow: auto; }
        .sg-table { width: 100%; border-collapse: collapse; text-align: center; font-size: 14px; }
        .sg-table th { background: #0F172A; color: #fff; font-size: 12px; font-weight: 700; text-transform: uppercase; padding: 12px 8px; border: 1px solid #fff; }
        .sg-table td { padding: 12px 8px; border: 1px solid #e5e7eb; background: #fafafa; }
        .sg-table tbody tr { cursor: pointer; }
        .sg-table tbody tr:hover td { background: #f1f5f9; }
        .sg-table tr.is-selected td { background: #F6F0E6; font-weight: 700; }
        .sg-size { font-weight: 700; }
        .sg-note { font-size: 12px; color: #6b7280; margin: 12px 0 0; text-align: center; }
      `}</style>
    </div>
  );
}
