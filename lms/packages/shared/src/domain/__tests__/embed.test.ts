import { describe, expect, it } from 'vitest';
import { embedUrlFor, parseHttpsUrl, validateAttachment } from '../embed';

describe('embedUrlFor', () => {
  it('YouTube các dạng link → youtube-nocookie', () => {
    const want = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ';
    expect(embedUrlFor('youtube', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5')).toBe(want);
    expect(embedUrlFor('youtube', 'https://youtu.be/dQw4w9WgXcQ')).toBe(want);
    expect(embedUrlFor('youtube', 'https://youtube.com/shorts/dQw4w9WgXcQ')).toBe(want);
  });
  it('từ chối host giả mạo và id sai', () => {
    expect(embedUrlFor('youtube', 'https://youtube.com.evil.io/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(embedUrlFor('youtube', 'https://youtu.be/short')).toBeNull();
    expect(embedUrlFor('youtube', 'http://youtu.be/dQw4w9WgXcQ')).toBeNull();
  });
  it('Scratch và loại khác', () => {
    expect(embedUrlFor('scratch', 'https://scratch.mit.edu/projects/123456/')).toBe('https://scratch.mit.edu/projects/123456/embed');
    expect(embedUrlFor('scratch', 'https://scratch.mit.edu.evil.io/projects/1')).toBeNull();
    expect(embedUrlFor('colab', 'https://colab.research.google.com/drive/abc')).toBeNull();
  });
});

describe('validateAttachment / parseHttpsUrl', () => {
  it('chặn javascript:, http, URL có tài khoản', () => {
    expect(parseHttpsUrl('javascript:alert(1)')).toBeNull();
    expect(parseHttpsUrl('http://a.vn')).toBeNull();
    expect(parseHttpsUrl('https://user:pw@a.vn')).toBeNull();
    expect(parseHttpsUrl('https://localhost')).toBeNull();
  });
  it('thông báo lỗi theo loại', () => {
    expect(validateAttachment({ kind: 'link', url: 'https://github.com/a/b', title: 'x' })).toBeNull();
    expect(validateAttachment({ kind: 'youtube', url: 'https://github.com/a', title: 'x' })).toMatch(/YouTube/);
    expect(validateAttachment({ kind: 'link', url: 'ftp://a.vn', title: 'x' })).toMatch(/https/);
  });
});
