/**
 * Client-only static Vite asset imports for Odyssey's 6 bespoke museum-grade
 * non-architectural natural & cosmic 3D painted worlds (Option A):
 *   • Macro Horizons (Subtopics — Level 2): expansive natural skies & vistas Odie soars over
 *   • Intimate Inner Wonderlands (Lessons — Level 3): serene sanctuary spaces — ALWAYS
 *     strictly different from the parent Subtopic's painted world!
 *
 * Kept separate from pure `src/engine/*` modules so Node unit tests never import `.jpg` binaries.
 */
import type { SubjectId } from '../types/curriculum';
import macroAuroraFjordImg from '../assets/images/macro_aurora_fjord_1796410409470.jpg';
import macroStarlitCanyonImg from '../assets/images/macro_starlit_canyon_1796410410267.jpg';
import macroCloudCanopyImg from '../assets/images/macro_cloud_canopy_1796410411559.jpg';
import innerKelpSunbeamsImg from '../assets/images/inner_kelp_sunbeams_1796410413137.jpg';
import innerGeodeCavernImg from '../assets/images/inner_geode_cavern_1796410413811.jpg';
import innerNebulaLagoonImg from '../assets/images/inner_nebula_lagoon_1796410415187.jpg';

export type SpatialWorldVariant = 'subtopics' | 'lessons';

/** Level 2 (Subtopics): Expansive Macro Horizon worlds. */
export const SUBJECT_WORLD_IMAGE_URLS: Record<SubjectId, string> = {
  physics: macroAuroraFjordImg,
  ee: macroAuroraFjordImg,
  cs: macroAuroraFjordImg,
  math: macroStarlitCanyonImg,
  bighistory: macroStarlitCanyonImg,
  ce: macroStarlitCanyonImg,
  chemistry: macroCloudCanopyImg,
  biology: macroCloudCanopyImg,
};

/** Level 3 (Lessons): Intimate Inner Wonderland worlds (100% distinct from parent Subtopic). */
export const LESSON_WORLD_IMAGE_URLS: Record<SubjectId, string> = {
  physics: innerNebulaLagoonImg,
  cs: innerNebulaLagoonImg,
  biology: innerKelpSunbeamsImg,
  chemistry: innerKelpSunbeamsImg,
  math: innerKelpSunbeamsImg,
  ce: innerGeodeCavernImg,
  ee: innerGeodeCavernImg,
  bighistory: innerGeodeCavernImg,
};

/**
 * Resolves the painted 3D world panorama for a given subject & hierarchy depth,
 * guaranteeing that Subtopics and Lessons NEVER share the same destination world.
 */
export function getSpatialWorldImageUrl(
  subjectId: SubjectId,
  variant: SpatialWorldVariant
): string {
  return variant === 'lessons'
    ? LESSON_WORLD_IMAGE_URLS[subjectId]
    : SUBJECT_WORLD_IMAGE_URLS[subjectId];
}

const decodedWorldCache = new Map<string, HTMLImageElement>();

/**
 * Preloads and caches a painted 3D world panorama with graceful fallback.
 */
export function loadSubjectWorldImage(
  subjectId: SubjectId,
  variant: SpatialWorldVariant = 'subtopics',
  onReady?: (img: HTMLImageElement) => void
): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const url = getSpatialWorldImageUrl(subjectId, variant);
  const cached = decodedWorldCache.get(url);
  if (cached) {
    if (cached.complete && cached.naturalWidth > 0) {
      return cached;
    }
    if (onReady) {
      cached.addEventListener('load', () => onReady(cached), { once: true });
    }
    return null;
  }

  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  decodedWorldCache.set(url, img);

  if (img.complete && img.naturalWidth > 0) {
    return img;
  }
  if (onReady) {
    img.addEventListener('load', () => onReady(img), { once: true });
  }
  return null;
}
