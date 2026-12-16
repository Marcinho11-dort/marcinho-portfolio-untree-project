import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { en } from "@/content/locales/en";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} — ${en.meta.role}`,
    short_name: profile.name,
    description: en.meta.description,
    start_url: "/",
    display: "browser",
    background_color: "#0f0f0e",
    theme_color: "#0f0f0e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
