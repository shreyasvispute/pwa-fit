import { useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { WorkoutScreen } from './screens/WorkoutScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { RoutineEditor } from './screens/RoutineEditor';
import { ComicBurstHost } from './components/ComicBurst';
import { haptic } from './lib/haptics';
import type { DayId, WorkoutDay } from './data/workouts';

type Route =
  | { name: 'home' }
  | { name: 'workout'; day: WorkoutDay }
  | { name: 'history' }
  | { name: 'routine'; dayId?: DayId };

export function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });

  const go = (next: Route) => {
    haptic.light();
    setRoute(next);
  };

  // `key` on the wrapper restarts the entrance animation per route change.
  const routeKey =
    route.name +
    ('day' in route ? `-${route.day.id}` : '') +
    ('dayId' in route ? `-${route.dayId ?? ''}` : '');

  return (
    <div className="min-h-full">
      <div key={routeKey} className="route-enter min-h-full">
        {route.name === 'home' && (
          <HomeScreen
            onPickDay={(day) => go({ name: 'workout', day })}
            onOpenHistory={() => go({ name: 'history' })}
            onOpenRoutine={(dayId) => go({ name: 'routine', dayId })}
          />
        )}
        {route.name === 'workout' && (
          <WorkoutScreen day={route.day} onExit={() => go({ name: 'home' })} />
        )}
        {route.name === 'history' && (
          <HistoryScreen onBack={() => go({ name: 'home' })} />
        )}
        {route.name === 'routine' && (
          <RoutineEditor initialDay={route.dayId} onExit={() => go({ name: 'home' })} />
        )}
      </div>
      <ComicBurstHost />
    </div>
  );
}
