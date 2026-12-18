import {
  AutoplayState,
  MAX_ALT_LENGTH,
  MAX_CAPTION_LENGTH,
  MAX_POSTS,
  RESUME_DELAY_MS,
  autoplayAllowed,
  parseGallery,
} from './gallery';

const POST = {
  id: '17895695668004550',
  image: 'instagram/17895695668004550.jpg',
  caption: 'Atardecer 🌅\n#viajes',
  alt: null,
};

describe('parseGallery', () => {
  it('should keep valid posts in their order', () => {
    const second = { ...POST, id: '2', image: 'instagram/2.webp', alt: 'Playa' };
    expect(parseGallery({ posts: [POST, second] })).toEqual([POST, second]);
  });

  it('should accept the three image types', () => {
    for (const extension of ['jpg', 'png', 'webp']) {
      const post = { ...POST, image: `instagram/${POST.id}.${extension}` };
      expect(parseGallery({ posts: [post] })).toEqual([post]);
    }
  });

  it('should drop posts with missing or extra fields', () => {
    const { alt: _, ...withoutAlt } = POST;
    expect(parseGallery({ posts: [withoutAlt] })).toEqual([]);
    expect(parseGallery({ posts: [{ ...POST, likes: 3 }] })).toEqual([]);
    expect(parseGallery({ posts: [null, 'post', 3, []] })).toEqual([]);
  });

  it('should drop ids that are not only digits', () => {
    for (const id of ['', 'abc', '../1', '1'.repeat(31), 12]) {
      expect(parseGallery({ posts: [{ ...POST, id, image: `instagram/${id}.jpg` }] })).toEqual([]);
    }
  });

  it('should only load images from instagram/ with the same id', () => {
    for (const image of [
      'https://evil.example/1.jpg',
      '/instagram/17895695668004550.jpg',
      'instagram/1.jpg',
      'instagram/17895695668004550.gif',
      'instagram/../17895695668004550.jpg',
      'other/17895695668004550.jpg',
    ]) {
      expect(parseGallery({ posts: [{ ...POST, image }] })).toEqual([]);
    }
  });

  it(`should accept captions of up to ${MAX_CAPTION_LENGTH} characters, also empty`, () => {
    expect(parseGallery({ posts: [{ ...POST, caption: '' }] })).toHaveLength(1);
    expect(
      parseGallery({ posts: [{ ...POST, caption: 'a'.repeat(MAX_CAPTION_LENGTH) }] }),
    ).toHaveLength(1);
    expect(
      parseGallery({ posts: [{ ...POST, caption: 'a'.repeat(MAX_CAPTION_LENGTH + 1) }] }),
    ).toEqual([]);
    expect(parseGallery({ posts: [{ ...POST, caption: null }] })).toEqual([]);
  });

  it(`should accept a description of 1 to ${MAX_ALT_LENGTH} characters, or null`, () => {
    expect(parseGallery({ posts: [{ ...POST, alt: 'a' }] })).toHaveLength(1);
    expect(parseGallery({ posts: [{ ...POST, alt: 'a'.repeat(MAX_ALT_LENGTH) }] })).toHaveLength(1);
    expect(parseGallery({ posts: [{ ...POST, alt: '' }] })).toEqual([]);
    expect(parseGallery({ posts: [{ ...POST, alt: 'a'.repeat(MAX_ALT_LENGTH + 1) }] })).toEqual([]);
  });

  it('should keep the first post when an id is repeated', () => {
    const repeated = { ...POST, caption: 'Otra' };
    expect(parseGallery({ posts: [POST, repeated] })).toEqual([POST]);
  });

  it('should show up to 24 posts', () => {
    expect(MAX_POSTS).toBe(24);
  });

  it(`should keep at most ${MAX_POSTS} posts`, () => {
    const posts = Array.from({ length: 25 }, (_, index) => ({
      ...POST,
      id: String(index + 1),
      image: `instagram/${index + 1}.jpg`,
    }));
    expect(parseGallery({ posts })).toHaveLength(MAX_POSTS);
  });

  it('should give an empty gallery when the file has no posts array', () => {
    expect(parseGallery(null)).toEqual([]);
    expect(parseGallery('<html>')).toEqual([]);
    expect(parseGallery([POST])).toEqual([]);
    expect(parseGallery({ posts: 'none' })).toEqual([]);
  });
});

describe('autoplayAllowed', () => {
  const MOVING: AutoplayState = {
    reducedMotion: false,
    hovering: false,
    keyboardFocus: false,
    expandedCaptions: 0,
    viewerOpen: false,
    touching: false,
    visible: true,
    resumeAt: 0,
    now: 10_000,
  };

  it('should move when nothing stops it', () => {
    expect(autoplayAllowed(MOVING)).toBe(true);
  });

  it.each<[string, Partial<AutoplayState>]>([
    ['the visitor prefers reduced motion', { reducedMotion: true }],
    ['the mouse is over it', { hovering: true }],
    ['it has the keyboard focus', { keyboardFocus: true }],
    ['a caption is expanded', { expandedCaptions: 1 }],
    ['a photo is enlarged', { viewerOpen: true }],
    ['a finger is on it', { touching: true }],
    ['it is off screen or the tab is hidden', { visible: false }],
  ])('should stop when %s', (_, change) => {
    expect(autoplayAllowed({ ...MOVING, ...change })).toBe(false);
  });

  it('should wait one second after the last interaction (feature 011, HU-4)', () => {
    expect(RESUME_DELAY_MS).toBe(1000);
  });

  it(`should wait ${RESUME_DELAY_MS} ms after the last interaction`, () => {
    const resumeAt = 5_000 + RESUME_DELAY_MS;
    expect(autoplayAllowed({ ...MOVING, resumeAt, now: resumeAt - 1 })).toBe(false);
    expect(autoplayAllowed({ ...MOVING, resumeAt, now: resumeAt })).toBe(true);
  });
});
