# LinkSplash

LinkSplash is a modern, magical, and inclusive link-sharing SPA built with Next.js 15, Tailwind CSS, ShadCN UI, Magic UI, @dnd-kit, and Firebase. Effortlessly share, organize, and showcase your favorite links with a beautiful, gender-neutral, and accessible design.

## ✨ Features
- **Google Authentication** (Firebase Auth)
- **Drag-and-drop Dashboard** (powered by @dnd-kit)
- **Firestore Data Model** for user links, preferences, and profiles
- **QR Code Cards** for easy sharing
- **Public Profile Pages** (shareable at `/u/[username]`)
- **Theme & View Mode Preferences** (light/dark, list/grid)
- **Custom Favicons & Profile Images** (Firebase Storage)
- **Responsive, Accessible, and Inclusive UI**
- **Magic UI & ShadCN UI** for beautiful, modern components

## 🚀 Getting Started

1. **Clone the repo:**
   ```bash
   git clone https://github.com/your-username/link-splash.git
   cd link-splash
   ```
2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```
3. **Set up Firebase:**
   - Create a Firebase project.
   - Add your config to a `.env.local` file:
     ```env
     NEXT_PUBLIC_API_KEY=...
     NEXT_PUBLIC_AUTH_DOMAIN=...
     NEXT_PUBLIC_PROJECT_ID=...
     NEXT_PUBLIC_STORAGE_BUCKET=...
     NEXT_PUBLIC_MESSAGING_SENDER_ID=...
     NEXT_PUBLIC_APP_ID=...
     NEXT_PUBLIC_MEASUREMENT_ID=...
     ```
4. **Run the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   ```
5. **Open [http://localhost:3000](http://localhost:3000) to view the app.**

## 🦄 Design Philosophy
- **Magical, soft, and inviting**: Pastel gradients, gentle shadows, and playful accents.
- **Gender-neutral & inclusive**: Copy and visuals are welcoming to everyone.
- **Modern & accessible**: Responsive, keyboard-friendly, and color-contrast aware.

## 🛠️ Tech Stack
- [Next.js 15 (App Router)](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [ShadCN UI](https://ui.shadcn.com/)
- [Magic UI](https://magicui.design/)
- [@dnd-kit](https://dndkit.com/)
- [Firebase (Auth, Firestore, Storage)](https://firebase.google.com/)

## 🤝 Contributing
Pull requests and issues are welcome! Please help us make LinkSplash even better for creators everywhere.

---

_Made with love for creators everywhere. ✨_
