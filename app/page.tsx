"use client";

import {Navbar} from "@/components/Navbar";
import {auth} from "@/lib/firebase";
import {useAuthState} from "react-firebase-hooks/auth";
import {signInWithPopup} from "firebase/auth";
import {useRouter} from "next/navigation";
import {Button} from "@/components/ui/button";
import {GoogleAuthProvider} from "firebase/auth";
import {AuroraText} from "@/components/magicui/aurora-text";
import {SparklesText} from "@/components/magicui/sparkles-text";
import {BentoGrid, BentoCard} from "@/components/magicui/bento-grid";
import {QrCode, Palette, MousePointerClick} from "lucide-react";

export default function Home() {
  const [user, loading] = useAuthState(auth);
  const provider = new GoogleAuthProvider();
  const router = useRouter();

  if (loading) {
    return (
      <main className="flex h-screen flex-col items-center justify-center bg-background">
        <div className="animate-pulse">Loading...</div>
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <div className="flex flex-col min-h-screen relative bg-gradient-to-b from-pink-50 via-fuchsia-50 to-background dark:from-fuchsia-950/60 dark:via-pink-900/40 dark:to-background">
        {/* Magic UI background effect */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          {/* You can swap this for <Particles /> or <warp-background /> if you have those components */}
          <div className="absolute inset-0 bg-gradient-to-br from-pink-100/60 via-fuchsia-100/40 to-transparent dark:from-fuchsia-900/40 dark:via-pink-900/20 dark:to-transparent" />
        </div>
        <main className="flex-grow flex flex-col items-center justify-center w-full">
          <section className="w-full flex flex-col items-center text-center pt-16 pb-8">
            <h1 className="text-5xl md:text-6xl font-allura tracking-wide mb-2">
              <AuroraText speed={1.5} colors={["#FE8BBB", "#9E7AFF", "#38bdf8"]}>
                LinkSplash
              </AuroraText>
            </h1>
            <SparklesText className="text-xl md:text-2xl font-medium mb-6" sparklesCount={16} colors={{first: "#FE8BBB", second: "#9E7AFF"}}>
              Effortless, beautiful link sharing for creators who shine.
            </SparklesText>
            <div className="mb-10">
              {user ? (
                <Button
                  size="lg"
                  className="px-8 py-4 text-lg font-semibold shadow-pink-200/40 shadow-lg bg-gradient-to-r from-pink-400 via-fuchsia-400 to-indigo-400 text-white rounded-full focus:outline-none focus:ring-2 focus:ring-pink-400"
                  onClick={() => router.push("/dashboard")}
                >
                  Go to Dashboard
                </Button>
              ) : (
                <Button
                  onClick={() => signInWithPopup(auth, provider)}
                  size="lg"
                  className="px-8 py-4 text-lg font-semibold shadow-pink-200/40 shadow-lg bg-gradient-to-r from-pink-400 via-fuchsia-400 to-indigo-400 text-white rounded-full focus:outline-none focus:ring-2 focus:ring-pink-400"
                >
                  Get Started
                </Button>
              )}
            </div>
          </section>
          <section className="w-full max-w-4xl mx-auto mb-16 px-4">
            <BentoGrid className="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 auto-rows-[14rem] gap-6">
              <BentoCard
                name="Smart Link Sorting"
                description="Easily reorder your links with smooth drag and drop every time."
                Icon={MousePointerClick}
                background={null}
                className="col-span-1 overflow-visible bg-white/80 dark:bg-fuchsia-950/60 border-2 border-pink-200 dark:border-pink-700 rounded-2xl shadow-pink-200/30 shadow-lg"
                href="/dashboard"
                cta="Try it"
              />
              <BentoCard
                name="QR Cards for Sharing"
                description="Share your links anywhere with beautiful, personalized QR cards."
                Icon={QrCode}
                background={null}
                className="col-span-1 overflow-visible bg-white/80 dark:bg-fuchsia-950/60 border-2 border-fuchsia-200 dark:border-fuchsia-700 rounded-2xl shadow-fuchsia-200/30 shadow-lg"
                href="/dashboard"
                cta="See QR"
              />
              <BentoCard
                name="Customizable Themes"
                description="Switch between light and dark or create your own style with ease."
                Icon={Palette}
                background={null}
                className="col-span-1 overflow-visible bg-white/80 dark:bg-fuchsia-950/60 border-2 border-indigo-200 dark:border-indigo-700 rounded-2xl shadow-indigo-200/30 shadow-lg"
                href="/dashboard"
                cta="Personalize"
              />
            </BentoGrid>
          </section>
        </main>
        <footer className="w-full text-center py-6 text-fuchsia-500 text-sm border-t border-fuchsia-100 dark:border-fuchsia-900 bg-background/80 mt-auto">
          <span className="font-allura text-lg">&copy; {new Date().getFullYear()} LinkSplash</span> &mdash; Made with love for creators everywhere.
        </footer>
      </div>
    </>
  );
}
