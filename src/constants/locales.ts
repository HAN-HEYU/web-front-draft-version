export const APP_LOCALES = ['zh-CN', 'zh-TW', 'en-US', 'ja-JP'] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_APP_LOCALE: AppLocale = 'zh-CN';

export const APP_LOCALE_OPTIONS: Array<{ value: AppLocale; label: string }> = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁體中文' },
  { value: 'en-US', label: 'English' },
  { value: 'ja-JP', label: '日本語' },
];

const localeLabelMap: Record<AppLocale, string> = APP_LOCALE_OPTIONS.reduce(
  (result, item) => ({
    ...result,
    [item.value]: item.label,
  }),
  {} as Record<AppLocale, string>,
);

export function isAppLocale(value?: string): value is AppLocale {
  return APP_LOCALES.includes(value as AppLocale);
}

export function resolveAppLocale(value?: string): AppLocale {
  return isAppLocale(value) ? value : DEFAULT_APP_LOCALE;
}

export function getLocaleLabel(value?: string): string {
  return localeLabelMap[resolveAppLocale(value)];
}
