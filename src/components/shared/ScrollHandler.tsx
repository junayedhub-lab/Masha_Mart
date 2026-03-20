import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// This component handles scrolling to top on new page navigations
// and restoring scroll position on back button clicks, even when data loads asynchronously.
export default function ScrollHandler() {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  const scrollPositions = useRef<Record<string, number>>({});

  // Record scroll position before unmounting/navigating away
  useEffect(() => {
    const handleScroll = () => {
      scrollPositions.current[pathname] = window.scrollY;
    };
    
    // We throttle saving scroll position for performance
    let timeoutId: any;
    const throttledScroll = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(handleScroll, 100);
    };

    window.addEventListener('scroll', throttledScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', throttledScroll);
      if (timeoutId) clearTimeout(timeoutId);
      // Guarantee we save the final scroll position on unmount/route change
      handleScroll();
    };
  }, [pathname]);

  // Handle restoration or scroll-to-top
  useEffect(() => {
    if (navType === 'PUSH' || navType === 'REPLACE') {
      window.scrollTo(0, 0);
    } else if (navType === 'POP') {
      const savedPos = scrollPositions.current[pathname] || 0;
      
      // If we need to restore scroll down the page, wait for potential async data to load
      if (savedPos > 0) {
        window.scrollTo(0, savedPos);
        
        let attempts = 0;
        const interval = setInterval(() => {
          // If the browser hasn't reached the saved position (due to short page height), keep trying
          // as the height might expand when data finishes loading.
          if (window.scrollY < savedPos && document.documentElement.scrollHeight > window.innerHeight) {
            window.scrollTo(0, savedPos);
          }
          
          attempts++;
          if (attempts > 15) clearInterval(interval); // Give up after 1.5 seconds
        }, 100);
        
        return () => clearInterval(interval);
      } else {
        window.scrollTo(0, 0);
      }
    }
  }, [pathname, navType]);

  return null;
}
