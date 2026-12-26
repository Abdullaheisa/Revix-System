export interface SearchStationDefinition {
  code: string;
  name: string;
  nameAr: string;
  type: 'AIRPORT' | 'CITY';
  country: string;
  city: string;
}

export interface SupplierLocationMapping {
  supplierLocationRef: string;
  stationCode: string;
}

// One destination definition shared by every company's branch mapping.
export const searchStations: SearchStationDefinition[] = [
  {
    code: 'AIRPORT:AUA',
    name: 'Queen Beatrix International Airport (AUA)',
    nameAr: 'مطار الملكة بياتريكس الدولي (AUA)',
    type: 'AIRPORT', country: 'AW', city: 'Oranjestad',
  },
  {
    code: 'CITY:AW:ORANJESTAD',
    name: 'Oranjestad City Centre', nameAr: 'وسط مدينة أورانجيستاد',
    type: 'CITY', country: 'AW', city: 'Oranjestad',
  },
];
