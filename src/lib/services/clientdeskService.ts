import type { ClientDeskDataProvider } from "@/lib/services/provider";
import { localAdapter } from "@/lib/services/adapters/localAdapter";
import { httpApiAdapter } from "@/lib/services/adapters/httpApiAdapter";
import type { DataProviderMode } from "@/types/crm";

export function getDataProviderMode(): DataProviderMode {
  return process.env.NEXT_PUBLIC_DATA_PROVIDER === "api" ? "api" : "local";
}

/**
 * Centralized data service facade.
 * All UI components and pages interact with ClientDesk data through this service,
 * allowing Phase 2 Express.js API integration without modifying UI components.
 */
export const clientdeskService: ClientDeskDataProvider =
  getDataProviderMode() === "api" ? httpApiAdapter : localAdapter;
