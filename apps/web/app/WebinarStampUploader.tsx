'use client';
import React, { useEffect, useRef, useState } from 'react';

type Props = {
  en?: boolean;
  token?: string;
  request?: (url: string, init?: RequestInit) => Promise<any>;
};

/**
 * Extracts blue rubber stamp & handwritten blue ink from a phone photo on paper
 * using smooth local-illumination background subtraction so uneven paper shadows
 * become 100% transparent while preserving every exact ink stroke.
 */
function processStampPhotoToTransparentPng(
  img: HTMLImageElement,
  sensitivity: number,
  rotateDeg: number,
): Promise<{ dataUrl: string; blob: Blob }> {
  return new Promise((resolve, reject) => {
    const maxDim = 850;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    // Step 1: draw source image (with optional slight rotation)
    const rad = (rotateDeg * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const rw = Math.ceil(w * cos + h * sin);
    const rh = Math.ceil(w * sin + h * cos);

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = rw;
    srcCanvas.height = rh;
    const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    if (!sctx) return reject(new Error('Canvas unavailable'));
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, rw, rh);
    sctx.translate(rw / 2, rh / 2);
    sctx.rotate(rad);
    sctx.drawImage(img, -w / 2, -h / 2, w, h);

    // Step 2: estimate smooth local paper background via heavy downscale + upscale
    const bgSmall = document.createElement('canvas');
    bgSmall.width = 18;
    bgSmall.height = 18;
    const bsc = bgSmall.getContext('2d');
    if (!bsc) return reject(new Error('Canvas unavailable'));
    bsc.imageSmoothingEnabled = true;
    bsc.drawImage(srcCanvas, 0, 0, 18, 18);

    const bgFull = document.createElement('canvas');
    bgFull.width = rw;
    bgFull.height = rh;
    const bfc = bgFull.getContext('2d', { willReadFrequently: true });
    if (!bfc) return reject(new Error('Canvas unavailable'));
    bfc.imageSmoothingEnabled = true;
    bfc.drawImage(bgSmall, 0, 0, rw, rh);

    const srcData = sctx.getImageData(0, 0, rw, rh);
    const bgData = bfc.getImageData(0, 0, rw, rh);
    const sd = srcData.data;
    const bd = bgData.data;

    // Track bounding box of visible ink for auto-crop
    let minX = rw, minY = rh, maxX = 0, maxY = 0;
    const thresh = Math.max(8, Math.min(70, sensitivity));

    for (let i = 0; i < sd.length; i += 4) {
      const r = sd[i];
      const g = sd[i + 1];
      const b = sd[i + 2];

      const br = Math.max(120, bd[i]);
      const bg = Math.max(120, bd[i + 1]);
      const bb = Math.max(120, bd[i + 2]);

      const dr = Math.max(0, br - r);
      const dg = Math.max(0, bg - g);
      const db = Math.max(0, bb - b);

      // Blue ink absorbs red & green strongly; also keep any dark ink
      const blueness = Math.max(0, b - (r + g) * 0.5);
      const inkScore = Math.max(dr * 0.85 + dg * 0.45, (dr + dg + db) * 0.42) + blueness * 0.55;

      if (inkScore <= thresh) {
        sd[i + 3] = 0;
      } else {
        const norm = Math.min(1, (inkScore - thresh) / Math.max(18, thresh * 1.45));
        const alpha = Math.round(Math.pow(norm, 0.78) * 255);
        // Deepen authentic royal-blue stamp ink cleanly without graying out
        const tintBoost = 0.82;
        const nr = Math.max(12, Math.min(90, Math.round(r * tintBoost - dr * 0.25)));
        const ng = Math.max(24, Math.min(115, Math.round(g * tintBoost - dg * 0.15)));
        const nb = Math.max(95, Math.min(205, Math.round(b * 0.96 + 18)));
        sd[i] = nr;
        sd[i + 1] = ng;
        sd[i + 2] = nb;
        sd[i + 3] = alpha;

        if (alpha > 45) {
          const px = (i / 4) % rw;
          const py = Math.floor(i / 4 / rw);
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }
    }

    sctx.putImageData(srcData, 0, 0);

    // Step 3: auto-crop transparent margins with small padding
    if (maxX <= minX || maxY <= minY) {
      minX = 0; minY = 0; maxX = rw - 1; maxY = rh - 1;
    }
    const pad = 12;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.min(rw - cx, maxX - minX + 1 + pad * 2);
    const ch = Math.min(rh - cy, maxY - minY + 1 + pad * 2);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = cw;
    outCanvas.height = ch;
    const octx = outCanvas.getContext('2d');
    if (!octx) return reject(new Error('Canvas unavailable'));
    octx.drawImage(srcCanvas, cx, cy, cw, ch, 0, 0, cw, ch);

    let finalCanvas = outCanvas;
    let dataUrl = finalCanvas.toDataURL('image/png');
    for (let pass = 0; pass < 3 && dataUrl.length > 900000; pass++) {
      const next = document.createElement('canvas');
      next.width = Math.max(120, Math.round(finalCanvas.width * 0.72));
      next.height = Math.max(80, Math.round(finalCanvas.height * 0.72));
      const nctx = next.getContext('2d');
      if (!nctx) break;
      nctx.imageSmoothingEnabled = true;
      nctx.drawImage(finalCanvas, 0, 0, next.width, next.height);
      finalCanvas = next;
      dataUrl = finalCanvas.toDataURL('image/png');
    }
    finalCanvas.toBlob((blob) => {
      if (!blob) return reject(new Error('PNG export failed'));
      resolve({ dataUrl, blob });
    }, 'image/png');
  });
}

export default function WebinarStampUploader({ en = false, token, request }: Props) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [rawImg, setRawImg] = useState<HTMLImageElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [sensitivity, setSensitivity] = useState<number>(24);
  const [rotateDeg, setRotateDeg] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [currentVer, setCurrentVer] = useState<number>(() => Date.now());
  const [hasServerStamp, setHasServerStamp] = useState<boolean>(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  function resolveToken(): string {
    if (token && token.trim()) return token.trim();
    const hex64 = /^[a-f0-9]{64}$/i;
    for (const store of [typeof sessionStorage !== 'undefined' ? sessionStorage : null, typeof localStorage !== 'undefined' ? localStorage : null]) {
      if (!store) continue;
      try {
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          if (!k) continue;
          const v = (store.getItem(k) || '').trim();
          if (hex64.test(v)) return v;
          if (v.startsWith('{')) {
            try {
              const obj = JSON.parse(v);
              for (const fv of Object.values(obj || {})) {
                if (typeof fv === 'string' && hex64.test(fv.trim())) return fv.trim();
              }
            } catch {}
          }
        }
      } catch {}
    }
    return '';
  }

  useEffect(() => {
    fetch('/api/v1/webinars/assets/official-stamp', { method: 'HEAD', cache: 'no-store' })
      .then((r) => setHasServerStamp(r.ok))
      .catch(() => setHasServerStamp(false));
  }, [currentVer]);

  useEffect(() => {
    if (!rawImg) return;
    let cancelled = false;
    processStampPhotoToTransparentPng(rawImg, sensitivity, rotateDeg)
      .then((res) => {
        if (!cancelled) {
          setPreviewUrl(res.dataUrl);
          setBlob(res.blob);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [rawImg, sensitivity, rotateDeg]);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setRawImg(img);
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(f);
  }

  async function saveStamp() {
    if (!blob || !previewUrl) return;
    setBusy(true);
    setMsg('');
    try {
      if (request) {
        await request('/api/v1/manager/webinars/official-stamp-json', {
          method: 'POST',
          body: JSON.stringify({ png_base64: previewUrl }),
        });
      } else {
        const fd = new FormData();
        fd.append('file', blob, 'official-stamp.png');
        const tk = resolveToken();
        const headers: Record<string, string> = {};
        if (tk) headers['Authorization'] = `Bearer ${tk}`;
        const r = await fetch('/api/v1/manager/webinars/official-stamp', {
          method: 'POST',
          headers,
          credentials: 'include',
          body: fd,
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.message || 'خطا در ذخیره مهر');
      }
      setCurrentVer(Date.now());
      setHasServerStamp(true);
      setRawImg(null);
      setPreviewUrl('');
      setBlob(null);
      if (fileRef.current) fileRef.current.value = '';
      setMsg(t('مهر و امضای واقعی شرکت با پس‌زمینه شفاف روی تمامی گواهی‌های وبینار ذخیره شد.', 'Real company stamp & signature saved on all webinar certificates.'));
    } catch (err: any) {
      setMsg(err?.message || t('ذخیره مهر انجام نشد.', 'Failed to save stamp.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="desk-item" style={{ marginBottom: 14 }}>
      <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#0f4c3a' }}>
        {t('مهر و امضای واقعی گواهی حضور وبینار (حذف خودکار پس‌زمینه کاغذ)', 'Official Webinar Certificate Stamp & Signature (Auto Background Removal)')}
        {hasServerStamp ? ` · ${t('فعال ✓', 'Active ✓')}` : ''}
      </summary>
      <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        <p style={{ margin: 0, fontSize: '0.88rem', color: '#3b544a' }}>
          {t(
            'عکس مهر و امضای واقعی مؤسسه را انتخاب کنید تا پس‌زمینه سفید کاغذ به‌طور خودکار شفاف شود و دقیقاً همان مهر و امضا روی نسخه وب و PDF گواهی قرار بگیرد.',
            'Select the real company stamp & signature photo; white paper background is removed automatically for both web and PDF certificates.',
          )}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <input ref={fileRef} type="file" accept="image/*" onChange={onFileChange} />
        </div>

        {previewUrl && (
          <div style={{ display: 'grid', gap: 10, padding: 14, borderRadius: 12, border: '1px solid #d7c79a', background: '#fbf7eb' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
              <label style={{ fontSize: '0.82rem' }}>
                {t('حساسیت حذف پس‌زمینه:', 'Background cleanup:')} <strong>{sensitivity}</strong>
                <input
                  type="range"
                  min={10}
                  max={55}
                  value={sensitivity}
                  onChange={(e) => setSensitivity(Number(e.target.value))}
                  style={{ display: 'block', width: 170 }}
                />
              </label>
              <label style={{ fontSize: '0.82rem' }}>
                {t('زاویه چرخش:', 'Rotation:')} <strong>{rotateDeg}°</strong>
                <input
                  type="range"
                  min={-25}
                  max={25}
                  value={rotateDeg}
                  onChange={(e) => setRotateDeg(Number(e.target.value))}
                  style={{ display: 'block', width: 170 }}
                />
              </label>
            </div>
            <div style={{ textAlign: 'center', padding: 10, background: 'radial-gradient(circle, #fffef9, #f5eedb)', borderRadius: 10, border: '1px dashed #b89242' }}>
              <img src={previewUrl} alt={t('پیش‌نمایش مهر شفاف', 'Transparent stamp preview')} style={{ maxHeight: 150, maxWidth: '100%', objectFit: 'contain' }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="solid" disabled={busy} onClick={() => void saveStamp()}>
                {busy ? t('در حال ذخیره…', 'Saving…') : t('ذخیره مهر واقعی روی گواهی‌ها', 'Save Real Stamp to Certificates')}
              </button>
              <button type="button" className="outline" disabled={busy} onClick={() => { setRawImg(null); setPreviewUrl(''); setBlob(null); }}>
                {t('انصراف', 'Cancel')}
              </button>
            </div>
          </div>
        )}

        {hasServerStamp && !previewUrl && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 10, borderRadius: 10, background: '#fbf7eb', border: '1px solid #dfd3b0' }}>
            <img
              src={`/api/v1/webinars/assets/official-stamp?v=${currentVer}`}
              alt={t('مهر واقعی فعال', 'Active real stamp')}
              style={{ maxHeight: 96, maxWidth: 220, objectFit: 'contain' }}
            />
            <span style={{ fontSize: '0.84rem', color: '#14523d', fontWeight: 700 }}>
              {t('این مهر و امضای واقعی هم‌اکنون روی تمام گواهی‌های وبینار (وب و PDF) نمایش داده می‌شود.', 'This exact real stamp & signature is live on all webinar certificates.')}
            </span>
          </div>
        )}

        {msg && <p role="status" style={{ margin: 0, fontWeight: 600, color: '#0f4c3a' }}>{msg}</p>}
      </div>
    </details>
  );
}
