/**
 * Instant offline Famille Martin demo for Aperçu mode.
 * Used when the backend is cold / unreachable so the tree still paints.
 */
export const LOCAL_PREVIEW_TOKEN = 'local-preview-martin-v1';

export const LOCAL_PREVIEW_PERSONS = [
  {
    id: 'local-jean',
    first_name: 'Jean',
    last_name: 'MARTIN',
    gender: 'male',
    birth_date: '1940-05-15',
    is_preview: true,
  },
  {
    id: 'local-marie',
    first_name: 'Marie',
    last_name: 'MARTIN',
    gender: 'female',
    birth_date: '1942-08-22',
    is_preview: true,
  },
  {
    id: 'local-pierre',
    first_name: 'Pierre',
    last_name: 'MARTIN',
    gender: 'male',
    birth_date: '1965-03-10',
    is_preview: true,
  },
  {
    id: 'local-sophie',
    first_name: 'Sophie',
    last_name: 'MARTIN',
    gender: 'female',
    birth_date: '1968-11-28',
    is_preview: true,
  },
  {
    id: 'local-lucas',
    first_name: 'Lucas',
    last_name: 'MARTIN',
    gender: 'male',
    birth_date: '1995-07-04',
    is_preview: true,
  },
  {
    id: 'local-emma',
    first_name: 'Emma',
    last_name: 'MARTIN',
    gender: 'female',
    birth_date: '1998-01-19',
    is_preview: true,
  },
];

export const LOCAL_PREVIEW_LINKS = [
  { id: 'local-l1', person_id_1: 'local-jean', person_id_2: 'local-marie', link_type: 'spouse' },
  { id: 'local-l2', person_id_1: 'local-jean', person_id_2: 'local-pierre', link_type: 'parent' },
  { id: 'local-l3', person_id_1: 'local-marie', person_id_2: 'local-pierre', link_type: 'parent' },
  { id: 'local-l4', person_id_1: 'local-pierre', person_id_2: 'local-sophie', link_type: 'spouse' },
  { id: 'local-l5', person_id_1: 'local-pierre', person_id_2: 'local-lucas', link_type: 'parent' },
  { id: 'local-l6', person_id_1: 'local-sophie', person_id_2: 'local-lucas', link_type: 'parent' },
  { id: 'local-l7', person_id_1: 'local-pierre', person_id_2: 'local-emma', link_type: 'parent' },
  { id: 'local-l8', person_id_1: 'local-sophie', person_id_2: 'local-emma', link_type: 'parent' },
];

export function getLocalPreviewDemo() {
  return {
    token: LOCAL_PREVIEW_TOKEN,
    persons: LOCAL_PREVIEW_PERSONS,
    links: LOCAL_PREVIEW_LINKS,
  };
}

export function isLocalPreviewToken(token: string | null | undefined): boolean {
  return !token || token === LOCAL_PREVIEW_TOKEN || token.startsWith('local-preview-');
}
