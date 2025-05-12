"use client";

import {useParams} from "next/navigation";
import {useDocument, useCollection} from "react-firebase-hooks/firestore";
import {db} from "@/lib/firebase";
import {doc, collection, query, orderBy} from "firebase/firestore";
import {useEffect, useState} from "react";
import {QRCodeCard} from "@/components/QRCodeCard";
import {Button} from "@/components/ui/button";
import {useTheme} from "next-themes";
import {DarkModeToggle} from "@/components/DarkModeToggle";

export default function PublicProfilePage() {
  const {slug} = useParams<{slug: string}>();
  const [profileSnap, profileLoading, profileError] = useDocument(
    doc(db, "publicProfiles", slug)
  );
  const [linksSnap, linksLoading, linksError] = useCollection(
    profileSnap?.exists()
      ? query(
        collection(db, "users", profileSnap.data()?.uid, "links"),
        orderBy("order", "asc")
      )
      : null
  );

  // View mode: 'list' or 'grid'
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const {setTheme, theme} = useTheme();

  // Load preference from profile, then localStorage
  useEffect(() => {
    if (profileSnap?.exists()) {
      const pref = profileSnap.data()?.viewMode;
      if (pref === 'grid' || pref === 'list') {
        setViewMode(pref);
      }
      // Theme support
      const themePref = profileSnap.data()?.theme;
      if (themePref === 'light' || themePref === 'dark') {
        setTheme(themePref);
        return;
      }
    }
    // fallback to localStorage
    const localPref = typeof window !== 'undefined' ? localStorage.getItem('viewMode') : null;
    if (localPref === 'grid' || localPref === 'list') {
      setViewMode(localPref);
    }
    // fallback theme
    const localTheme = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
    if (localTheme === 'light' || localTheme === 'dark') {
      setTheme(localTheme);
    }
  }, [profileSnap, setTheme]);

  // Save preference to localStorage
  const handleToggleView = (mode: 'list' | 'grid') => {
    setViewMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('viewMode', mode);
    }
  };

  if (profileLoading || linksLoading) return <div className="p-8">Loading...</div>;
  if (profileError) return <div className="p-8 text-red-500">Error: {profileError.message}</div>;
  if (!profileSnap?.exists()) return <div className="p-8">Profile not found.</div>;

  const profile = profileSnap.data();

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center space-x-4 mb-8">
        {profile.profilePicUrl && (
          <img src={profile.profilePicUrl} alt="Profile" className="w-16 h-16 rounded-full border shadow" />
        )}
        <div>
          <h1 className="text-3xl font-allura tracking-wide text-primary">{profile.displayName || slug}</h1>
          <div className="text-muted-foreground">@{slug}</div>
        </div>
        <div className="ml-auto">
          <DarkModeToggle />
        </div>
      </div>
      <div className="flex gap-2 mb-6">
        <Button
          variant={viewMode === 'list' ? 'default' : 'outline'}
          onClick={() => handleToggleView('list')}
        >
          List View
        </Button>
        <Button
          variant={viewMode === 'grid' ? 'default' : 'outline'}
          onClick={() => handleToggleView('grid')}
        >
          QR Grid
        </Button>
      </div>
      <h2 className="text-lg font-bold mb-4">Links</h2>
      {linksError && <div className="text-red-500">Error: {linksError.message}</div>}
      {linksSnap && linksSnap.empty && <div>No links yet.</div>}
      {linksSnap && !linksSnap.empty && (
        viewMode === 'list' ? (
          <ul className="space-y-4">
            {linksSnap.docs.map((doc) => {
              const link = doc.data();
              return (
                <li key={doc.id} className="card flex items-center space-x-4">
                  {link.faviconUrl && (
                    <img src={link.faviconUrl} alt="favicon" className="w-6 h-6 rounded" />
                  )}
                  <a href={link.url} className="font-medium text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-primary" target="_blank" rel="noopener noreferrer">
                    {link.title || link.url}
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {linksSnap.docs.map((doc) => {
              const link = doc.data();
              return (
                <div key={doc.id} className="card">
                  <QRCodeCard
                    url={link.url}
                    profilePicUrl={profile.profilePicUrl}
                    title={link.title}
                  />
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
} 