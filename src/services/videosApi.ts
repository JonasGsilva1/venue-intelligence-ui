import { api, API_BASE_URL } from './api';
import { getActiveToken } from './venueApi';
import type { DriveVideo, DriveVideosResponse } from '../types/videos';

const CACHE_TTL_MS = 5 * 60 * 1000;
const CAMERA_ORDER = [
  'cam-ent-01',
  'cam-ent-02',
  'cam-ent-03',
  'cam-ent-04',
  'cam-fluxo-01',
  'cam-fluxo-02',
  'cam-fluxo-03',
];

let cachedVideos: DriveVideo[] | null = null;
let cachedAt = 0;

function authHeaders(): Record<string, string> {
  const token = getActiveToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getDriveVideos(
  signal?: AbortSignal,
  forceRefresh = false,
): Promise<DriveVideo[]> {
  if (!forceRefresh && cachedVideos !== null && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedVideos;
  }

  const { data } = await api.get<DriveVideosResponse>('/api/v1/videos', {
    headers: authHeaders(),
    signal,
    timeout: 60_000,
  });

  cachedVideos = data.videos;
  cachedAt = Date.now();
  return data.videos;
}

export function getDriveVideoContentUrl(contentPath: string): string {
  return new URL(contentPath, API_BASE_URL).toString();
}

export function selecionarVideoParaCamera(
  cameraId: string,
  videos: DriveVideo[],
): DriveVideo | null {
  if (videos.length === 0) return null;

  const ordenados = [...videos].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }),
  );

  const idNorm = cameraId.toLowerCase();
  const codigoCurto = idNorm.replace(/^cam-/, '');
  const matchNominal = ordenados.find((v) => {
    const nome = v.name.toLowerCase();
    return nome.includes(idNorm) || (codigoCurto.length >= 3 && nome.includes(codigoCurto));
  });
  if (matchNominal) return matchNominal;

  const idx = CAMERA_ORDER.indexOf(idNorm);
  const pos = idx >= 0 ? idx : 0;
  return ordenados[pos % ordenados.length];
}
