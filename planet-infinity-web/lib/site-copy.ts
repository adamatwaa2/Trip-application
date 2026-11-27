import "server-only";
import { cache } from "react";
import { publicReadSignal } from "@/lib/supabase/public-read";

import { SITE_COPY_DEFAULTS, SITE_COPY_FIELDS, type SiteCopy } from "@/content/site-copy";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const LEGACY_DEFAULTS: Partial<Record<keyof SiteCopy, string>> = {
  home_eyebrow: "Available now",
  home_lede: "Book the trips and experiences that are open now, or step into the events world.",
  careers_lede: "We don't hire CVs. We hire people — the ones with a bit of soul, who make a bus of strangers feel like a family by hour two. Tell us who you are, what you're good at, and how you move through the world. Experience helps. Personality decides.",
};

export const getSiteCopy = cache(async (): Promise<SiteCopy> => {
  if (!isSupabaseConfigured()) return { ...SITE_COPY_DEFAULTS };

  const supabase = await createClient();
  const keys = SITE_COPY_FIELDS.map((field) => field.key);
  const { data, error } = await supabase
    .from("settings")
    .select("key,value")
    .in("key", keys)
    .abortSignal(publicReadSignal());

  if (error) return { ...SITE_COPY_DEFAULTS };

  const copy = { ...SITE_COPY_DEFAULTS };
  for (const row of data ?? []) {
    if (row.key in copy && typeof row.value === "string" && row.value.trim()) {
      const key = row.key as keyof SiteCopy;
      const value = row.value.trim();
      if (LEGACY_DEFAULTS[key] !== value) copy[key] = value;
    }
  }
  return copy;
});
