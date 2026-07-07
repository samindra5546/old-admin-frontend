export const TripType = {
  OneWay: 1,
  RoundTrip: 2,
  MultiCity: 3
};

export const BaggageTypes = {
  Cabin: 1,
  CheckIn: 2
};

export const SegmentType = {
  Domestic: 1,
  International: 2
};

export const PassengerType = {
  Adult: 1,
  Child: 2,
  Infant: 3
};

export const TripTypeOptions = [
  { id: TripType.OneWay, name: 'One-way' },
  { id: TripType.RoundTrip, name: 'Round Trip' },
  { id: TripType.MultiCity, name: 'Multi City' }
];

export const SegmentTypeOptions = [
  { id: SegmentType.Domestic, name: 'Domestic' },
  { id: SegmentType.International, name: 'International' }
];

export const BaggageTypeOptions = [
  { id: BaggageTypes.Cabin, name: 'Cabin' },
  { id: BaggageTypes.CheckIn, name: 'Check-in' }
];

export const PassengerTypeOptions = [
  { id: PassengerType.Adult, name: 'Adult' },
  { id: PassengerType.Child, name: 'Child' },
  { id: PassengerType.Infant, name: 'Infant' }
];

export const DestinationRegion = {
  SouthAsia: 1,
  SoutheastAsia: 2,
  EastAsia: 3,
  FarEast: 4,
  CentralAsia: 5,
  MiddleEast: 6,
  WesternAsia: 7,
  Domestic: 8,
  Europe: 9
};

export const DestinationRegionOptions = [
  { id: DestinationRegion.SouthAsia, name: 'South Asia' },
  { id: DestinationRegion.SoutheastAsia, name: 'Southeast Asia' },
  { id: DestinationRegion.EastAsia, name: 'East Asia' },
  { id: DestinationRegion.FarEast, name: 'Far East' },
  { id: DestinationRegion.CentralAsia, name: 'Central Asia' },
  { id: DestinationRegion.MiddleEast, name: 'Middle East' },
  { id: DestinationRegion.WesternAsia, name: 'Western Asia' },
  { id: DestinationRegion.Domestic, name: 'Domestic' },
  { id: DestinationRegion.Europe, name: 'Europe' }
];

