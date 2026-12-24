import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeBadgeProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
}

export const QrCodeBadge: React.FC<QrCodeBadgeProps> = ({
  value,
  size = 92,
  darkColor = '#14213d',
  lightColor = '#f7f3e8',
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [value, size, darkColor, lightColor]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-md border border-[#14213d]/18 bg-[#f7f3e8] flex items-center justify-center font-mono text-[9px] text-[#5e6574] ${className}`}
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={`QR code linking to ${value}`}
      className={`rounded-md border border-[#14213d]/15 bg-[#f7f3e8] block shrink-0 ${className}`}
    />
  );
};
