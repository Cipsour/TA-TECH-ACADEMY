import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/** QR dạng SVG (nét, in đẹp). `value` không bao giờ chứa mật khẩu. */
export function QrCode({ value, size = 120, label }: { value: string; size?: number; label: string }) {
  const [svg, setSvg] = useState<string>('');
  useEffect(() => {
    let alive = true;
    QRCode.toString(value, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' })
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setSvg(''));
    return () => {
      alive = false;
    };
  }, [value]);
  return <div role="img" aria-label={label} style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
