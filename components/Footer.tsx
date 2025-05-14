import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full text-center py-6 text-fuchsia-500 text-sm border-t border-fuchsia-100 dark:border-fuchsia-900 bg-background/80 mt-8 rounded-b-2xl fixed bottom-0">
      <span className="font-allura text-lg">&copy; {new Date().getFullYear()} LinkSplash</span> &mdash; Made with love for creators everywhere.
    </footer>
  );
};

export default Footer;

