type PersonDeletedListener = (personId: string) => void;

const listeners = new Set<PersonDeletedListener>();

export function notifyPersonDeleted(personId: string) {
  listeners.forEach((listener) => listener(personId));
}

export function onPersonDeleted(listener: PersonDeletedListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
