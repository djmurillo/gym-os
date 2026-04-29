"use client";

import { QRCodeSVG } from "qrcode.react";

type MemberQrCodeProps = {
  value: string;
  size?: number;
};

export function MemberQrCode({ value, size = 200 }: MemberQrCodeProps) {
  return (
    <div className="flex flex-col items-center gap-2" data-testid="member-qr-code">
      <div className="rounded-lg bg-white p-3">
        <QRCodeSVG
          value={value}
          size={size}
          level="M"
          bgColor="#ffffff"
          fgColor="#000000"
        />
      </div>
      <p
        className="font-mono text-xs text-muted-foreground"
        data-testid="member-qr-value"
      >
        {value}
      </p>
    </div>
  );
}
