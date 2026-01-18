import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { createCollaborativeDocument } from './useCollaborativeEditor';
import { type ResolutionConfig } from '@resogen/shared';
import { formatDate, getRandomInt } from '@resogen/shared';
import { COOKIE_KEYS, safeParseJson } from '@/app/lib/constants';

export const MEETING_NUMBER_KEY = 'meeting-number';
export const RESOLUTION_NUMBER_KEY = 'resolution-number';
export const RESOLUTION_YEAR_KEY = 'resolution-year';
export const SEQUENCE_NUMBER_KEY = 'sequence-number';
export const COMMITTEE_KEY = 'committee';
export const DATE_KEY = 'date';
export const TITLE_KEY = 'title';

interface ResolutionEntry {
  id: string;
  name: string;
}

export function useResolutions() {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [createdResolutions, setCreatedResolutions] = useState<
    ResolutionEntry[]
  >([]);
  const [visitedResolutions, setVisitedResolutions] = useState<
    ResolutionEntry[]
  >([]);

  useEffect(() => {
    const created = safeParseJson<ResolutionEntry[]>(
      Cookies.get(COOKIE_KEYS.RESOLUTIONS),
      [],
    );
    const visited = safeParseJson<ResolutionEntry[]>(
      Cookies.get(COOKIE_KEYS.VISITED_RESOLUTIONS),
      [],
    ).filter((item) => !created.some((c) => c.id === item.id));
    setCreatedResolutions(created);
    setVisitedResolutions(visited);
  }, []);

  const addResolutionToCookies = (newId: string, resolutionName: string) => {
    if (!newId || !resolutionName) {
      return;
    }

    const resolutions = safeParseJson<ResolutionEntry[]>(
      Cookies.get(COOKIE_KEYS.RESOLUTIONS),
      [],
    );

    if (!resolutions.some((r) => r.id === newId)) {
      resolutions.push({ id: newId, name: resolutionName });
      Cookies.set(COOKIE_KEYS.RESOLUTIONS, JSON.stringify(resolutions), {
        expires: 365,
      });
      setCreatedResolutions(resolutions);
    }
  };

  const handleNew = (resolutionName: string, committee: string, date: Date) => {
    setIsCreating(true);
    const id = crypto.randomUUID();

    const { doc } = createCollaborativeDocument(id);

    const config: ResolutionConfig = {
      resolutionName,
      committee,
      date: formatDate(date),
      resolutionNumber: getRandomInt(1000, 10000).toString(),
      sequenceNumber: `${date
        .getFullYear()
        .toString()
        .slice(-2)}-${getRandomInt(10000, 100000).toString()}`,
      resolutionYear: date.getFullYear().toString(),
      meetingNumber: getRandomInt(1000, 10000).toString(),
    };

    doc.getText(`config-${TITLE_KEY}`).insert(0, config.resolutionName);
    doc.getText(`config-${COMMITTEE_KEY}`).insert(0, config.committee);
    doc.getText(`config-${DATE_KEY}`).insert(0, config.date);
    doc
      .getText(`config-${RESOLUTION_NUMBER_KEY}`)
      .insert(0, config.resolutionNumber);
    doc
      .getText(`config-${SEQUENCE_NUMBER_KEY}`)
      .insert(0, config.sequenceNumber);
    doc
      .getText(`config-${RESOLUTION_YEAR_KEY}`)
      .insert(0, config.resolutionYear);
    doc.getText(`config-${MEETING_NUMBER_KEY}`).insert(0, config.meetingNumber);

    addResolutionToCookies(id, resolutionName);
    router.push(`/edit/${id}`);
  };

  const handleDeleteCreated = (id: string) => {
    const newResolutions = createdResolutions.filter((r) => r.id !== id);
    Cookies.set(COOKIE_KEYS.RESOLUTIONS, JSON.stringify(newResolutions), {
      expires: 365,
    });
    setCreatedResolutions(newResolutions);
  };

  const handleDeleteVisited = (id: string) => {
    const newResolutions = visitedResolutions.filter((r) => r.id !== id);
    Cookies.set(
      COOKIE_KEYS.VISITED_RESOLUTIONS,
      JSON.stringify(newResolutions),
      { expires: 365 },
    );
    setVisitedResolutions(newResolutions);
  };

  return {
    isCreating,
    createdResolutions,
    visitedResolutions,
    handleNew,
    handleDeleteCreated,
    handleDeleteVisited,
  };
}
