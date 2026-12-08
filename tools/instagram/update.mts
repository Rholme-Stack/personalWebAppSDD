/**
 * Updates the Instagram gallery (feature 009, ADR 0007). Run it on the owner's computer:
 *
 *   npm run instagram                  # update the gallery and renew the token
 *   npm run instagram -- --nuevo-token # same, with a token just generated in the Meta console
 *
 * Order (plan.md): token → panel password → posts → images → renewal → gallery → state → dates.
 * Any failure before the gallery step leaves everything as it was. The token, the password and the
 * session never reach the console: every message goes through redact().
 * Only Node 24 is needed (fetch, fs, readline and native TypeScript); no dependencies.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface, type Interface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { FIREBASE_CONFIG } from '../../src/app/firebase/firebase-config.ts';
import {
  MAX_POSTS,
  UpdateError,
  buildPostsFile,
  checkImageSize,
  classifyInstagramError,
  extensionFor,
  firestoreErrorMessage,
  isUnknownFieldError,
  isValidEmail,
  isValidToken,
  mediaFields,
  newTokenExpiry,
  parseLocalState,
  parseMediaList,
  parseRefreshResponse,
  pickImage,
  redact,
  serializeLocalState,
  shouldRefresh,
  signInErrorMessage,
  statusCommitBody,
  toGalleryPost,
  type GalleryPost,
  type InstagramMedia,
  type LocalState,
} from './instagram.mts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GALLERY_DIR = join(ROOT, 'public', 'instagram');
/** Next to the gallery (same drive, so rename works) but outside public/, and ignored by git. */
const WORK_DIR = join(ROOT, 'tools', 'instagram', '.work');
const STATE_FILE = join(homedir(), '.personal-web-app', 'instagram.json');

const GRAPH = 'https://graph.instagram.com';
/** Sent to Firebase Auth in case the apiKey only accepts some websites (plan.md, risks). */
const REFERER = 'http://localhost:4200/';
const TIMEOUT_MS = 30_000;
const DAY = 24 * 60 * 60 * 1000;
const NEW_TOKEN_FLAG = '--nuevo-token';

/** Everything that must never be printed. Filled as the values are known. */
const secrets: string[] = [];

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const unknown = args.filter((arg) => arg !== NEW_TOKEN_FLAG);
  if (unknown.length > 0) {
    throw new UpdateError(
      `Opción desconocida: ${unknown.join(' ')}. Uso: npm run instagram [-- ${NEW_TOKEN_FLAG}]`,
    );
  }
  const now = new Date();
  const saved = await readState();

  // 1. Token
  let token: string;
  let tokenExpiresAt: Date;
  if (args.includes(NEW_TOKEN_FLAG)) {
    token = (await askHidden('Pega el token nuevo de Instagram (no se verá): ')).trim();
    if (!isValidToken(token)) {
      throw new UpdateError(
        'Eso no parece un token de Instagram. Cópialo de nuevo de la consola de Meta.',
      );
    }
    tokenExpiresAt = newTokenExpiry(now);
  } else if (saved) {
    token = saved.token;
    tokenExpiresAt = new Date(saved.tokenExpiresAt);
  } else {
    throw new UpdateError(
      'No hay ningún token guardado. Genera uno en la consola de Meta y ejecuta:\n' +
        `  npm run instagram -- ${NEW_TOKEN_FLAG}`,
    );
  }
  secrets.push(token);

  // 2. Panel password (and email, the first time)
  let ownerEmail = saved?.ownerEmail;
  if (!ownerEmail) {
    ownerEmail = (await ask('Correo del panel: ')).trim();
    if (!isValidEmail(ownerEmail)) {
      throw new UpdateError('Ese correo no tiene un formato válido.');
    }
  }
  const password = await askHidden('Contraseña del panel (no se verá): ');
  secrets.push(password);
  step('Iniciando sesión en el panel…');
  const idToken = await signIn(ownerEmail, password);
  secrets.push(idToken);

  // 3. Posts
  step('Pidiendo tus últimas publicaciones a Instagram…');
  const media = await fetchMedia(token);
  if (media.length === 0) {
    warn('Instagram no ha devuelto ninguna publicación: la web mostrará "Próximamente".');
  }

  // 4–5. Images and posts.json, in the work folder
  step(`Descargando ${media.length} ${media.length === 1 ? 'imagen' : 'imágenes'}…`);
  const newGallery = join(WORK_DIR, 'new');
  await rm(WORK_DIR, { recursive: true, force: true });
  await mkdir(newGallery, { recursive: true });
  const posts: GalleryPost[] = [];
  for (const item of media) {
    posts.push(await downloadImage(item, newGallery));
  }
  await writeFile(join(newGallery, 'posts.json'), buildPostsFile(posts), 'utf8');

  // 6. Token renewal (not fatal: the current token still works)
  if (shouldRefresh(tokenExpiresAt, now)) {
    step('Renovando el token…');
    try {
      const renewed = await refreshToken(token, now);
      token = renewed.token;
      tokenExpiresAt = renewed.expiresAt;
      secrets.push(token);
    } catch (error) {
      warn(`No se pudo renovar el token: ${messageOf(error)} Sigue valiendo el actual.`);
    }
  } else {
    step('El token tiene menos de 24 horas: se renovará en la próxima actualización.');
  }

  // 7. Gallery: the first change on disk
  step('Guardando la galería…');
  await swapGallery(newGallery);

  // 8. Local state
  await writeState({ token, tokenExpiresAt: tokenExpiresAt.toISOString(), ownerEmail });

  // 9. Dates for the panel (not fatal: the gallery is already updated)
  step('Guardando las fechas en el panel…');
  try {
    await writeStatus(idToken, tokenExpiresAt);
  } catch (error) {
    warn(messageOf(error));
  }

  const days = Math.floor((tokenExpiresAt.getTime() - now.getTime()) / DAY);
  console.log(`\n✔ Galería con ${posts.length} publicaciones. Al token le quedan ${days} días.`);
  console.log('Listo. Ahora: npm run build y publica la web.');
}

async function readState(): Promise<LocalState | null> {
  try {
    return parseLocalState(await readFile(STATE_FILE, 'utf8'));
  } catch {
    return null;
  }
}

/** Written to a temporary file and renamed, so it is never left half written. */
async function writeState(state: LocalState): Promise<void> {
  await mkdir(dirname(STATE_FILE), { recursive: true });
  const temporary = `${STATE_FILE}.tmp`;
  await writeFile(temporary, serializeLocalState(state), { encoding: 'utf8', mode: 0o600 });
  await rename(temporary, STATE_FILE);
}

async function signIn(email: string, password: string): Promise<string> {
  const url =
    'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword' +
    `?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`;
  const response = await request(url, 'el panel (Firebase)', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: REFERER },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const body = await readJson(response);
  const idToken = isObject(body) ? body['idToken'] : undefined;
  if (!response.ok || typeof idToken !== 'string') {
    throw new UpdateError(`${signInErrorMessage(body)} No se ha cambiado nada.`);
  }
  return idToken;
}

async function fetchMedia(token: string): Promise<InstagramMedia[]> {
  let result = await graphGet(
    '/me/media',
    { fields: mediaFields(true), limit: String(MAX_POSTS) },
    token,
  );
  if (!result.ok && isUnknownFieldError(result.body, 'alt_text')) {
    warn(
      'Instagram no da descripciones de las fotos para esta cuenta: la web usará la de por defecto.',
    );
    result = await graphGet(
      '/me/media',
      { fields: mediaFields(false), limit: String(MAX_POSTS) },
      token,
    );
  }
  if (!result.ok) {
    throw classifyInstagramError(result.status, result.body);
  }
  return parseMediaList(result.body);
}

async function refreshToken(token: string, now: Date): Promise<{ token: string; expiresAt: Date }> {
  const result = await graphGet('/refresh_access_token', { grant_type: 'ig_refresh_token' }, token);
  if (!result.ok) {
    throw classifyInstagramError(result.status, result.body);
  }
  return parseRefreshResponse(result.body, now);
}

/** The token goes in the query string, so these URLs are never printed. */
async function graphGet(
  path: string,
  params: Record<string, string>,
  token: string,
): Promise<{ ok: boolean; status: number; body: unknown }> {
  const query = new URLSearchParams({ ...params, access_token: token });
  const response = await request(`${GRAPH}${path}?${query}`, 'Instagram');
  return { ok: response.ok, status: response.status, body: await readJson(response) };
}

async function downloadImage(item: InstagramMedia, folder: string): Promise<GalleryPost> {
  const url = pickImage(item);
  const response = await request(url, 'Instagram (imágenes)');
  if (!response.ok) {
    throw new UpdateError(
      `No se pudo descargar la imagen de la publicación ${item.id} (HTTP ${response.status}).`,
    );
  }
  const extension = extensionFor(item.id, response.headers.get('content-type'));
  const declared = Number(response.headers.get('content-length') ?? '1');
  checkImageSize(item.id, declared > 0 ? declared : 1);
  const bytes = Buffer.from(await response.arrayBuffer());
  checkImageSize(item.id, bytes.byteLength);
  await writeFile(join(folder, `${item.id}.${extension}`), bytes);
  return toGalleryPost(item, extension);
}

/** Replaces public/instagram with the new folder. If that fails, the old gallery is put back. */
async function swapGallery(newGallery: string): Promise<void> {
  const old = join(WORK_DIR, 'old');
  const hadGallery = existsSync(GALLERY_DIR);
  try {
    if (hadGallery) {
      await rename(GALLERY_DIR, old);
    }
    await rename(newGallery, GALLERY_DIR);
  } catch {
    if (hadGallery && !existsSync(GALLERY_DIR) && existsSync(old)) {
      await rename(old, GALLERY_DIR);
    }
    throw new UpdateError(
      'No se pudo sustituir la carpeta public/instagram. Cierra lo que la tenga abierta ' +
        '(el explorador de archivos o npm start) y vuelve a intentarlo. La galería se queda como estaba.',
    );
  }
  await rm(WORK_DIR, { recursive: true, force: true });
}

async function writeStatus(idToken: string, tokenExpiresAt: Date): Promise<void> {
  const { projectId } = FIREBASE_CONFIG;
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`;
  const response = await request(url, 'el panel (Firestore)', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
    body: JSON.stringify(statusCommitBody(projectId, tokenExpiresAt)),
  });
  if (!response.ok) {
    throw new UpdateError(firestoreErrorMessage(response.status, await readJson(response)));
  }
}

/** fetch with a timeout and a readable error. The URL is never part of the message. */
async function request(url: string, service: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new UpdateError(
      `No se pudo conectar con ${service}. Revisa la conexión a internet y vuelve a probar.`,
    );
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Without a terminal (piped input), one reader for every question, or later lines would be lost. */
let pipedReader: Interface | undefined;
let pipedLines: AsyncIterator<string> | undefined;

async function ask(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    process.stdout.write(question);
    pipedReader ??= createInterface({ input: process.stdin });
    pipedLines ??= pipedReader[Symbol.asyncIterator]();
    const line = await pipedLines.next();
    process.stdout.write('\n');
    if (line.done) {
      throw new UpdateError('No se ha recibido respuesta.');
    }
    return line.value;
  }
  const reader = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return await reader.question(question);
  } finally {
    reader.close();
  }
}

/** Reads a line without showing it. Without a terminal (piped input), it reads a normal line. */
function askHidden(question: string): Promise<string> {
  const input = process.stdin;
  if (!input.isTTY) {
    return ask(question);
  }
  process.stdout.write(question);
  return new Promise((resolve) => {
    let value = '';
    const finish = () => {
      input.off('data', onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write('\n');
    };
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') {
          finish();
          resolve(value);
          return;
        }
        if (char === '\u0003') {
          finish();
          process.exit(130);
        }
        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
        } else if (char >= ' ') {
          value += char;
        }
      }
    };
    input.setRawMode(true);
    input.setEncoding('utf8');
    input.resume();
    input.on('data', onData);
  });
}

function step(message: string): void {
  console.log(`→ ${message}`);
}

function warn(message: string): void {
  console.warn(`⚠ ${redact(message, secrets)}`);
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

main()
  .catch(async (error: unknown) => {
    await rm(join(WORK_DIR, 'new'), { recursive: true, force: true }).catch(() => undefined);
    const message =
      error instanceof UpdateError ? error.message : `Error inesperado: ${messageOf(error)}`;
    console.error(`\n✖ ${redact(message, secrets)}`);
    process.exitCode = 1;
  })
  .finally(() => pipedReader?.close());
