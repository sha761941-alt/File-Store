import { Check, CircleCheck, Home, LibraryBig, XCircle } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { api, apiErrorMessage } from '../lib/api';

export default function CheckoutResultPage() {
  const [params] = useSearchParams();
  const location = useLocation();
  const payment = (location.state as { payment?: { amount: number; currency: string; network: string; receiving_address: string; receipt_endpoint: string } } | null)?.payment;
  const [receipt, setReceipt] = useState<File | null>(null);
  const [txHash, setTxHash] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState('');
  const status = params.get('status');
  const orderId = params.get('order_id');
  const ref = params.get('ref');
  const success = status === 'success';
  const pending = status === 'pending' && !!payment;
  async function submitReceipt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payment || !receipt || !orderId) return;
    setUploading(true); setUploadError(''); setUploadMessage('');
    const body = new FormData(); body.append('receipt', receipt); body.append('tx_hash', txHash.trim());
    try { const response = await api.post(payment.receipt_endpoint, body, { headers: { 'Content-Type': 'multipart/form-data' } }); setUploadMessage(response.data.message ?? 'Receipt submitted for review.'); }
    catch (error) { setUploadError(apiErrorMessage(error, 'Receipt upload failed.')); }
    finally { setUploading(false); }
  }
  const cancelled = status === 'cancelled';

  if (pending && payment) return <section className="container result-page section-pad"><div className="result-card success"><span className="eyebrow">USDT BEP20 · awaiting review</span><h1>Complete your crypto payment</h1><p>Send exactly {payment.amount} {payment.currency} on {payment.network} to the receiving address below. The order stays locked until an admin reviews your receipt.</p><div className="result-details"><span>Receiving wallet</span><b style={{ overflowWrap: 'anywhere' }}>{payment.receiving_address}</b><span>Order number</span><b>{orderId}</b></div><form className="form-stack" onSubmit={submitReceipt}><label className="field-label">Transaction hash (BSC)<input value={txHash} onChange={(event) => setTxHash(event.target.value)} placeholder="0x…" required minLength={66} maxLength={66} /></label><label className="field-label">Payment receipt (JPG, PNG, WEBP or PDF)<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setReceipt(event.target.files?.[0] ?? null)} required /></label>{uploadError && <div className="form-error">{uploadError}</div>}{uploadMessage && <p>{uploadMessage}</p>}<button className="button button-primary button-full" disabled={uploading || !receipt || txHash.length !== 66}>{uploading ? 'Uploading…' : 'Submit receipt for review'}</button></form><div className="result-actions"><Link to="/account" className="button button-outline">My account</Link><Link to="/" className="button button-outline"><Home size={16} /> Home</Link></div></div></section>;

  return <section className="container result-page section-pad"><div className={`result-card ${success ? 'success' : 'failed'}`}>
    <span className="result-illustration">{success ? <CircleCheck size={37} /> : <XCircle size={37} />}</span>
    <span className="eyebrow">{success ? 'یک فصل تازه شروع شد' : cancelled ? 'پرداخت لغو شد' : 'پرداخت کامل نشد'}</span>
    <h1>{success ? 'کتابخانه‌ات پربارتر شد.' : cancelled ? 'هر وقت خواستی برگرد.' : 'این‌بار نشد؛ دوباره امتحان کن.'}</h1>
    <p>{success ? 'سفارش با موفقیت ثبت شد و کتاب‌های خریداری‌شده در بخش کتابخانه‌ی من قرار می‌گیرند.' : 'از مبلغی کسر نشده است. می‌توانی دوباره تلاش کنی یا روش پرداخت دیگری را انتخاب کنی.'}</p>
    {success && <div className="result-details"><span>شماره‌ی سفارش</span><b>{orderId ?? '—'}</b>{ref && <><span>شماره‌ی پیگیری</span><b>{ref}</b></>}</div>}
    <div className="result-actions">{success ? <Link to="/account?tab=library" className="button button-primary"><LibraryBig size={17} /> رفتن به کتابخانه</Link> : <Link to="/cart" className="button button-primary">بازگشت به سبد <Check size={16} /></Link>}<Link to="/" className="button button-outline"><Home size={16} /> صفحه‌ی اصلی</Link></div>
    <small className="result-secure"><Check size={13} /> اطلاعات پرداخت شما به‌صورت امن پردازش می‌شود.</small>
  </div></section>;
}
