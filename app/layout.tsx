import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/geist';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@/styles/paper.css';
import '@/styles/sections.css';
import '@/styles/responsive.css';
import '@/styles/print.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
