import { memo } from 'react';
import { MoonStar, SunMedium } from 'lucide-react';

const ThemeToggle = memo(function ThemeToggle({ theme, setTheme }) {
  return (
    <button
      className="btn-icon"
      onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      aria-label="toggle theme"
    >
      {theme === 'dark' ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
    </button>
  );
});

export default ThemeToggle;
