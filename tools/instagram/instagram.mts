/**
 * Pure logic of the Instagram gallery update (feature 009, ADR 0007): validation of what Instagram
 * and the local state file return, the shape of posts.json and the messages shown to the owner.
 * No network or disk here, so `npm run test:tools` covers all of it. update.mts does the I/O.
 * Messages are in Spanish: the owner reads them in the terminal.
 */

export const MAX_POSTS = 18;
export const MAX_CAPTION_LENGTH = 2200;
export const MAX_ALT_LENGTH = 1000;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const DAY = 24 * 60 * 60 * 1000;
/** Lifetime of a long-lived token, and of a new one, whose real expiry Instagram does not tell. */
const TOKEN_LIFETIME_DAYS = 60;
const ID_PATTERN = /^\d{1,30}$/;
const TOKEN_PATTERN = /^\S{20,1000}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type MediaType = 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
export type ImageExtension = 'jpg' | 'png' | 'webp';

export interface InstagramChild {
  readonly media_type: 'IMAGE' | 'VIDEO';
  readonly media_url?: string;
  readonly thumbnail_url?: string;
}

export interface InstagramMedia {
  readonly id: string;
  readonly caption?: string;
  readonly media_type: MediaType;
  readonly media_url?: string;
  readonly thumbnail_url?: string;
  readonly alt_text?: string;
  readonly children?: { readonly data: readonly InstagramChild[] };
}

/** One entry of public/instagram/posts.json (data-model.md). */
export interface GalleryPost {
  readonly id: string;
  readonly image: string;
  readonly caption: string;
  readonly alt: string | null;
}

/** ~/.personal-web-app/instagram.json: kept outside the project, never printed. */
export interface LocalState {
  readonly token: string;
  readonly tokenExpiresAt: string;
  readonly ownerEmail?: string;
}

/** An expected failure, with a message for the owner. Anything else is an unexpected error. */
export class UpdateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UpdateError';
  }
}

const MEDIA_TYPES: readonly string[] = ['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'];
const CHILD_TYPES: readonly string[] = ['IMAGE', 'VIDEO'];
const EXTENSIONS: Readonly<Record<string, ImageExtension>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/** Fields asked to Instagram: only what the gallery shows. Never comments or likes (HU-1). */
export function mediaFields(withAlt: boolean): string {
  const fields = ['id', 'caption', 'media_type', 'media_url', 'thumbnail_url'];
  if (withAlt) {
    fields.push('alt_text');
  }
  fields.push('children{media_type,media_url,thumbnail_url}');
  return fields.join(',');
}

/** The posts of a GET /me/media response, validated and cut to MAX_POSTS. */
export function parseMediaList(body: unknown): InstagramMedia[] {
  const data = isRecord(body) ? body['data'] : undefined;
  if (!Array.isArray(data)) {
    throw new UpdateError(
      'Instagram ha devuelto una respuesta inesperada al pedir las publicaciones.',
    );
  }
  return data.slice(0, MAX_POSTS).map(checkMedia);
}

function checkMedia(raw: unknown): InstagramMedia {
  const item = isRecord(raw) ? raw : {};
  const id = item['id'];
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    throw new UpdateError('Instagram ha devuelto una publicación con un id no válido.');
  }
  const type = item['media_type'];
  if (typeof type !== 'string' || !MEDIA_TYPES.includes(type)) {
    throw new UpdateError(`La publicación ${id} es de un tipo desconocido (${String(type)}).`);
  }
  const caption = optionalString(item['caption']);
  if (caption !== undefined && caption.length > MAX_CAPTION_LENGTH) {
    throw new UpdateError(
      `El texto de la publicación ${id} pasa de ${MAX_CAPTION_LENGTH} caracteres.`,
    );
  }
  return withoutUndefined({
    id,
    media_type: type as MediaType,
    caption,
    media_url: optionalString(item['media_url']),
    thumbnail_url: optionalString(item['thumbnail_url']),
    alt_text: optionalString(item['alt_text']),
    children: checkChildren(item['children']),
  });
}

function checkChildren(raw: unknown): InstagramMedia['children'] {
  const data = isRecord(raw) ? raw['data'] : undefined;
  if (!Array.isArray(data)) {
    return undefined;
  }
  const children = data.flatMap((child): InstagramChild[] => {
    const type = isRecord(child) ? child['media_type'] : undefined;
    if (!isRecord(child) || typeof type !== 'string' || !CHILD_TYPES.includes(type)) {
      return [];
    }
    return [
      withoutUndefined({
        media_type: type as InstagramChild['media_type'],
        media_url: optionalString(child['media_url']),
        thumbnail_url: optionalString(child['thumbnail_url']),
      }),
    ];
  });
  return { data: children };
}

/** The image the gallery shows: the photo, the cover of a video or the first item of an album. */
export function pickImage(media: InstagramMedia): string {
  let url: string | undefined;
  if (media.media_type === 'IMAGE') {
    url = media.media_url;
  } else if (media.media_type === 'VIDEO') {
    url = media.thumbnail_url;
  } else {
    const first = media.children?.data[0];
    url = first?.media_type === 'VIDEO' ? first.thumbnail_url : first?.media_url;
  }
  if (!url || !isHttps(url)) {
    throw new UpdateError(`La publicación ${media.id} no tiene una imagen válida.`);
  }
  return url;
}

export function extensionFor(id: string, contentType: string | null): ImageExtension {
  const type = (contentType ?? '').split(';')[0].trim().toLowerCase();
  const extension = EXTENSIONS[type];
  if (!extension) {
    throw new UpdateError(
      `La imagen de la publicación ${id} no es JPEG, PNG ni WebP (${type || 'sin tipo'}).`,
    );
  }
  return extension;
}

export function checkImageSize(id: string, bytes: number): void {
  if (bytes <= 0 || bytes > MAX_IMAGE_BYTES) {
    throw new UpdateError(`La imagen de la publicación ${id} está vacía o pasa de 8 MB.`);
  }
}

export function toGalleryPost(media: InstagramMedia, extension: ImageExtension): GalleryPost {
  const alt = media.alt_text?.trim().slice(0, MAX_ALT_LENGTH);
  return {
    id: media.id,
    image: `instagram/${media.id}.${extension}`,
    caption: media.caption ?? '',
    alt: alt ? alt : null,
  };
}

export function buildPostsFile(posts: readonly GalleryPost[]): string {
  return `${JSON.stringify({ posts }, null, 2)}\n`;
}

/** Turns an Instagram error response into a message for the owner. */
export function classifyInstagramError(status: number, body: unknown): UpdateError {
  const error = graphError(body);
  if (error?.code === 190) {
    return new UpdateError(
      'El token de Instagram ha caducado o no es válido. Genera uno nuevo en la consola de Meta y ejecuta:\n' +
        '  npm run instagram -- --nuevo-token\n' +
        'La galería se queda como estaba.',
    );
  }
  if (error) {
    return new UpdateError(
      `Instagram ha respondido con un error (${error.code}): ${error.message}`,
    );
  }
  return new UpdateError(`Instagram ha respondido con un error inesperado (HTTP ${status}).`);
}

/** Instagram answers code 100 when a requested field does not exist (alt_text may not). */
export function isUnknownFieldError(body: unknown, field: string): boolean {
  const error = graphError(body);
  return error?.code === 100 && error.message.includes(field);
}

export function parseRefreshResponse(body: unknown, now: Date): { token: string; expiresAt: Date } {
  const token = isRecord(body) ? body['access_token'] : undefined;
  const seconds = isRecord(body) ? body['expires_in'] : undefined;
  if (
    typeof token !== 'string' ||
    !isValidToken(token) ||
    typeof seconds !== 'number' ||
    !Number.isFinite(seconds) ||
    seconds <= 0
  ) {
    throw new UpdateError('Instagram ha devuelto una renovación del token inesperada.');
  }
  return { token, expiresAt: new Date(now.getTime() + seconds * 1000) };
}

export function newTokenExpiry(now: Date): Date {
  return new Date(now.getTime() + TOKEN_LIFETIME_DAYS * DAY);
}

/**
 * Instagram only renews a token that is at least 24 hours old and has not expired. A token with
 * more than 59 days left is younger than one day, so it is left for the next update.
 */
export function shouldRefresh(expiresAt: Date, now: Date): boolean {
  const left = expiresAt.getTime() - now.getTime();
  return left > 0 && left < (TOKEN_LIFETIME_DAYS - 1) * DAY;
}

export function isValidToken(token: string): boolean {
  return TOKEN_PATTERN.test(token);
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && EMAIL_PATTERN.test(email);
}

/** The local state file, or null if it is missing pieces (then a new token is needed). */
export function parseLocalState(text: string): LocalState | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw)) {
    return null;
  }
  const { token, tokenExpiresAt, ownerEmail } = raw;
  if (
    typeof token !== 'string' ||
    !isValidToken(token) ||
    typeof tokenExpiresAt !== 'string' ||
    Number.isNaN(Date.parse(tokenExpiresAt))
  ) {
    return null;
  }
  return typeof ownerEmail === 'string' && isValidEmail(ownerEmail)
    ? { token, tokenExpiresAt, ownerEmail }
    : { token, tokenExpiresAt };
}

export function serializeLocalState(state: LocalState): string {
  return `${JSON.stringify(state, null, 2)}\n`;
}

/** Messages for the errors of the Firebase Auth REST sign-in. */
export function signInErrorMessage(body: unknown): string {
  const message =
    isRecord(body) && isRecord(body['error']) ? String(body['error']['message'] ?? '') : '';
  if (/^(INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL)/.test(message)) {
    return 'Correo o contraseña incorrectos.';
  }
  if (message.startsWith('TOO_MANY_ATTEMPTS_TRY_LATER')) {
    return 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
  }
  if (message.startsWith('USER_DISABLED')) {
    return 'La cuenta del panel está desactivada.';
  }
  if (/referer|referrer/i.test(message)) {
    return (
      'La apiKey de Firebase no admite peticiones desde http://localhost:4200. ' +
      'Añade http://localhost:4200/* a los sitios web permitidos de la clave ' +
      '(Google Cloud → APIs y servicios → Credenciales).'
    );
  }
  return message
    ? `No se pudo iniciar sesión en el panel (${message}).`
    : 'No se pudo iniciar sesión en el panel.';
}

/** Firestore REST commit that writes instagram/status with the server time (data-model.md). */
export function statusCommitBody(projectId: string, tokenExpiresAt: Date): unknown {
  return {
    writes: [
      {
        update: {
          name: `projects/${projectId}/databases/(default)/documents/instagram/status`,
          fields: { tokenExpiresAt: { timestampValue: tokenExpiresAt.toISOString() } },
        },
        updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }],
      },
    ],
  };
}

export function firestoreErrorMessage(status: number, body: unknown): string {
  const message =
    isRecord(body) && isRecord(body['error']) ? String(body['error']['message'] ?? '') : '';
  return (
    `No se pudieron guardar las fechas del panel (HTTP ${status}${message ? `: ${message}` : ''}). ` +
    'Comprueba que las reglas de firestore.rules están publicadas en la consola de Firebase.'
  );
}

/** Hides the secrets (token, password, session) in any text before printing it. */
export function redact(text: string, secrets: readonly (string | undefined)[]): string {
  return secrets.reduce<string>(
    (result, secret) => (secret ? result.split(secret).join('[oculto]') : result),
    text,
  );
}

function graphError(body: unknown): { code: number; message: string } | null {
  const error = isRecord(body) ? body['error'] : undefined;
  if (!isRecord(error) || typeof error['code'] !== 'number') {
    return null;
  }
  return { code: error['code'], message: String(error['message'] ?? '') };
}

function isHttps(url: string): boolean {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function withoutUndefined<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as T;
}
