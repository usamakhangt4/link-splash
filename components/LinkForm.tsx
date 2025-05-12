'use client';

import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {useAuthState} from 'react-firebase-hooks/auth';
import {auth, linksColRef, linkDocRef, customFaviconsRef} from '@/lib/firebase';
import {addDoc, updateDoc} from 'firebase/firestore';
import {uploadBytes, getDownloadURL} from 'firebase/storage';
import {useRouter} from 'next/navigation';

interface LinkFormProps {
  initialData?: {
    id: string;
    url: string;
    title: string;
    faviconUrl?: string;
    profilePicUrl?: string;
  };
  onSuccess?: () => void;
}

export function LinkForm({initialData, onSuccess}: LinkFormProps) {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    url: initialData?.url || '',
    title: initialData?.title || '',
    faviconUrl: initialData?.faviconUrl || '',
    profilePicUrl: initialData?.profilePicUrl || '',
  });
  const [customFavicon, setCustomFavicon] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      let faviconUrl = formData.faviconUrl;

      if (customFavicon) {
        const faviconRef = customFaviconsRef(user.uid, initialData?.id || 'new');
        await uploadBytes(faviconRef, customFavicon);
        faviconUrl = await getDownloadURL(faviconRef);
      }

      const linkData = {
        ...formData,
        faviconUrl,
        updatedAt: new Date(),
      };

      if (initialData) {
        await updateDoc(linkDocRef(user.uid, initialData.id), linkData);
      } else {
        await addDoc(linksColRef(user.uid), {
          ...linkData,
          createdAt: new Date(),
          order: 0,
        });
      }

      onSuccess?.();
      router.refresh();
    } catch (error) {
      console.error('Error saving link:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="url">URL</Label>
        <Input
          id="url"
          type="url"
          required
          value={formData.url}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, url: e.target.value})}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          required
          value={formData.title}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, title: e.target.value})}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="favicon">Custom Favicon (optional)</Label>
        <Input
          id="favicon"
          type="file"
          accept="image/*"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomFavicon(e.target.files?.[0] || null)}
        />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : initialData ? 'Update Link' : 'Add Link'}
      </Button>
    </form>
  );
} 