import { forwardRef } from 'react';
import { CalendarDays, UserRound, IdCard, MapPin, Phone, Mail, Tag, UserCog, Clock3, Wallet, ShieldCheck } from 'lucide-react';
import BrandLogo from '../BrandLogo';
import { buildReceipt, money, RECEIPT_WIDTH } from '../../utils/receipt';

const INK = '#0F172A';
const INK_2 = '#1E293B';
const GOLD = '#B8955E';
const GOLD_SOFT = '#F6F0E6';
const MUTED = '#64748B';
const LINE = '#E2E8F0';
const SOFT = '#F8FAFC';
const GREEN = '#047857';
const RED = '#B91C1C';
const FONT = "'Inter', 'Segoe UI', Roboto, Arial, sans-serif";

const fmtDate = (d) => d.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });

function Info({ icon: Icon, label, value }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', minWidth: 0 }}>
      <span style={{ width: 28, height: 28, borderRadius: 8, background: GOLD_SOFT, color: GOLD, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={15} strokeWidth={1.8} />
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 9.5, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 12.5, color: INK, fontWeight: 600, marginTop: 1, wordBreak: 'break-word' }}>{value || '—'}</div>
      </div>
    </div>
  );
}

function Row({ label, value, color = INK_2 }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '7px 0', fontSize: 12.5, color, fontWeight: 500 }}>
      <span>{label}</span>
      <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  );
}

// Agrupa las unidades del recibo por línea (producto + color + talla) para cotizar por cantidad
function groupLines(units) {
  const map = new Map();
  units.forEach(u => {
    const key = u.lineId || `${u.sku}|${u.color}|${u.size}`;
    const g = map.get(key) || { ...u, qty: 0, listSum: 0, paySum: 0 };
    g.qty += 1; g.listSum += u.listPrice; g.paySum += u.price;
    map.set(key, g);
  });
  return [...map.values()];
}

/**
 * Documento de cotización A4. NO es comprobante tributario: se envía al cliente
 * antes del pago; la boleta/factura/ticket se emite recién cuando cancela.
 * quote: { number, created_at, valid_until, customer_name, customer_document, customer_phone,
 *          items, total_amount, discount_amount, operator, payment_info, notes }
 */
const QuotationDocument = forwardRef(function QuotationDocument({ quote, config }, ref) {
  const store = {
    name: config?.businessName || config?.storeName || 'Mi tienda',
    logo: config?.storeLogoUrl || config?.storeLogoDarkUrl || '',
    ruc: config?.ruc || '', address: config?.fiscalAddress || '',
    phone: config?.ticketPhone || '', email: config?.ticketEmail || '',
  };
  const r = buildReceipt({ items: quote.items, total_amount: quote.total_amount, discount_amount: quote.discount_amount });
  const lines = groupLines(r.units);
  const created = new Date(quote.created_at);
  const valid = new Date(quote.valid_until);
  const th = { padding: '9px 8px', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#E2E8F0', textAlign: 'left', whiteSpace: 'nowrap' };
  const td = { padding: '9px 8px', fontSize: 11, color: INK_2, borderBottom: `1px solid ${LINE}`, verticalAlign: 'top' };
  const num = { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' };

  return (
    <div ref={ref} className="sale-receipt" data-variant="factura" style={{ width: RECEIPT_WIDTH.factura, minHeight: 1000, background: '#fff', color: INK, fontFamily: FONT, boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: `linear-gradient(135deg, ${INK} 0%, ${INK_2} 100%)`, padding: '28px 36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
          {store.logo ? <BrandLogo config={config} bg="dark" maxHeight={52} maxWidth={170} crossOrigin="anonymous" /> : null}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{store.name}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 6, fontSize: 10.5, color: '#CBD5E1' }}>
              {store.address && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={12} color={GOLD} /> {store.address}</span>}
              {(store.phone || store.email) && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                  {store.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Phone size={12} color={GOLD} /> {store.phone}</span>}
                  {store.email && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Mail size={12} color={GOLD} /> {store.email}</span>}
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={{ border: `1.5px solid ${GOLD}`, borderRadius: 12, padding: '12px 18px', textAlign: 'center', minWidth: 210, background: 'rgba(184,149,94,0.10)', flexShrink: 0 }}>
          {store.ruc && <div style={{ fontSize: 10, fontWeight: 700, color: GOLD, letterSpacing: '0.1em' }}>R.U.C. {store.ruc}</div>}
          <div style={{ fontSize: 15, fontWeight: 800, color: '#fff', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Cotización</div>
          <div style={{ fontSize: 17, fontWeight: 800, color: GOLD, marginTop: 4, letterSpacing: '0.04em' }}>{quote.number}</div>
        </div>
      </div>
      <div style={{ height: 4, background: `linear-gradient(90deg, ${GOLD}, #E4D2B0, ${GOLD})` }} />

      <div style={{ padding: '26px 36px 30px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ border: `1px solid ${LINE}`, borderRadius: 14, padding: '18px 20px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px 18px', background: SOFT }}>
          <Info icon={UserRound} label="Cliente" value={quote.customer_name} />
          <Info icon={IdCard} label="DNI / RUC" value={quote.customer_document && quote.customer_document !== '00000000' ? quote.customer_document : ''} />
          <Info icon={UserCog} label="Atendido por" value={quote.operator} />
          <Info icon={CalendarDays} label="Fecha de emisión" value={fmtDate(created)} />
          <Info icon={Clock3} label="Válida hasta" value={fmtDate(valid)} />
          <Info icon={Wallet} label="Moneda" value="Soles (PEN)" />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '24px 0 10px' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: INK, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Detalle de la cotización</div>
          <div style={{ fontSize: 11, color: MUTED }}>{r.unitCount} unidad{r.unitCount === 1 ? '' : 'es'}</div>
        </div>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, border: `1px solid ${LINE}`, borderRadius: 12, overflow: 'hidden' }}>
          <thead>
            <tr style={{ background: INK }}>
              <th style={{ ...th, width: 26, textAlign: 'center' }}>#</th>
              <th style={th}>Descripción</th>
              <th style={th}>Color</th>
              <th style={{ ...th, textAlign: 'center' }}>Talla</th>
              <th style={{ ...th, textAlign: 'center' }}>Cant.</th>
              <th style={{ ...th, textAlign: 'right' }}>P. normal</th>
              <th style={{ ...th, textAlign: 'right' }}>Desc.</th>
              <th style={{ ...th, textAlign: 'right' }}>P. unit.</th>
              <th style={{ ...th, textAlign: 'right', color: GOLD }}>Importe</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((g, i) => {
              const unit = g.paySum / g.qty;
              const listUnit = g.listSum / g.qty;
              const hasDisc = g.listSum - g.paySum > 0.004;
              return (
                <tr key={`${g.lineId}-${i}`} style={{ background: i % 2 ? SOFT : '#fff' }}>
                  <td style={{ ...td, textAlign: 'center', color: MUTED }}>{i + 1}</td>
                  <td style={{ ...td, fontWeight: 600, color: INK }}>
                    {g.name}
                    {g.sku && <div style={{ fontFamily: 'Consolas, monospace', fontSize: 9.5, color: MUTED, fontWeight: 400, marginTop: 2 }}>{g.sku}</div>}
                  </td>
                  <td style={td}>{g.color || '—'}</td>
                  <td style={{ ...td, textAlign: 'center' }}>{g.size || 'Única'}</td>
                  <td style={{ ...td, textAlign: 'center', fontWeight: 700 }}>{g.qty}</td>
                  <td style={{ ...td, ...num, color: hasDisc ? MUTED : INK_2, textDecoration: hasDisc ? 'line-through' : 'none' }}>{money(listUnit)}</td>
                  <td style={{ ...td, ...num, color: hasDisc ? RED : MUTED, fontWeight: hasDisc ? 700 : 400 }}>{hasDisc ? `- ${money(g.listSum - g.paySum)}` : '—'}</td>
                  <td style={{ ...td, ...num }}>{money(unit)}</td>
                  <td style={{ ...td, ...num, fontWeight: 700, color: INK }}>{money(g.paySum)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24, marginTop: 22, alignItems: 'flex-start' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {r.totalSavings > 0.004 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, background: '#ECFDF5', color: GREEN, fontSize: 12, fontWeight: 600 }}>
                <Tag size={16} /> Con esta cotización ahorras S/ {money(r.totalSavings)}
              </div>
            )}
            {(quote.payment_info || '').trim() && (
              <div style={{ border: `1px solid ${LINE}`, borderRadius: 12, padding: '12px 14px', background: GOLD_SOFT }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: GOLD, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>¿Cómo cancelar?</div>
                <div style={{ fontSize: 11.5, color: INK_2, lineHeight: 1.55, whiteSpace: 'pre-line' }}>{quote.payment_info}</div>
              </div>
            )}
            {(quote.notes || '').trim() && (
              <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.5, whiteSpace: 'pre-line' }}><strong style={{ color: INK_2 }}>Notas:</strong> {quote.notes}</div>
            )}
          </div>
          <div style={{ width: 300, border: `1px solid ${LINE}`, borderRadius: 14, overflow: 'hidden', flexShrink: 0 }}>
            <div style={{ padding: '8px 16px' }}>
              <Row label="Precio normal" value={`S/ ${money(r.listTotal)}`} />
              {r.promoSavings > 0.004 && <Row label="Descuentos y promociones" value={`- S/ ${money(r.promoSavings)}`} color={RED} />}
              {r.globalDiscount > 0.004 && <Row label="Descuento adicional" value={`- S/ ${money(r.globalDiscount)}`} color={RED} />}
              <div style={{ borderTop: `1px dashed ${LINE}`, margin: '4px 0' }} />
              <Row label="Op. gravada" value={`S/ ${money(r.base)}`} />
              <Row label="I.G.V. (18%)" value={`S/ ${money(r.igv)}`} />
            </div>
            <div style={{ background: INK, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#E2E8F0', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em' }}>TOTAL A CANCELAR</span>
              <span style={{ color: GOLD, fontSize: 20, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>S/ {money(r.total)}</span>
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ marginTop: 28, paddingTop: 16, borderTop: `1px solid ${LINE}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 9.5, color: MUTED, lineHeight: 1.6 }}>
            Documento informativo, no válido como comprobante de pago.<br />
            Precios incluyen IGV. Al confirmar tu pago emitimos tu boleta, factura o ticket. Sujeto a disponibilidad de stock hasta la fecha de validez.
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 999, border: `1.5px solid ${GOLD}`, color: GOLD, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
            <ShieldCheck size={15} /> VÁLIDA {Math.max(1, Math.round((valid - created) / 86400000))} DÍAS
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 14, fontSize: 11, color: GOLD, fontWeight: 600, letterSpacing: '0.06em' }}>
          Gracias por tu preferencia
        </div>
      </div>
    </div>
  );
});

export default QuotationDocument;
