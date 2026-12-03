import { Country, Language } from "@/types";

  
export function getCountryCode(countriesWithCode:Country[]|null , country: string) {
    if (countriesWithCode)
      return countriesWithCode.find((item) => item.country === country)?.code;
  }
export function getLanguageCode(languagesWithCode:Language[]|null, language: string) {
    if (languagesWithCode)
      return languagesWithCode.find((item) => item.language === language)?.code;
  }

export function getCountryFromCode(countriesWithCode:Country[]|null , code: string|undefined) {
    if (countriesWithCode)
      return countriesWithCode.find((item) => item.code === code)?.country;
  }
  
  export function getLanguageFromCode(languagesWithCode:Language[]|null, code: string|undefined) {
    if (languagesWithCode)
      return languagesWithCode.find((item) => item.code === code)?.language;
  }