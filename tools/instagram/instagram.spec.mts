import { describe, expect, it } from 'vitest';
import {
  MAX_ALT_LENGTH,
  MAX_CAPTION_LENGTH,
  MAX_IMAGE_BYTES,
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
  type InstagramMedia,
} from './instagram.mts';

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date('2026-12-05T12:00:00.000Z');
const TOKEN = 'IGAAT' + 'x'.repeat(40);

function media(overrides: Partial<InstagramMedia> = {}): InstagramMedia {
  return {
    id: '17895695668004550',
    media_type: 'IMAGE',
    media_url: 'https://scontent.cdninstagram.com/photo.jpg',
    ...overrides,
  };
}

describe('parseMediaList', () => {
  it('keeps the known fields of each post, in the order Instagram gives them', () => {
    const list = parseMediaList({
      data: [
        {
          id: '1',
          media_type: 'IMAGE',
          media_url: 'https://a/1.jpg',
          caption: 'Hola',
          like_count: 3,
        },
        { id: '2', media_type: 'VIDEO', thumbnail_url: 'https://a/2.jpg', alt_text: 'Playa' },
      ],
    });
    expect(list).toEqual([
      { id: '1', media_type: 'IMAGE', media_url: 'https://a/1.jpg', caption: 'Hola' },
      { id: '2', media_type: 'VIDEO', thumbnail_url: 'https://a/2.jpg', alt_text: 'Playa' },
    ]);
  });

  it('asks for up to 24 posts', () => {
    expect(MAX_POSTS).toBe(24);
  });

  it(`keeps at most ${MAX_POSTS} posts`, () => {
    const data = Array.from({ length: 25 }, (_, index) => ({
      id: String(index + 1),
      media_type: 'IMAGE',
      media_url: `https://a/${index}.jpg`,
    }));
    expect(parseMediaList({ data })).toHaveLength(MAX_POSTS);
  });

  it('keeps the children of an album', () => {
    const [album] = parseMediaList({
      data: [
        {
          id: '3',
          media_type: 'CAROUSEL_ALBUM',
          children: { data: [{ media_type: 'VIDEO', thumbnail_url: 'https://a/c.jpg', id: '9' }] },
        },
      ],
    });
    expect(album.children).toEqual({
      data: [{ media_type: 'VIDEO', thumbnail_url: 'https://a/c.jpg' }],
    });
  });

  it('rejects a response without a data array', () => {
    expect(() => parseMediaList({})).toThrow(UpdateError);
    expect(() => parseMediaList(null)).toThrow(UpdateError);
  });

  it('rejects ids that are not only digits', () => {
    for (const id of ['', 'abc', '12/34', '../1', '1'.repeat(31), 12]) {
      expect(() => parseMediaList({ data: [{ id, media_type: 'IMAGE' }] })).toThrow(UpdateError);
    }
  });

  it('rejects an unknown media type', () => {
    expect(() => parseMediaList({ data: [{ id: '1', media_type: 'STORY' }] })).toThrow(/tipo/);
  });

  it(`rejects a caption longer than ${MAX_CAPTION_LENGTH} characters`, () => {
    const ok = { id: '1', media_type: 'IMAGE', caption: 'a'.repeat(MAX_CAPTION_LENGTH) };
    const tooLong = { ...ok, caption: 'a'.repeat(MAX_CAPTION_LENGTH + 1) };
    expect(parseMediaList({ data: [ok] })).toHaveLength(1);
    expect(() => parseMediaList({ data: [tooLong] })).toThrow(UpdateError);
  });
});

describe('pickImage', () => {
  it('uses the photo of an image post', () => {
    expect(pickImage(media())).toBe('https://scontent.cdninstagram.com/photo.jpg');
  });

  it('uses the cover of a video', () => {
    expect(pickImage(media({ media_type: 'VIDEO', thumbnail_url: 'https://a/cover.jpg' }))).toBe(
      'https://a/cover.jpg',
    );
  });

  it('uses the first photo of an album', () => {
    const album = media({
      media_type: 'CAROUSEL_ALBUM',
      media_url: undefined,
      children: {
        data: [
          { media_type: 'IMAGE', media_url: 'https://a/first.jpg' },
          { media_type: 'IMAGE', media_url: 'https://a/second.jpg' },
        ],
      },
    });
    expect(pickImage(album)).toBe('https://a/first.jpg');
  });

  it('uses the cover when an album starts with a video', () => {
    const album = media({
      media_type: 'CAROUSEL_ALBUM',
      children: { data: [{ media_type: 'VIDEO', thumbnail_url: 'https://a/cover.jpg' }] },
    });
    expect(pickImage(album)).toBe('https://a/cover.jpg');
  });

  it('fails when the URL it needs is missing', () => {
    expect(() => pickImage(media({ media_url: undefined }))).toThrow(UpdateError);
    expect(() => pickImage(media({ media_type: 'VIDEO' }))).toThrow(UpdateError);
    expect(() => pickImage(media({ media_type: 'CAROUSEL_ALBUM' }))).toThrow(UpdateError);
  });

  it('only accepts https URLs', () => {
    expect(() => pickImage(media({ media_url: 'http://a/photo.jpg' }))).toThrow(UpdateError);
    expect(() => pickImage(media({ media_url: 'file:///C:/photo.jpg' }))).toThrow(UpdateError);
    expect(() => pickImage(media({ media_url: 'not a url' }))).toThrow(UpdateError);
  });

  it('names the post that fails', () => {
    expect(() => pickImage(media({ media_url: undefined }))).toThrow(/17895695668004550/);
  });
});

describe('extensionFor', () => {
  it('maps the image types to an extension', () => {
    expect(extensionFor('1', 'image/jpeg')).toBe('jpg');
    expect(extensionFor('1', 'image/png')).toBe('png');
    expect(extensionFor('1', 'image/webp')).toBe('webp');
    expect(extensionFor('1', 'IMAGE/JPEG; charset=binary')).toBe('jpg');
  });

  it('rejects anything else', () => {
    for (const type of [null, '', 'text/html', 'image/gif', 'video/mp4']) {
      expect(() => extensionFor('1', type)).toThrow(UpdateError);
    }
  });
});

describe('checkImageSize', () => {
  it(`accepts up to ${MAX_IMAGE_BYTES} bytes`, () => {
    expect(() => checkImageSize('1', 1)).not.toThrow();
    expect(() => checkImageSize('1', MAX_IMAGE_BYTES)).not.toThrow();
  });

  it('rejects empty or too big images', () => {
    expect(() => checkImageSize('1', 0)).toThrow(UpdateError);
    expect(() => checkImageSize('1', MAX_IMAGE_BYTES + 1)).toThrow(UpdateError);
  });
});

describe('toGalleryPost and buildPostsFile', () => {
  it('builds a post with the image inside instagram/', () => {
    expect(
      toGalleryPost(media({ caption: 'Atardecer 🌅\n#viajes', alt_text: 'Playa' }), 'jpg'),
    ).toEqual({
      id: '17895695668004550',
      image: 'instagram/17895695668004550.jpg',
      caption: 'Atardecer 🌅\n#viajes',
      alt: 'Playa',
    });
  });

  it('uses an empty caption and a null description when Instagram gives none', () => {
    const post = toGalleryPost(media({ alt_text: '   ' }), 'png');
    expect(post.caption).toBe('');
    expect(post.alt).toBeNull();
  });

  it(`cuts the description to ${MAX_ALT_LENGTH} characters`, () => {
    const post = toGalleryPost(media({ alt_text: 'a'.repeat(MAX_ALT_LENGTH + 50) }), 'jpg');
    expect(post.alt).toHaveLength(MAX_ALT_LENGTH);
  });

  it('writes posts.json as an object with a posts array', () => {
    const post = toGalleryPost(media(), 'jpg');
    const file = buildPostsFile([post]);
    expect(JSON.parse(file)).toEqual({ posts: [post] });
    expect(file.endsWith('\n')).toBe(true);
  });
});

describe('Instagram errors', () => {
  it('explains how to fix an expired or invalid token (code 190)', () => {
    const error = classifyInstagramError(400, {
      error: { code: 190, message: 'Error validating access token' },
    });
    expect(error).toBeInstanceOf(UpdateError);
    expect(error.message).toMatch(/caducado/);
    expect(error.message).toMatch(/--nuevo-token/);
  });

  it('shows the code and message of other errors', () => {
    const error = classifyInstagramError(500, {
      error: { code: 2, message: 'Service temporarily unavailable' },
    });
    expect(error.message).toMatch(/\(2\)/);
    expect(error.message).toMatch(/Service temporarily unavailable/);
  });

  it('handles an unexpected body', () => {
    expect(classifyInstagramError(502, '<html>').message).toMatch(/HTTP 502/);
  });

  it('recognises a request for a field that does not exist', () => {
    const body = { error: { code: 100, message: 'Tried accessing nonexisting field (alt_text)' } };
    expect(isUnknownFieldError(body, 'alt_text')).toBe(true);
    expect(isUnknownFieldError({ error: { code: 190, message: 'alt_text' } }, 'alt_text')).toBe(
      false,
    );
    expect(isUnknownFieldError(null, 'alt_text')).toBe(false);
  });

  it('asks for the description only when requested', () => {
    expect(mediaFields(true)).toContain('alt_text');
    expect(mediaFields(false)).not.toContain('alt_text');
    expect(mediaFields(false)).toContain('children{media_type,media_url,thumbnail_url}');
  });
});

describe('token renewal', () => {
  it('reads the new token and computes when it expires', () => {
    const renewed = parseRefreshResponse(
      { access_token: TOKEN, token_type: 'bearer', expires_in: 5184000 },
      NOW,
    );
    expect(renewed.token).toBe(TOKEN);
    expect(renewed.expiresAt.toISOString()).toBe(new Date(NOW.getTime() + 60 * DAY).toISOString());
  });

  it('rejects an unexpected renewal response', () => {
    expect(() => parseRefreshResponse({ access_token: 'short', expires_in: 100 }, NOW)).toThrow(
      UpdateError,
    );
    expect(() => parseRefreshResponse({ access_token: TOKEN, expires_in: -1 }, NOW)).toThrow(
      UpdateError,
    );
    expect(() => parseRefreshResponse({ access_token: TOKEN }, NOW)).toThrow(UpdateError);
    expect(() => parseRefreshResponse(null, NOW)).toThrow(UpdateError);
  });

  it('gives a new token 60 days', () => {
    expect(newTokenExpiry(NOW).getTime() - NOW.getTime()).toBe(60 * DAY);
  });

  it('does not renew a token younger than one day, which Instagram rejects', () => {
    expect(shouldRefresh(new Date(NOW.getTime() + 60 * DAY), NOW)).toBe(false);
    expect(shouldRefresh(new Date(NOW.getTime() + 59.5 * DAY), NOW)).toBe(false);
    expect(shouldRefresh(new Date(NOW.getTime() + 58 * DAY), NOW)).toBe(true);
    expect(shouldRefresh(new Date(NOW.getTime() + 1 * DAY), NOW)).toBe(true);
  });

  it('does not try to renew an expired token', () => {
    expect(shouldRefresh(new Date(NOW.getTime() - 1), NOW)).toBe(false);
  });
});

describe('local state', () => {
  const valid = {
    token: TOKEN,
    tokenExpiresAt: '2027-02-03T12:00:00.000Z',
    ownerEmail: 'owner@example.com',
  };

  it('reads a valid file', () => {
    expect(parseLocalState(JSON.stringify(valid))).toEqual(valid);
  });

  it('accepts a file without email', () => {
    const { ownerEmail: _, ...withoutEmail } = valid;
    expect(parseLocalState(JSON.stringify(withoutEmail))).toEqual(withoutEmail);
  });

  it('drops an invalid email instead of failing', () => {
    expect(parseLocalState(JSON.stringify({ ...valid, ownerEmail: 'nope' }))).toEqual({
      token: TOKEN,
      tokenExpiresAt: valid.tokenExpiresAt,
    });
  });

  it('returns null when the file is not valid', () => {
    expect(parseLocalState('not json')).toBeNull();
    expect(parseLocalState('[]')).toBeNull();
    expect(
      parseLocalState(JSON.stringify({ ...valid, token: 'with spaces in it but long enough' })),
    ).toBeNull();
    expect(parseLocalState(JSON.stringify({ ...valid, tokenExpiresAt: 'tomorrow' }))).toBeNull();
  });

  it('writes the file back in the same shape', () => {
    expect(parseLocalState(serializeLocalState(valid))).toEqual(valid);
  });

  it('validates tokens and emails', () => {
    expect(isValidToken(TOKEN)).toBe(true);
    expect(isValidToken('short')).toBe(false);
    expect(isValidToken(`${TOKEN} ${TOKEN}`)).toBe(false);
    expect(isValidToken('x'.repeat(1001))).toBe(false);
    expect(isValidEmail('owner@example.com')).toBe(true);
    expect(isValidEmail('owner@example')).toBe(false);
    expect(isValidEmail('owner example.com')).toBe(false);
  });
});

describe('panel (Firebase)', () => {
  it('translates the sign-in errors', () => {
    const error = (message: string) => ({ error: { code: 400, message } });
    expect(signInErrorMessage(error('INVALID_LOGIN_CREDENTIALS'))).toBe(
      'Correo o contraseña incorrectos.',
    );
    expect(signInErrorMessage(error('INVALID_PASSWORD'))).toBe('Correo o contraseña incorrectos.');
    expect(signInErrorMessage(error('EMAIL_NOT_FOUND'))).toBe('Correo o contraseña incorrectos.');
    expect(signInErrorMessage(error('TOO_MANY_ATTEMPTS_TRY_LATER : Access disabled'))).toMatch(
      /Demasiados intentos/,
    );
    expect(
      signInErrorMessage(error('Requests from referer http://localhost:4200/ are blocked.')),
    ).toMatch(/localhost:4200/);
    expect(signInErrorMessage(error('SOMETHING_ELSE'))).toMatch(/SOMETHING_ELSE/);
    expect(signInErrorMessage(null)).toMatch(/No se pudo iniciar sesión/);
  });

  it('writes the status with the server time and the token expiry', () => {
    const body = statusCommitBody('my-project', new Date('2027-02-03T12:00:00.000Z'));
    expect(body).toEqual({
      writes: [
        {
          update: {
            name: 'projects/my-project/databases/(default)/documents/instagram/status',
            fields: { tokenExpiresAt: { timestampValue: '2027-02-03T12:00:00.000Z' } },
          },
          updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }],
        },
      ],
    });
  });

  it('points to the rules when Firestore rejects the write', () => {
    const message = firestoreErrorMessage(403, {
      error: { message: 'Missing or insufficient permissions.' },
    });
    expect(message).toMatch(/403/);
    expect(message).toMatch(/firestore\.rules/);
  });
});

describe('redact', () => {
  it('hides every secret in a text', () => {
    expect(redact(`token=${TOKEN}&x=${TOKEN}`, [TOKEN])).toBe('token=[oculto]&x=[oculto]');
  });

  it('ignores empty secrets', () => {
    expect(redact('hola', ['', undefined])).toBe('hola');
  });
});
