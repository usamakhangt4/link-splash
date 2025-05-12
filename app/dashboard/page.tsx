"use client";

import {useAuthState} from "react-firebase-hooks/auth";
import {useCollection} from "react-firebase-hooks/firestore";
import {auth, linksColRef, linkDocRef, db} from "@/lib/firebase";
import {useRouter} from "next/navigation";
import {useEffect, useState} from "react";
import {LinkForm} from "@/components/LinkForm";
import Image from "next/image";
import {deleteDoc, updateDoc, doc} from "firebase/firestore";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {CSS} from "@dnd-kit/utilities";
import {QRCodeCard} from "@/components/QRCodeCard";
import {useTheme} from "next-themes";
import {DarkModeToggle} from "@/components/DarkModeToggle";
import {Button} from "@/components/ui/button";
import {Navbar} from "@/components/Navbar";

type Link = {
  id: string;
  url: string;
  title: string;
  faviconUrl?: string;
  profilePicUrl?: string;
  order?: number;
};

function SortableLinkItem({id, link, onEdit, onDelete}: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({id});

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="flex items-center space-x-4 p-2 border rounded bg-background cursor-move"
    >
      {link.faviconUrl && (
        <Image src={link.faviconUrl} alt="favicon" width={24} height={24} />
      )}
      <div className="flex-1">
        <div className="font-medium">{link.title}</div>
        <a href={link.url} className="text-sm text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">{link.url}</a>
      </div>
      <button
        className="text-xs text-blue-500 hover:underline"
        onClick={() => onEdit()}
        type="button"
      >
        Edit
      </button>
      <button
        className="text-xs text-red-500 hover:underline ml-2"
        onClick={() => onDelete()}
        type="button"
      >
        Delete
      </button>
    </li>
  );
}

export default function DashboardPage() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const [editing, setEditing] = useState<any | null>(null);
  const [localLinks, setLocalLinks] = useState<Link[]>([]);
  const [showQR, setShowQR] = useState<string | null>(null);
  const {setTheme, theme} = useTheme();
  const [viewModePref, setViewModePref] = useState<'list' | 'grid'>('list');

  // Fetch user's links
  const [linksSnap, linksLoading, linksError] = useCollection(
    user ? linksColRef(user.uid) : null
  );

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  // Keep localLinks in sync with Firestore
  useEffect(() => {
    if (linksSnap) {
      const links = linksSnap.docs
        .map((doc) => ({id: doc.id, ...doc.data()} as Link))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setLocalLinks(links);
    }
  }, [linksSnap]);

  // Load user preferences
  useEffect(() => {
    if (user) {
      // Fetch preferences from Firestore (if needed)
      // For now, just use localStorage fallback
      const localView = typeof window !== 'undefined' ? localStorage.getItem('viewMode') : null;
      if (localView === 'grid' || localView === 'list') {
        setViewModePref(localView);
      }
      const localTheme = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
      if (localTheme === 'light' || localTheme === 'dark') {
        setTheme(localTheme);
      }
    }
  }, [user, setTheme]);

  const handleEdit = (doc: any) => {
    setEditing({
      id: doc.id,
      ...doc,
    });
  };

  const handleDelete = async (docId: string) => {
    if (!user) return;
    await deleteDoc(linkDocRef(user.uid, docId));
  };

  const handleFormSuccess = () => {
    setEditing(null);
    router.refresh();
  };

  // DnD-kit setup
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event: any) => {
    const {active, over} = event;
    if (!over || active.id === over.id) return;
    const oldIndex = localLinks.findIndex((l) => l.id === active.id);
    const newIndex = localLinks.findIndex((l) => l.id === over.id);
    const newLinks = arrayMove(localLinks, oldIndex, newIndex);
    setLocalLinks(newLinks);
    // Persist new order in Firestore
    if (user) {
      await Promise.all(
        newLinks.map((link, idx) =>
          updateDoc(linkDocRef(user.uid, link.id), {order: idx})
        )
      );
    }
  };

  // Save preferences to Firestore and localStorage
  const handleSetTheme = async (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme);
    }
    if (user) {
      await updateDoc(doc(db, 'users', user.uid), {theme: newTheme});
      // Optionally update publicProfiles as well
      if (user.displayName) {
        await updateDoc(doc(db, 'publicProfiles', user.displayName), {theme: newTheme});
      }
    }
  };

  const handleSetViewMode = async (mode: 'list' | 'grid') => {
    setViewModePref(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('viewMode', mode);
    }
    if (user) {
      await updateDoc(doc(db, 'users', user.uid), {viewMode: mode});
      if (user.displayName) {
        await updateDoc(doc(db, 'publicProfiles', user.displayName), {viewMode: mode});
      }
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-pink-50 via-fuchsia-50 to-background dark:from-fuchsia-950/60 dark:via-pink-900/40 dark:to-background py-8 px-2 md:px-0">
        <div className="max-w-2xl mx-auto p-4 rounded-2xl bg-white/80 dark:bg-fuchsia-950/60 shadow-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900 relative overflow-hidden">
          {/* Magical gradient highlight */}
          <div className="absolute -top-8 -left-8 w-40 h-40 bg-gradient-to-br from-pink-200/40 via-fuchsia-200/30 to-indigo-200/20 rounded-full blur-2xl opacity-60 pointer-events-none z-0" />
          <h1 className="text-3xl md:text-4xl font-allura tracking-wide text-primary mb-6 text-center drop-shadow-md relative z-10">Your Links Dashboard</h1>
          <div className="flex flex-wrap items-center gap-4 mb-8 justify-center relative z-10">
            <span>Theme:</span>
            <Button
              variant={theme === 'light' ? 'default' : 'outline'}
              onClick={() => handleSetTheme('light')}
              className="transition-all"
            >
              Light
            </Button>
            <Button
              variant={theme === 'dark' ? 'default' : 'outline'}
              onClick={() => handleSetTheme('dark')}
              className="transition-all"
            >
              Dark
            </Button>
            <DarkModeToggle />
            <span className="ml-6">View Mode:</span>
            <Button
              variant={viewModePref === 'list' ? 'default' : 'outline'}
              onClick={() => handleSetViewMode('list')}
              className="transition-all"
            >
              List
            </Button>
            <Button
              variant={viewModePref === 'grid' ? 'default' : 'outline'}
              onClick={() => handleSetViewMode('grid')}
              className="transition-all"
            >
              Grid
            </Button>
          </div>
          {/* Form Card with border and shadow */}
          <div className="mb-12 rounded-xl border-2 border-fuchsia-100 dark:border-fuchsia-900 bg-white/90 dark:bg-transparent shadow-lg p-4 md:p-6 relative z-10">
            <LinkForm initialData={editing || undefined} onSuccess={handleFormSuccess} />
            {editing && (
              <button
                className="mt-2 text-sm text-gray-500 underline focus:outline-none focus:ring-2 focus:ring-primary"
                onClick={() => setEditing(null)}
              >
                Cancel edit
              </button>
            )}
          </div>
          <div className="space-y-6 relative z-10">
            {linksLoading && <div>Loading your links...</div>}
            {linksError && <div className="text-red-500">Error: {linksError.message}</div>}
            {localLinks.length === 0 && !linksLoading && (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="mb-4 text-5xl">🔗</div>
                <div className="text-lg text-fuchsia-500 font-semibold mb-2">No links yet</div>
                <div className="text-muted-foreground mb-4">Add your first link above to get started!</div>
              </div>
            )}
            {localLinks.length > 0 && (
              viewModePref === 'list' ? (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={localLinks.map((l) => l.id)} strategy={verticalListSortingStrategy}>
                    <ul className="space-y-6">
                      {localLinks.map((link) => (
                        <li key={link.id} className="flex flex-col gap-2 group transition-all duration-200 bg-white/90 dark:bg-fuchsia-950/70 border-2 border-fuchsia-100 dark:border-fuchsia-900 rounded-xl shadow-md hover:shadow-2xl hover:border-fuchsia-400 hover:scale-[1.03] p-4 md:p-6 cursor-pointer">
                          <div className="flex items-center space-x-4 cursor-move">
                            {link.faviconUrl && (
                              <Image src={link.faviconUrl} alt="favicon" width={28} height={28} className="rounded" />
                            )}
                            <div className="flex-1">
                              <div className="font-semibold text-fuchsia-700 dark:text-fuchsia-200 group-hover:text-fuchsia-500 transition-all">{link.title}</div>
                              <a href={link.url} className="text-sm text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-primary" target="_blank" rel="noopener noreferrer">{link.url}</a>
                            </div>
                            <Button size="sm" variant="outline" className="text-xs text-blue-500 hover:bg-blue-100/60 dark:hover:bg-fuchsia-900/40 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all" onClick={() => handleEdit(link)}>
                              Edit
                            </Button>
                            <Button size="sm" variant="outline" className="text-xs text-red-500 hover:bg-red-100/60 dark:hover:bg-fuchsia-900/40 focus:outline-none focus:ring-2 focus:ring-red-400 transition-all" onClick={() => handleDelete(link.id)}>
                              Delete
                            </Button>
                            <Button size="sm" variant="outline" className="text-xs text-green-500 hover:bg-green-100/60 dark:hover:bg-fuchsia-900/40 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all" onClick={() => setShowQR(showQR === link.id ? null : link.id)}>
                              {showQR === link.id ? "Hide QR" : "Show QR"}
                            </Button>
                          </div>
                          {showQR === link.id && (
                            <div className="mt-2">
                              <QRCodeCard url={link.url} profilePicUrl={link.profilePicUrl} title={link.title} />
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </SortableContext>
                </DndContext>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {localLinks.map((link) => (
                    <div key={link.id} className="bg-white/90 dark:bg-fuchsia-950/70 border-2 border-fuchsia-100 dark:border-fuchsia-900 rounded-xl shadow-md hover:shadow-2xl hover:border-fuchsia-400 hover:scale-[1.03] p-4 md:p-6 flex flex-col items-center transition-all duration-200">
                      <QRCodeCard url={link.url} profilePicUrl={link.profilePicUrl} title={link.title} />
                      <div className="mt-2 font-semibold text-fuchsia-700 dark:text-fuchsia-200 text-center group-hover:text-fuchsia-500 transition-all">{link.title}</div>
                      <a href={link.url} className="text-xs text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-primary text-center" target="_blank" rel="noopener noreferrer">{link.url}</a>
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="outline" className="text-xs text-blue-500 hover:bg-blue-100/60 dark:hover:bg-fuchsia-900/40 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all" onClick={() => handleEdit(link)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs text-red-500 hover:bg-red-100/60 dark:hover:bg-fuchsia-900/40 focus:outline-none focus:ring-2 focus:ring-red-400 transition-all" onClick={() => handleDelete(link.id)}>
                          Delete
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs text-green-500 hover:bg-green-100/60 dark:hover:bg-fuchsia-900/40 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all" onClick={() => setShowQR(showQR === link.id ? null : link.id)}>
                          {showQR === link.id ? "Hide QR" : "Show QR"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
        <footer className="w-full text-center py-6 text-fuchsia-500 text-sm border-t border-fuchsia-100 dark:border-fuchsia-900 bg-background/80 mt-8 rounded-b-2xl">
          <span className="font-allura text-lg">&copy; {new Date().getFullYear()} LinkSplash</span> &mdash; Made with love for creators everywhere.
        </footer>
      </div>
    </>
  );
} 