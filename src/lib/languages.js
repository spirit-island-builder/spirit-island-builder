// Every language the Builder can translate generated text into, in the order
// the language buttons show them. `name` is the language's own name for itself.
//
// Adding a language: add it here, add its catalog at
// static/template/_global/js/i18n/<code>.js, add the code to
// SUPPORTED_LANGUAGES in static/template/_global/js/common.js, and load the
// catalog wherever the others are loaded. `npm run checkI18n` reports any of
// those that were missed.
export const languages = [
  { code: "en", name: "English" },
  { code: "de", name: "Deutsch" },
  { code: "pl", name: "Polski" },
  { code: "fr", name: "Français" },
  { code: "zh", name: "中文" },
  { code: "hu", name: "Magyar" },
  { code: "ar", name: "عربي" },
  { code: "ko", name: "한국어" },
  { code: "ja", name: "日本語" },
];

export const languageCodes = languages.map((language) => language.code);
