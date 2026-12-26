export interface CountryStationItem {
  code: string;
  name: string;
  stations?: string;
}

export interface RegionDirectoryItem {
  title: string;
  countries: CountryStationItem[];
}

export interface ExpansionCountryItem {
  code: string;
  name: string;
}

export interface PresenceFAQItem {
  question: string;
  answer: string;
}
