export function getCdnUrl(path: string) {
  if (!path) return '/default-profile.png'; // Imagen por defecto local
  return `${process.env.NEXT_PUBLIC_CDN_URL}/${path}`;
}
