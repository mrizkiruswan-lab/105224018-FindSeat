export function getVenueImage(slug: string, category?: string): string {
  const key = slug.toLowerCase();
  const cat = (category ?? "").toLowerCase();

  if (key.includes("perpustakaan") || cat.includes("perpustakaan")) {
    return "/images/venue-perpustakaan.jpg";
  }
  if (key.includes("coworking") || cat.includes("coworking")) {
    return "/images/venue-coworking.jpg";
  }
  if (key.includes("belajar") || cat.includes("belajar")) {
    return "/images/venue-ruang-belajar.jpg";
  }

  return "/images/venue-perpustakaan.jpg";
}
