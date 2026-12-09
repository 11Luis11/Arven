import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, Download, X, Send, FileText, Loader2, BadgeCheck } from 'lucide-react';
import QuotationDocument from './QuotationDocument';
import { money, RECEIPT_WIDTH } from '../../utils/receipt';
import { receiptToPdfBlob, downloadBlob } from '../../utils/receiptPdf';
import { DataService } from '../../services/dataService';
import { toast } from '../../utils/toast';

const PAY_KEY = 'arven.quote.paymentInfo';
const fileNameFor = (q) => `${(q.number || 'cotizacion').replace(/[^a-zA-Z0-9-]/g, '_')}.pdf`;

/**
 * Cotización previa al pago: vista previa, PDF, impresión y WhatsApp.
 * No registra venta ni descuenta stock. `onConvert` lleva al paso de cobro
 * cuando el cliente confirma; ahí recién se emite boleta / factura / ticket.
 */
export default function QuotationModal({ quote: initial, config, onClose, onConvert, defaultPhone = '' }) {
  const width = RECEIPT_WIDTH.factura;
  const captureRef = useRef(null);
  const previewBoxRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState(null);
  const [phone, setPhone] = useState(defaultPhone || initial.customer_phone || '');
  const [paymentInfo, setPaymentInfo] = useState(() => {
    try { return localStorage.getItem(PAY_KEY) || ''; } catch { return ''; }
  });
  const [notes, setNotes] = useState('');
  const quote = { ...initial, payment_info: paymentInfo, notes };

  useEffect(() => {
    try { localStorage.setItem(PAY_KEY, paymentInfo); } catch { /* sin almacenamiento */ }
  }, [paymentInfo]);

  useLayoutEffect(() => {
    const box = previewBoxRef.current;
    if (!box) return undefined;
    const update = () => setScale(Math.min(1, (box.clientWidth - 32) / width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    return () => ro.disconnect();
  }, [width]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  const makePdf = () => receiptToPdfBlob(captureRef.current, 'factura');

  const handleDownload = async () => {
    if (busy) return;
    setBusy('pdf');
    try { downloadBlob(await makePdf(), fileNameFor(quote)); }
    catch (err) { console.error(err); toast.error('No se pudo generar el PDF.'); }
    finally { setBusy(null); }
  };

  const handleWhatsApp = async () => {
    if (busy) return;
    let clean = phone.replace(/[^0-9]/g, '');
    if (clean.length === 9 && clean.startsWith('9')) clean = `51${clean}`;
    if (clean.length < 11) { toast.warning('Ingresa el número de WhatsApp del cliente (9 dígitos).'); return; }
    setBusy('wa');
    try {
      const blob = await makePdf();
      const file = new File([blob], fileNameFor(quote), { type: 'application/pdf' });
      const url = await DataService.uploadReceipt(file);
      const store = config?.businessName || config?.storeName || 'Nuestra tienda';
      const until = new Date(quote.valid_until).toLocaleDateString('es-PE', { day: '2-digit', month: 'long' });
      const pay = paymentInfo.trim() ? `\n\n*Cómo cancelar:*\n${paymentInfo.trim()}` : '';
      const text = `*${store}*\nCotización N° ${quote.number}\nTotal a cancelar: *S/ ${money(quote.total_amount)}*\nVálida hasta el ${until}\n\nRevisa el detalle aquí:\n${url}${pay}\n\nCuando confirmes tu pago, te emitimos tu comprobante.`;
      window.open(`https://api.whatsapp.com/send?phone=${clean}&text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'No se pudo enviar la cotización.');
    } finally { setBusy(null); }
  };

  return (
    <div className="quote-overlay" role="dialog" aria-modal="true" aria-label={`Cotización ${quote.number}`}>
      <div className="quote-modal">
        <div className="quote-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <span className="quote-icon"><FileText size={18} /></span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Cotización {quote.number}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total S/ {money(quote.total_amount)} · aún sin cobrar ni emitir comprobante</div>
            </div>
          </div>
          <button type="button" className="btn-ghost btn-icon" onClick={onClose} disabled={!!busy} aria-label="Cerrar"><X size={18} /></button>
        </div>

        <div className="quote-body">
          <div className="quote-preview" ref={previewBoxRef}>
            <div style={{ width: width * scale, margin: '0 auto' }}>
              <div className="quote-paper" style={{ zoom: scale }}>
                <QuotationDocument quote={quote} config={config} />
              </div>
            </div>
          </div>

          <div className="quote-actions">
            <p className="quote-label">Datos para el cliente</p>
            <textarea
              className="input-field"
              rows={4}
              placeholder={'Cómo cancelar (se muestra en el PDF)\nEj: Yape/Plin 999 999 999\nBCP 000-00000000-0-00'}
              value={paymentInfo}
              onChange={e => setPaymentInfo(e.target.value)}
              style={{ resize: 'vertical', fontSize: 13 }}
            />
            <textarea
              className="input-field"
              rows={2}
              placeholder="Notas (opcional): tiempo de entrega, condiciones…"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              style={{ resize: 'vertical', fontSize: 13 }}
            />
            <p className="quote-label" style={{ marginTop: 6 }}>Enviar</p>
            <input
              type="tel" inputMode="numeric" className="input-field"
              placeholder="WhatsApp del cliente (ej. 987654321)"
              value={phone} onChange={e => setPhone(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleWhatsApp(); }}
            />
            <button type="button" className="btn-success btn-block" onClick={handleWhatsApp} disabled={!!busy}>
              {busy === 'wa' ? <Loader2 size={16} className="spin" /> : <Send size={16} />} Enviar por WhatsApp
            </button>
            <button type="button" className="btn-secondary btn-block" onClick={handleDownload} disabled={!!busy}>
              {busy === 'pdf' ? <Loader2 size={16} className="spin" /> : <Download size={16} />} Descargar PDF
            </button>
            <button type="button" className="btn-secondary btn-block" onClick={() => window.print()} disabled={!!busy}>
              <Printer size={16} /> Imprimir
            </button>
            <div style={{ flex: 1 }} />
            <button type="button" className="btn-primary btn-block" onClick={onConvert} disabled={!!busy}>
              <BadgeCheck size={16} /> El cliente pagó: cobrar y emitir
            </button>
            <button type="button" className="btn-ghost btn-block" onClick={onClose} disabled={!!busy}>Seguir editando pedido</button>
          </div>
        </div>
      </div>

      {createPortal(
        <div className="quote-print-area" aria-hidden="true">
          <QuotationDocument ref={captureRef} quote={quote} config={config} />
        </div>,
        document.body
      )}

      <style>{`
        .quote-overlay { position: fixed; inset: 0; z-index: 5000; background: rgba(15,23,42,.55); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn .2s ease both; }
        .quote-modal { background: var(--bg-card); border-radius: 18px; box-shadow: var(--shadow-lg); width: 100%; max-width: 1160px; height: calc(100vh - 32px); max-height: 1000px; display: flex; flex-direction: column; overflow: hidden; animation: scaleIn .22s cubic-bezier(.16,1,.3,1) both; }
        .quote-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--border-color); }
        .quote-icon { width: 34px; height: 34px; border-radius: 10px; background: #F6F0E6; color: #B8955E; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .quote-body { flex: 1; min-height: 0; display: flex; }
        .quote-preview { flex: 1; min-width: 0; overflow: auto; background: #E9EDF2; padding: 16px; }
        .quote-paper { box-shadow: 0 10px 30px -10px rgba(15,23,42,.35); border-radius: 4px; overflow: hidden; background: #fff; }
        .quote-actions { width: 300px; flex-shrink: 0; padding: 18px; border-left: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }
        .quote-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: var(--text-secondary); }
        @media (max-width: 760px) {
          .quote-modal { height: auto; max-height: calc(100vh - 32px); overflow-y: auto; }
          .quote-body { flex-direction: column; }
          .quote-preview { min-height: 55vh; flex: none; }
          .quote-actions { width: 100%; border-left: none; border-top: 1px solid var(--border-color); }
        }
        .quote-print-area { position: fixed; left: -20000px; top: 0; pointer-events: none; }
        @media print {
          @page { size: A4; margin: 0; }
          html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; height: auto !important; overflow: visible !important; }
          body > *:not(.quote-print-area) { display: none !important; }
          .quote-print-area { position: static !important; left: auto !important; }
          .quote-print-area, .quote-print-area * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
    </div>
  );
}
