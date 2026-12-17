// PreviewContext.tsx - SINGLE SOURCE OF TRUTH for preview mode
// This context ensures ALL components share the same preview state
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGlobalSearchParams } from 'expo-router';

// Storage keys
const PREVIEW_MODE_KEY = 'preview_mode_active';
const PREVIEW_TOKEN_KEY = 'preview_token';
const PREVIEW_PERSONS_KEY = 'preview_persons';
const PREVIEW_LINKS_KEY = 'preview_links';

interface Person {
  id: string;
  first_name: string;
  last_name: string;
  gender: string;
  birth_date?: string;
}

interface FamilyLink {
  id: string;
  person_id_1: string;
  person_id_2: string;
  link_type: string;
}

interface PreviewContextType {
  isPreviewMode: boolean;
  isLoading: boolean;
  previewPersons: Person[];
  previewLinks: FamilyLink[];
  previewToken: string | null;
  enterPreviewMode: () => Promise<void>;
  exitPreviewMode: () => Promise<void>;
  setPreviewData: (persons: Person[], links: FamilyLink[], token: string) => Promise<void>;
  /** Re-read AsyncStorage into React state (after delete/edit on another screen). */
  syncFromStorage: () => Promise<void>;
}

const PreviewContext = createContext<PreviewContextType | undefined>(undefined);

function isPreviewFlag(value: unknown): boolean {
  if (Array.isArray(value)) return value.includes('true');
  return value === 'true';
}

export function PreviewProvider({ children }: { children: ReactNode }) {
  // Global params: root layout does not see nested ?preview=true via useLocalSearchParams
  const params = useGlobalSearchParams();
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [previewPersons, setPreviewPersons] = useState<Person[]>([]);
  const [previewLinks, setPreviewLinks] = useState<FamilyLink[]>([]);
  const [previewToken, setPreviewToken] = useState<string | null>(null);

  // Sync flag + hydrate from storage when URL enters preview.
  // NEVER wipe storage here when the flag is absent — that race-clears data
  // while the tree screen is still creating/loading the demo session.
  useEffect(() => {
    const checkPreviewMode = async () => {
      const urlPreview = isPreviewFlag(params.preview);

      if (urlPreview) {
        console.log('[PreviewContext] URL has preview=true → PREVIEW MODE');
        await AsyncStorage.setItem(PREVIEW_MODE_KEY, 'true');

        const token = await AsyncStorage.getItem(PREVIEW_TOKEN_KEY);
        const personsStr = await AsyncStorage.getItem(PREVIEW_PERSONS_KEY);
        const linksStr = await AsyncStorage.getItem(PREVIEW_LINKS_KEY);

        setPreviewToken(token);
        setPreviewPersons(personsStr ? JSON.parse(personsStr) : []);
        setPreviewLinks(linksStr ? JSON.parse(linksStr) : []);
        setIsPreviewMode(true);
      } else {
        console.log('[PreviewContext] No preview param → flag off (storage kept until explicit exit)');
        setIsPreviewMode(false);
      }

      setIsLoading(false);
    };

    checkPreviewMode();
  }, [params.preview]);

  const enterPreviewMode = useCallback(async () => {
    console.log('[PreviewContext] Entering preview mode');
    await AsyncStorage.setItem(PREVIEW_MODE_KEY, 'true');
    setIsPreviewMode(true);
  }, []);

  const exitPreviewMode = useCallback(async () => {
    console.log('[PreviewContext] Exiting preview mode - clearing ALL preview data');
    await AsyncStorage.removeItem(PREVIEW_MODE_KEY);
    await AsyncStorage.removeItem(PREVIEW_TOKEN_KEY);
    await AsyncStorage.removeItem(PREVIEW_PERSONS_KEY);
    await AsyncStorage.removeItem(PREVIEW_LINKS_KEY);
    setIsPreviewMode(false);
    setPreviewPersons([]);
    setPreviewLinks([]);
    setPreviewToken(null);
  }, []);

  const setPreviewData = useCallback(async (persons: Person[], links: FamilyLink[], token: string) => {
    console.log('[PreviewContext] Setting preview data:', persons.length, 'persons');
    await AsyncStorage.setItem(PREVIEW_TOKEN_KEY, token);
    await AsyncStorage.setItem(PREVIEW_PERSONS_KEY, JSON.stringify(persons));
    await AsyncStorage.setItem(PREVIEW_LINKS_KEY, JSON.stringify(links));
    setPreviewToken(token);
    setPreviewPersons(persons);
    setPreviewLinks(links);
  }, []);

  const syncFromStorage = useCallback(async () => {
    const token = await AsyncStorage.getItem(PREVIEW_TOKEN_KEY);
    const personsStr = await AsyncStorage.getItem(PREVIEW_PERSONS_KEY);
    const linksStr = await AsyncStorage.getItem(PREVIEW_LINKS_KEY);
    console.log(
      '[PreviewContext] syncFromStorage persons=',
      personsStr ? JSON.parse(personsStr).length : 0
    );
    setPreviewToken(token);
    setPreviewPersons(personsStr ? JSON.parse(personsStr) : []);
    setPreviewLinks(linksStr ? JSON.parse(linksStr) : []);
  }, []);

  return (
    <PreviewContext.Provider
      value={{
        isPreviewMode,
        isLoading,
        previewPersons,
        previewLinks,
        previewToken,
        enterPreviewMode,
        exitPreviewMode,
        setPreviewData,
        syncFromStorage,
      }}
    >
      {children}
    </PreviewContext.Provider>
  );
}

export function usePreview() {
  const context = useContext(PreviewContext);
  if (context === undefined) {
    throw new Error('usePreview must be used within a PreviewProvider');
  }
  return context;
}

export function usePreviewPersons(): Person[] {
  const { isPreviewMode, previewPersons } = usePreview();
  return isPreviewMode ? previewPersons : [];
}

export function usePreviewLinks(): FamilyLink[] {
  const { isPreviewMode, previewLinks } = usePreview();
  return isPreviewMode ? previewLinks : [];
}
