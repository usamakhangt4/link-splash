"use client";

import {useState, useEffect} from "react";
import {useAuthState} from "react-firebase-hooks/auth";
import {useRouter} from "next/navigation";
import {auth, db} from "@/lib/firebase";
import {doc, getDoc, setDoc, query, collection, where, getDocs, updateDoc} from "firebase/firestore";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import Image from "next/image";

export default function ProfilePage() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [initialUsername, setInitialUsername] = useState("");
  const [suggested, setSuggested] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      // Suggest username from displayName or email
      let base =
        user.displayName?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
        user.email?.split("@")[0] ||
        user.uid.substring(0, 8);
      setSuggested(base);
      // Try to fetch existing public profile
      getDoc(doc(db, "publicProfiles", base)).then((snap) => {
        if (snap.exists()) {
          setUsername(snap.id);
          setInitialUsername(snap.id);
        } else {
          setUsername(base);
          setInitialUsername("");
        }
      });
    }
  }, [user]);

  const checkUsernameUnique = async (name: string) => {
    if (!name) return false;
    const q = query(collection(db, "publicProfiles"), where("slug", "==", name));
    const docs = await getDocs(q);
    return docs.empty;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSaving(true);
    const clean = username.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!clean) {
      setStatus("Username cannot be empty or contain special characters.");
      setSaving(false);
      return;
    }
    if (clean !== username) setUsername(clean);
    if (clean !== initialUsername) {
      setChecking(true);
      const unique = await checkUsernameUnique(clean);
      setChecking(false);
      if (!unique) {
        setStatus("That username is already taken.");
        setSaving(false);
        return;
      }
    }
    try {
      await setDoc(doc(db, "publicProfiles", clean), {
        slug: clean,
        uid: user!.uid,
        displayName: user!.displayName || "",
        photoURL: user!.photoURL || "",
        email: user!.email || "",
        updatedAt: new Date(),
      });
      // Also update the username (slug) in the user's own document
      await setDoc(doc(db, "users", user!.uid), {
        username: clean,
      }, {merge: true});
      setInitialUsername(clean);
      setStatus("Profile updated!");
    } catch (err) {
      setStatus("Error saving profile. Try again.");
    }
    setSaving(false);
  };

  if (loading || !user) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-lg mx-auto mt-12 p-6 rounded-2xl bg-white/80 dark:bg-fuchsia-950/60 shadow-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900">
      <h1 className="text-3xl font-allura tracking-wide text-primary mb-6 text-center">Profile & Settings</h1>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-col items-center mb-4">
          {user.photoURL && (
            <Image src={user.photoURL} alt="Profile" width={64} height={64} className="rounded-full border shadow mb-2" />
          )}
          <div className="font-semibold text-lg">{user.displayName || user.email}</div>
          <div className="text-muted-foreground text-sm">{user.email}</div>
        </div>
        <div>
          <Label htmlFor="username">Username (public profile link)</Label>
          <div className="flex gap-2 mt-1">
            <Input
              id="username"
              value={username}
              onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ""))}
              placeholder={suggested}
              disabled={saving}
              autoComplete="off"
            />
            <Button type="submit" disabled={saving || checking} className="min-w-[100px]">
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Your public profile: <span className="font-mono">/u/{username || suggested}</span>
          </div>
        </div>
        {status && <div className="text-center text-sm text-fuchsia-600 mt-2">{status}</div>}
      </form>
    </div>
  );
} 