// Canonical registry for OverageIndex 8-language static i18n (16 pages + 404.html).

export const DEFAULT_LOCALE = 'en';

export const LOCALE_META = Object.freeze([
  Object.freeze({
    code: 'en',
    slug: 'en',
    htmlLang: 'en',
    hreflang: 'en',
    nativeName: 'English',
    shortLabel: 'EN',
    homePath: '/',
    methodologyPath: '/methodology/'
  }),
  Object.freeze({
    code: 'zh-CN',
    slug: 'zh-cn',
    htmlLang: 'zh-CN',
    hreflang: 'zh-CN',
    nativeName: '简体中文',
    shortLabel: '简中',
    homePath: '/zh-cn/',
    methodologyPath: '/zh-cn/methodology/'
  }),
  Object.freeze({
    code: 'zh-TW',
    slug: 'zh-tw',
    htmlLang: 'zh-TW',
    hreflang: 'zh-TW',
    nativeName: '繁體中文',
    shortLabel: '繁中',
    homePath: '/zh-tw/',
    methodologyPath: '/zh-tw/methodology/'
  }),
  Object.freeze({
    code: 'ja',
    slug: 'ja',
    htmlLang: 'ja',
    hreflang: 'ja',
    nativeName: '日本語',
    shortLabel: '日本語',
    homePath: '/ja/',
    methodologyPath: '/ja/methodology/'
  }),
  Object.freeze({
    code: 'ko',
    slug: 'ko',
    htmlLang: 'ko',
    hreflang: 'ko',
    nativeName: '한국어',
    shortLabel: '한국어',
    homePath: '/ko/',
    methodologyPath: '/ko/methodology/'
  }),
  Object.freeze({
    code: 'de',
    slug: 'de',
    htmlLang: 'de',
    hreflang: 'de',
    nativeName: 'Deutsch',
    shortLabel: 'DE',
    homePath: '/de/',
    methodologyPath: '/de/methodology/'
  }),
  Object.freeze({
    code: 'es',
    slug: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    nativeName: 'Español',
    shortLabel: 'ES',
    homePath: '/es/',
    methodologyPath: '/es/methodology/'
  }),
  Object.freeze({
    code: 'fr',
    slug: 'fr',
    htmlLang: 'fr',
    hreflang: 'fr',
    nativeName: 'Français',
    shortLabel: 'FR',
    homePath: '/fr/',
    methodologyPath: '/fr/methodology/'
  })
]);

export const LOCALES_BY_SLUG = Object.freeze(
  Object.fromEntries(LOCALE_META.map((loc) => [loc.slug, loc]))
);

export const LOCALES_BY_CODE = Object.freeze(
  Object.fromEntries(LOCALE_META.map((loc) => [loc.code, loc]))
);
