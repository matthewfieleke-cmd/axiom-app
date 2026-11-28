import { useCallback, useEffect, useState } from 'react';
import type { SubjectId } from '../types/curriculum';
import { isValidSubjectId } from '../engine/progress';

export type AppRoute =
  | { view: 'home' }
  | { view: 'subject'; subjectId: SubjectId }
  | { view: 'lesson'; lessonId: string }
  | { view: 'connections' };

export function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { view: 'home' };

  const parts = cleaned.split('/').filter(Boolean);
  if (parts[0] === 'subject' && parts[1] && isValidSubjectId(parts[1])) {
    return { view: 'subject', subjectId: parts[1] };
  }
  if (parts[0] === 'lesson' && parts[1]) {
    return { view: 'lesson', lessonId: decodeURIComponent(parts[1]) };
  }
  if (parts[0] === 'connections') {
    return { view: 'connections' };
  }
  return { view: 'home' };
}

export function routeToHash(route: AppRoute): string {
  switch (route.view) {
    case 'home':
      return '#/';
    case 'subject':
      return `#/subject/${route.subjectId}`;
    case 'lesson':
      return `#/lesson/${encodeURIComponent(route.lessonId)}`;
    case 'connections':
      return '#/connections';
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { view: 'home' }
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
    }
  }, []);

  return { route, navigate };
}
