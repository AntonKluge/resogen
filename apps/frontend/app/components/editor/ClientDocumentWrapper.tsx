'use client';

import { useEffect } from 'react';
import Cookies from 'js-cookie';
import { COOKIE_KEYS, safeParseJson } from '@/app/lib/constants';

interface ResolutionEntry {
  id: string;
  name: string;
}

interface ClientDocumentWrapperProps {
  id: string;
  children: React.ReactNode;
}

export default function ClientDocumentWrapper({
  id,
  children,
}: ClientDocumentWrapperProps) {
  useEffect(() => {
    const userResolutions = safeParseJson<ResolutionEntry[]>(
      Cookies.get(COOKIE_KEYS.RESOLUTIONS),
      [],
    );

    if (!userResolutions.some((r) => r.id === id)) {
      const visitedResolutions = safeParseJson<ResolutionEntry[]>(
        Cookies.get(COOKIE_KEYS.VISITED_RESOLUTIONS),
        [],
      );

      if (!visitedResolutions.some((r) => r.id === id)) {
        visitedResolutions.push({ id, name: '' });
        Cookies.set(
          COOKIE_KEYS.VISITED_RESOLUTIONS,
          JSON.stringify(visitedResolutions),
          { expires: 365 },
        );
      }
    }
  }, [id]);

  return <>{children}</>;
}
