import { useAccessibility } from '../contexts/AccessibilityContext';
import type { AccessibilitySettings } from '../types/api';

export function AccessibilityPage() {
  const { settings, updateSettings } = useAccessibility();

  const fontSizes: Array<{ value: AccessibilitySettings['fontSize']; label: string }> = [
    { value: 'SMALL', label: 'Small (92%)' },
    { value: 'MEDIUM', label: 'Default (100%)' },
    { value: 'LARGE', label: 'Large (112%)' },
    { value: 'EXTRA_LARGE', label: 'Extra Large (125%)' },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-oryn-navy">
          Accessibility Settings
        </h1>
        <p className="mt-1 text-sm text-oryn-slate">
          Customize typography, contrast, motion, and text-first presentation. Changes
          apply immediately and persist to your account.
        </p>
      </div>

      <div className="oryn-card p-6 rounded-2xl bg-white border border-oryn-border space-y-6">
        {/* Font Size */}
        <div>
          <h2 className="text-sm font-semibold text-oryn-navy mb-2">
            Typography Scale
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {fontSizes.map((fs) => (
              <button
                key={fs.value}
                type="button"
                aria-pressed={settings.fontSize === fs.value}
                onClick={() => updateSettings({ fontSize: fs.value })}
                className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  settings.fontSize === fs.value
                    ? 'bg-oryn-navy text-white border-oryn-navy'
                    : 'bg-oryn-soft text-oryn-navy border-oryn-border hover:bg-slate-100'
                }`}
              >
                {fs.label}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-4 pt-4 border-t border-oryn-border">
          {[
            {
              key: 'highContrast' as const,
              title: 'High-Contrast Mode',
              desc: 'Increases border weight and text contrast for easier visual distinction.',
            },
            {
              key: 'reducedMotion' as const,
              title: 'Reduced Motion',
              desc: 'Disables smooth scrolling and interface transitions.',
            },
            {
              key: 'textFirstMode' as const,
              title: 'Text-First & Low-Bandwidth Mode',
              desc: 'Prioritizes textual concept graphs and hides decorative visual charts.',
            },
            {
              key: 'readableWidth' as const,
              title: 'Readable Line Width',
              desc: 'Constrains reading containers to a comfortable measure for comprehension.',
            },
          ].map((item) => {
            const enabled = settings[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 p-4 rounded-xl bg-oryn-soft border border-oryn-border"
              >
                <div>
                  <div className="text-sm font-semibold text-oryn-navy">
                    {item.title}
                  </div>
                  <p className="text-xs text-oryn-slate mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  onClick={() => updateSettings({ [item.key]: !enabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    enabled ? 'bg-oryn-blue' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
