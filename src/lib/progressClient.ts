"use client";

export interface ProgressPayload {
  h1?: unknown;
  h2?: unknown;
  h3?: unknown;
  h5?: unknown;
  brandName?: string;
  customStyleActive?: boolean;
}

/**
 * Haalt de opgeslagen voortgang uit de Plesk-database op en synchroniseert
 * die met localStorage zodat alle componenten direct up-to-date zijn.
 */
export async function fetchAndHydrateProgress(
  userId: string
): Promise<ProgressPayload | null> {
  if (!userId || typeof window === "undefined") return null;

  try {
    const res = await fetch("/api/progress", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = (await res.json()) as ProgressPayload;

    localStorage.setItem("vsg_active_user_id", userId);

    const migrationPatch: ProgressPayload = {};
    let needsMigration = false;

    if (data.h1 !== undefined && data.h1 !== null) {
      localStorage.setItem(`vsg_h1_data_${userId}`, JSON.stringify(data.h1));
    } else {
      const localH1 = localStorage.getItem(`vsg_h1_data_${userId}`);
      if (localH1) {
        try {
          migrationPatch.h1 = JSON.parse(localH1);
          needsMigration = true;
        } catch {}
      }
    }

    if (data.h2 !== undefined && data.h2 !== null) {
      localStorage.setItem(`vsg_h2_data_${userId}`, JSON.stringify(data.h2));
    } else {
      const localH2 = localStorage.getItem(`vsg_h2_data_${userId}`);
      if (localH2) {
        try {
          migrationPatch.h2 = JSON.parse(localH2);
          needsMigration = true;
        } catch {}
      }
    }

    if (data.h3 !== undefined && data.h3 !== null) {
      localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(data.h3));
    } else {
      const localH3 = localStorage.getItem(`vsg_h3_data_${userId}`);
      if (localH3) {
        try {
          migrationPatch.h3 = JSON.parse(localH3);
          needsMigration = true;
        } catch {}
      }
    }

    if (data.h5 !== undefined && data.h5 !== null) {
      localStorage.setItem(`vsg_h5_data_${userId}`, JSON.stringify(data.h5));
    } else {
      const localH5 = localStorage.getItem(`vsg_h5_data_${userId}`);
      if (localH5) {
        try {
          migrationPatch.h5 = JSON.parse(localH5);
          needsMigration = true;
        } catch {}
      }
    }

    if (typeof data.brandName === "string" && data.brandName.trim()) {
      localStorage.setItem(`vsg_brand_name_${userId}`, data.brandName);
    } else {
      const localBrand = localStorage.getItem(`vsg_brand_name_${userId}`);
      if (localBrand) {
        migrationPatch.brandName = localBrand;
        needsMigration = true;
      }
    }

    if (typeof data.customStyleActive === "boolean") {
      localStorage.setItem(
        `vsg_custom_style_active_${userId}`,
        String(data.customStyleActive)
      );
    }

    window.dispatchEvent(new Event("vsg_brand_style_changed"));

    // Als er nog lokale data bestond die nog niet in de database stond, migreer die eenmalig
    if (needsMigration) {
      void saveProgressToServer(migrationPatch);
    }

    return data;
  } catch (err) {
    console.error("Fout bij ophalen voortgang van server:", err);
    return null;
  }
}

/**
 * Slaat een (gedeeltelijke) update van de voortgang op in de Plesk-database.
 */
export async function saveProgressToServer(
  patch: ProgressPayload
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch("/api/progress", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    return res.ok;
  } catch (err) {
    console.error("Fout bij opslaan voortgang op server:", err);
    return false;
  }
}
