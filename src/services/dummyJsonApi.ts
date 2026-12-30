import type { DummyJsonCart, DummyJsonUser } from '../types/shipment';

interface UsersResponse {
  users: DummyJsonUser[];
  total: number;
}

interface CartsResponse {
  carts: DummyJsonCart[];
  total: number;
}

const USERS_ENDPOINT = 'https://dummyjson.com/users?limit=25';
const CARTS_ENDPOINT = 'https://dummyjson.com/carts?limit=20';

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`DummyJSON API request failed (${response.status} ${response.statusText})`);
  }

  return (await response.json()) as T;
}

export async function fetchSeedDataFromDummyJson(
  signal?: AbortSignal,
): Promise<{ users: DummyJsonUser[]; carts: DummyJsonCart[] }> {
  const [usersRes, cartsRes] = await Promise.all([
    fetchJson<UsersResponse>(USERS_ENDPOINT, signal),
    fetchJson<CartsResponse>(CARTS_ENDPOINT, signal),
  ]);

  if (!Array.isArray(usersRes.users) || !Array.isArray(cartsRes.carts)) {
    throw new Error('Unexpected response structure from DummyJSON API.');
  }

  return {
    users: usersRes.users,
    carts: cartsRes.carts,
  };
}
