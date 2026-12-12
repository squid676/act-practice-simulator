import { useCallback, useEffect, useState } from 'react';
import { getData, useAppData } from './lib/storage';
import { getAttempt } from './lib/session';
import { Driver } from './driver/Driver';
import { Dashboard } from './screens/Dashboard';
import { Results } from './screens/Results';
import { Review } from './screens/Review';

export type Route =
  | { name: 'dashboard' }
  | { name: 'driver'; attemptId: string }
  | { name: 'results'; attemptId: string }
  | { name: 'review'; attemptId: string; sectionId: string; index?: number };

const ROUTE_KEY = 'tdps.v1.route';

function initialRoute(): Route {
  const d = getData();
  const active = getAttempt(d, d.activeAttemptId);
  // An unfinished sitting always reopens in the test driver (it will show the "Session Restored" prompt).
  if (active && active.status === 'in-progress') return { name: 'driver', attemptId: active.id };
  try {
    const saved = JSON.parse(sessionStorage.getItem(ROUTE_KEY) ?? 'null') as Route | null;
    if (saved && saved.name !== 'driver' && (saved.name === 'dashboard' || getAttempt(d, saved.attemptId))) return saved;
  } catch { /* ignore */ }
  return { name: 'dashboard' };
}

export function App() {
  const [route, setRoute] = useState<Route>(initialRoute);
  const data = useAppData();

  useEffect(() => {
    try { sessionStorage.setItem(ROUTE_KEY, JSON.stringify(route)); } catch { /* ignore */ }
    document.title = route.name === 'driver' ? 'Test in Progress | Practice Simulator'
      : route.name === 'dashboard' ? 'My Online Tests | Practice Simulator'
        : route.name === 'results' ? 'Results | Practice Simulator' : 'Answer Review | Practice Simulator';
    window.scrollTo(0, 0);
  }, [route]);

  const exitDriver = useCallback(() => {
    setRoute((r) => {
      if (r.name !== 'driver') return r;
      const a = getAttempt(getData(), r.attemptId);
      return a && a.status === 'completed' ? { name: 'results', attemptId: a.id } : { name: 'dashboard' };
    });
  }, []);

  if (route.name === 'driver') return <Driver key={route.attemptId} attemptId={route.attemptId} onExit={exitDriver} />;
  if (route.name === 'results') return <Results attemptId={route.attemptId} go={setRoute} />;
  if (route.name === 'review') return <Review attemptId={route.attemptId} sectionId={route.sectionId} index={route.index ?? 0} go={setRoute} />;
  void data;
  return <Dashboard go={setRoute} />;
}
