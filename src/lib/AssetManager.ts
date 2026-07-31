// ─────────────────────────────────────────────────────────────
//  Asset Manager — Preloads and caches assets
// ─────────────────────────────────────────────────────────────

/**
 * Minimal asset manager for future 3D model/texture loading.
 * Currently manages asset registration and state.
 * Will expand when external assets (GLTF, textures) are added.
 */

type AssetStatus = "pending" | "loading" | "ready" | "error";

interface Asset {
  id: string;
  src: string;
  type: "texture" | "gltf" | "audio" | "hdr";
  status: AssetStatus;
}

class AssetManagerClass {
  private registry: Map<string, Asset> = new Map();

  /** Register an asset for preloading */
  register(id: string, src: string, type: Asset["type"]): void {
    if (!this.registry.has(id)) {
      this.registry.set(id, { id, src, type, status: "pending" });
    }
  }

  /** Get asset status */
  getStatus(id: string): AssetStatus {
    return this.registry.get(id)?.status ?? "pending";
  }

  /** Get all registered assets */
  getAll(): Asset[] {
    return Array.from(this.registry.values());
  }

  /** Get percentage of assets in "ready" state */
  getProgress(): number {
    const total = this.registry.size;
    if (total === 0) return 1;
    const ready = Array.from(this.registry.values()).filter(
      (a) => a.status === "ready"
    ).length;
    return ready / total;
  }

  /** Mark an asset as loaded */
  markReady(id: string): void {
    const asset = this.registry.get(id);
    if (asset) asset.status = "ready";
  }

  /** Mark an asset as errored */
  markError(id: string): void {
    const asset = this.registry.get(id);
    if (asset) asset.status = "error";
  }
}

export const AssetManager = new AssetManagerClass();
