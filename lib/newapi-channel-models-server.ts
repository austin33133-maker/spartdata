import { fetchEnabledChannelModelIds } from "./newapi-admin-bridge";
import {
  fetchGatewayModelIds,
  fetchStudioModelCatalogFromNewApi,
} from "./studio-models-build";
import type { StudioModelCatalog } from "./studio-models-catalog";
import { EMPTY_STUDIO_MODEL_CATALOG } from "./studio-models-catalog";
import { cacheGet, cacheSet } from "./studio-cache";

const CATALOG_TTL_SEC = Number(process.env.STUDIO_MODELS_CATALOG_TTL_SEC || "60");
const CACHE_KEY = "models:catalog:global";

/** Studio-facing catalog — enabled New API channels are the source of truth. */
export async function fetchStudioModelsCatalogServer(): Promise<StudioModelCatalog> {
  const cached = cacheGet<StudioModelCatalog>(CACHE_KEY);
  if (cached) return cached;

  const catalog = await fetchStudioModelCatalogFromNewApi();
  cacheSet(CACHE_KEY, catalog, CATALOG_TTL_SEC);
  return catalog;
}

export { fetchEnabledChannelModelIds, fetchGatewayModelIds };
