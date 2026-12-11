import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';
import type { AccessibilitySettings } from '../types/api';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontSize: 'MEDIUM',
  highContrast: false,
  reducedMotion: false,
  textFirstMode: false,
  readableWidth: true,
};

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  updateSettings: (partial: Partial<AccessibilitySettings>) => Promise<void>;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const FONT_SCALE_MAP: Record<AccessibilitySettings['fontSize'], string> = {
  SMALL: '0.92',
  MEDIUM: '1',
  LARGE: '1.12',
  EXTRA_LARGE: '1.25',
};

function applyAccessibilityToDom(settings: AccessibilitySettings) {
  const root = document.documentElement;
  root.style.setProperty('--oryn-font-scale', FONT_SCALE_MAP[settings.fontSize]);
  root.classList.toggle('oryn-high-contrast', settings.highContrast);
  root.classList.toggle('oryn-reduced-motion', settings.reducedMotion);
  root.classList.toggle('oryn-text-first', settings.textFirstMode);
}

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const saved = localStorage.getItem('oryn_a11y');
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch {
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    applyAccessibilityToDom(settings);
    localStorage.setItem('oryn_a11y', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{ settings: AccessibilitySettings }>('/users/me/accessibility')
      .then((res) => setSettings(res.settings))
      .catch(() => {
        // Keep local settings if offline
      });
  }, [user]);

  const updateSettings = async (partial: Partial<AccessibilitySettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    if (user) {
      try {
        const res = await apiRequest<{ settings: AccessibilitySettings }>(
          '/users/me/accessibility',
          {
            method: 'PATCH',
            body: JSON.stringify(partial),
          }
        );
        setSettings(res.settings);
      } catch {
        // Already applied locally
      }
    }
  };

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
}
