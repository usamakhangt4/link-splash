'use client';

import {useState} from 'react';
import NextImage from 'next/image';
import {Button} from '@/components/ui/button';
import {useSortable} from '@dnd-kit/sortable';
import {CSS} from '@dnd-kit/utilities';
import {deleteDoc} from 'firebase/firestore';
import {useRouter} from 'next/navigation';
import {auth, linkDocRef} from '@/lib/firebase';
import {useAuthState} from 'react-firebase-hooks/auth';
import {Card} from './ui/card';
import {QRCode} from 'react-qrcode-logo';

interface LinkCardProps {
  id: string;
  url: string;
  title: string;
  faviconUrl?: string;
  profilePicUrl?: string;
  order: number;
  isPublic?: boolean;
  onDelete?: () => void;
}

export function LinkCard({
  id,
  url,
  title,
  faviconUrl,
  profilePicUrl,
  order,
  isPublic = false,
  onDelete
}: LinkCardProps) {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const [showQR, setShowQR] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({id});

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleDelete = async () => {
    if (!user) return;
    try {
      await deleteDoc(linkDocRef(user.uid, id));
      onDelete?.();
      router.refresh();
    } catch (error) {
      console.error('Error deleting link:', error);
    }
  };

  const handleExportQR = async () => {
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      const svg = document.querySelector(`#qr-${id} svg`);
      if (!svg) return;

      const svgData = new XMLSerializer().serializeToString(svg);
      const img = new Image();
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);

      await new Promise((resolve) => {
        img.onload = resolve;
      });

      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);

      const link = document.createElement('a');
      link.download = `qrcode-${title}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error exporting QR code:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...(!isPublic ? listeners : {})}
      className="p-4 relative group"
    >
      <div className="flex items-center space-x-4">
        {faviconUrl && (
          <NextImage
            src={faviconUrl}
            alt={title}
            width={32}
            height={32}
            className="rounded"
          />
        )}
        <div className="flex-1">
          <h3 className="font-medium">{title}</h3>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:underline"
          >
            {url}
          </a>
        </div>
        {!isPublic && (
          <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowQR(!showQR)}
            >
              {showQR ? 'Hide QR' : 'Show QR'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        )}
      </div>

      {showQR && (
        <div className="mt-4 flex flex-col items-center space-y-2">
          <div id={`qr-${id}`}>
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
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportQR}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export QR Code'}
          </Button>
        </div>
      )}
    </Card>
  );
} 