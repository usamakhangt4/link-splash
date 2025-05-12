"use client";

import {useRef, useState} from "react";
import {QRCode} from "react-qrcode-logo";
import {Button} from "@/components/ui/button";

interface QRCodeCardProps {
  url: string;
  profilePicUrl?: string;
  title?: string;
}

export function QRCodeCard({url, profilePicUrl, title}: QRCodeCardProps) {
  const qrRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const svg = qrRef.current?.querySelector("svg");
      if (!svg) return;
      const svgData = new XMLSerializer().serializeToString(svg);
      const img = new window.Image();
      img.src = "data:image/svg+xml;base64," + btoa(svgData);
      await new Promise((resolve) => {
        img.onload = resolve;
      });
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const link = document.createElement("a");
      link.download = `qrcode-${title || "link"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-2 border rounded p-4">
      <div ref={qrRef} className="bg-white p-2 rounded">
        <QRCode
          value={url}
          size={200}
          logoImage={profilePicUrl}
          logoWidth={50}
          logoHeight={50}
          logoPadding={2}
          qrStyle="dots"
          eyeRadius={5}
        />
      </div>
      <Button onClick={handleExport} disabled={exporting} variant="outline" size="sm">
        {exporting ? "Exporting..." : "Export QR Code"}
      </Button>
    </div>
  );
} 