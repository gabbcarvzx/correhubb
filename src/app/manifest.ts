import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "CorreHub", short_name: "CorreHub", description: "Sua comunidade de corrida.", start_url: "/", display: "standalone", background_color: "#07090c", theme_color: "#07090c", icons: [] };
}
