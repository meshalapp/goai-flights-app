export type FlightsParams = {
  origin?: string; destination?: string;
  departDate?: string; returnDate?: string;
  adults?: string | number; children?: string | number; infants?: string | number;
  cabin?: string; language?: string; currency?: string;
  hideHeader?: boolean; embedded?: boolean;
};

export function buildFlightsUrl(
  base = 'https://flights.goaiapp.com',
  p: FlightsParams
) {
  const q = new URLSearchParams();
  const add = (k: string, v?: any) =>
    v !== undefined && v !== '' ? q.set(k, String(v)) : null;

  // Map cabin class to numeric values
  const mapCabinClass = (cabin?: string) => {
    switch (cabin) {
      case 'economy': return '0';
      case 'premium': return '1';
      case 'business': return '2';
      case 'first': return '3';
      default: return '0';
    }
  };

  add('origin_iata', p.origin);
  add('destination_iata', p.destination);
  add('depart_date', p.departDate);
  add('return_date', p.returnDate);
  add('adults', p.adults ?? 1);
  add('children', p.children ?? 0);
  add('infants', p.infants ?? 0);
  add('trip_class', mapCabinClass(p.cabin));
  add('locale', p.language);
  add('currency', p.currency);

  if (p.hideHeader) add('hideHeader', 'true');
  if (p.embedded) add('embedded', 'true');

  const qs = q.toString();
  return qs ? `${base}?${qs}` : base;
}
