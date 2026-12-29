import { DEMO_ACCOUNTS } from '@/constants/auth';
import { DUMMY_JSON_ENDPOINTS, INITIAL_DRIVER_SEED_COUNT } from '@/constants/dispatch';
import type { ParcelProduct, Shipment, ShipmentPriority } from '@/types/shipment';
import { roundCurrency } from '@/utils/formatters';

interface DummyJsonAddress {
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

interface DummyJsonCompany {
  name?: string;
}

interface DummyJsonUser {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  address: DummyJsonAddress;
  company?: DummyJsonCompany;
}

interface DummyJsonCartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
}

interface DummyJsonCart {
  id: number;
  products: DummyJsonCartProduct[];
  discountedTotal: number;
}

interface DummyJsonUsersResponse {
  users: DummyJsonUser[];
}

interface DummyJsonCartsResponse {
  carts: DummyJsonCart[];
}

const PRIORITY_ROTATION: readonly ShipmentPriority[] = [
  'Express',
  'Standard',
  'Fragile',
  'Standard',
  'Express',
];

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status} ${response.statusText}) for ${url}`);
  }
  return (await response.json()) as T;
}

function mapProducts(products: DummyJsonCartProduct[]): ParcelProduct[] {
  return products.map((product) => ({
    id: product.id,
    title: product.title,
    quantity: product.quantity,
    price: roundCurrency(product.price),
    total: roundCurrency(product.total),
  }));
}

/**
 * Maps 20 DummyJSON carts 1-to-1 with user records and enriches them into
 * dispatch-ready Shipment objects.
 */
export function mapSeedDataToShipments(
  users: DummyJsonUser[],
  carts: DummyJsonCart[],
): Shipment[] {
  if (users.length === 0 || carts.length === 0) {
    return [];
  }

  return carts.map((cart, index) => {
    const user = users[index % users.length];
    const isSeededForDriver = index < INITIAL_DRIVER_SEED_COUNT;

    return {
      id: cart.id,
      trackingId: `TRK-${1001 + index}`,
      recipientName: `${user.firstName} ${user.lastName}`.trim(),
      phone: user.phone,
      companyName: user.company?.name?.trim() || 'Independent Recipient',
      streetAddress: user.address.address,
      city: user.address.city,
      state: user.address.state,
      postalCode: user.address.postalCode,
      products: mapProducts(cart.products),
      codTotal: roundCurrency(cart.discountedTotal),
      assignedDriverId: isSeededForDriver ? DEMO_ACCOUNTS.DRIVER_EMAIL : null,
      routeOrder: isSeededForDriver ? index : 0,
      status: isSeededForDriver ? 'Out for Delivery' : 'Unassigned',
      priority: PRIORITY_ROTATION[index % PRIORITY_ROTATION.length],
      driverNote: '',
    };
  });
}

export async function fetchInitialShipmentSeed(signal?: AbortSignal): Promise<Shipment[]> {
  const [usersData, cartsData] = await Promise.all([
    fetchJson<DummyJsonUsersResponse>(DUMMY_JSON_ENDPOINTS.USERS, signal),
    fetchJson<DummyJsonCartsResponse>(DUMMY_JSON_ENDPOINTS.CARTS, signal),
  ]);

  if (!Array.isArray(usersData.users) || !Array.isArray(cartsData.carts)) {
    throw new Error('Unexpected payload structure received from DummyJSON.');
  }

  return mapSeedDataToShipments(usersData.users, cartsData.carts);
}
