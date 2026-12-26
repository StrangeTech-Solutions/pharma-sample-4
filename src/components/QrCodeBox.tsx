import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

interface QrCodeBoxProps {
  value: string;
  size?: number;
  label?: string;
  showDownload?: boolean;
  fileName?: string;
  className?: string;
}

export const QrCodeBox: React.FC<QrCodeBoxProps> = ({
  value,
  size = 180,
  label,
  showDownload = false,
  fileName = 'medical-store-qr.png',
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'https://medverify-up.in', {
      width: Math.max(size * 2, 480),
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch((err) => console.error('QR generation failed:', err));
    return () => {
      active = false;
    };
  }, [value, size]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <div
        className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
        style={{ width: size + 18, height: size + 18 }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={label || 'Pharmacy Website QR Code'}
            className="h-full w-full rounded-lg object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
            Generating...
          </div>
        )}
      </div>
      {label && <span className="text-center text-xs font-medium text-slate-600">{label}</span>}
      {showDownload && dataUrl && (
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100"
        >
          <Download className="h-3.5 w-3.5" />
          Download QR (PNG)
        </button>
      )}
    </div>
  );
};
