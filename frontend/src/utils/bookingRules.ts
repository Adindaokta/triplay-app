export interface ServiceCartItem {
  id: number;
  price: number;
  quantity: number;
}

export function calculateBasePrice(paxPrice: number, participants: number): number {
  if (participants < 1) return 0;
  return paxPrice * participants;
}

export function calculateServicesTotal(services: ServiceCartItem[]): number {
  return services.reduce((acc, curr) => acc + (curr.price * (curr.quantity || 1)), 0);
}

export function calculateBookingTotal(
  paxPrice: number,
  participants: number,
  services: ServiceCartItem[]
): { basePrice: number; servicesTotal: number; grandTotal: number } {
  const basePrice = calculateBasePrice(paxPrice, participants);
  const servicesTotal = calculateServicesTotal(services);
  return {
    basePrice,
    servicesTotal,
    grandTotal: basePrice + servicesTotal,
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount).replace('IDR', 'Rp');
}
