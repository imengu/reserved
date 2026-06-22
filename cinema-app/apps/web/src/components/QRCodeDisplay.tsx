'use client';
import { QRCodeSVG } from 'qrcode.react';

export default function QRCodeDisplay({ value }: { value: string }) {
  return (
    <div className="bg-white p-3 rounded-lg flex-shrink-0">
      <QRCodeSVG value={value} size={120} />
    </div>
  );
}
