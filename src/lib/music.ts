/**
 * Música de Kdee: lanzamientos (portadas) y redes. Se usa en el sobre del
 * vinilo del hero (VinylCTA) y en el footer.
 */
import type { ImageMetadata } from "astro";
import champion from "../assets/images/champion.jpg";
import detalles from "../assets/images/detalles.jpg";
import unDiaDeInvierno from "../assets/images/un-dia-de-invierno.jpg";
import ptsd from "../assets/images/ptsd.jpg";

export interface Release {
  title: string;
  cover: ImageMetadata;
  /** Link para escucharla (Spotify, YouTube…). Sin link, la portada no es clickeable. */
  href?: string;
}

/** En este orden rotan en el sobre del vinilo y aparecen en el footer. */
export const releases: Release[] = [
  { title: "CHAMPION.", cover: champion,
    href: "https://open.spotify.com/track/5pWT8W8RHMvH4UenkxdJlu" },
  { title: "DETALLES.", cover: detalles,
    href: "https://open.spotify.com/track/5dFskY3A9jTy4xmsnFDhNj" },
  { title: "Un Día de Invierno", cover: unDiaDeInvierno,
    href: "https://open.spotify.com/track/0LeDUV5RoArWhwJrmNKQmq" },
  { title: "P.T.S.D.", cover: ptsd,
    href: "https://open.spotify.com/track/7deZvEXd0F38PgFfD5hGyh" },
];

/**
 * Redes que aparecen en el footer. Las que no estén acá no se muestran.
 * Ejemplo:
 *   { label: 'Spotify', href: 'https://open.spotify.com/artist/…' },
 *   { label: 'Instagram', href: 'https://instagram.com/…' },
 */
export const socials: { label: string; href: string }[] = [];
