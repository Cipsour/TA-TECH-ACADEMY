import { describe, expect, it } from 'vitest';
import { detectKind, fileExtension, verifyUploadedFile } from '../fileCheck';

const bytes = (...arr: number[]) => new Uint8Array([...arr, ...new Array(32).fill(0x20)]);
const text = (s: string) => new TextEncoder().encode(s);
const PDF = bytes(0x25, 0x50, 0x44, 0x46, 0x2d, 0x31);
const EXE = bytes(0x4d, 0x5a, 0x90, 0x00);
const ZIP = bytes(0x50, 0x4b, 0x03, 0x04);
const ftyp = (brand: string) => new Uint8Array([0, 0, 0, 0x18, ...text('ftyp'), ...text(brand), 0, 0, 0, 0]);

describe('detectKind', () => {
  it('nhận diện định dạng phổ biến', () => {
    expect(detectKind(PDF)).toBe('pdf');
    expect(detectKind(bytes(0x89, 0x50, 0x4e, 0x47))).toBe('png');
    expect(detectKind(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('jpeg');
    expect(detectKind(text('GIF89a'))).toBe('gif');
    expect(detectKind(new Uint8Array([...text('RIFF'), 0, 0, 0, 0, ...text('WEBP')]))).toBe('webp');
    expect(detectKind(ZIP)).toBe('zip');
    expect(detectKind(bytes(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1))).toBe('ole');
    expect(detectKind(ftyp('heic'))).toBe('heic');
    expect(detectKind(ftyp('isom'))).toBe('mp4');
    expect(detectKind(EXE)).toBe('executable');
    expect(detectKind(bytes(0x7f, 0x45, 0x4c, 0x46))).toBe('executable');
    expect(detectKind(text('#!/usr/bin/env python3\nprint("Xin chào")\n'))).toBe('text');
    expect(detectKind(new Uint8Array([0x00, 0x01, 0x02]))).toBe('unknown');
    expect(detectKind(new Uint8Array())).toBe('unknown');
  });
});

describe('verifyUploadedFile', () => {
  it('kịch bản nghiệm thu SRS: .exe đổi đuôi thành .pdf → từ chối', () => {
    const r = verifyUploadedFile('bai-tap.pdf', EXE, []);
    expect(r.ok).toBe(false);
  });
  it('nhận file đúng định dạng', () => {
    expect(verifyUploadedFile('Bai7.PDF', PDF, ['pdf', 'docx'])).toEqual({ ok: true, kind: 'pdf' });
    expect(verifyUploadedFile('bai7.docx', ZIP, ['.docx'])).toEqual({ ok: true, kind: 'zip' });
    expect(verifyUploadedFile('bai7.py', text('for i in range(10):\n    print(i)\n'), [])).toEqual({ ok: true, kind: 'text' });
  });
  it('từ chối: không có đuôi, đuôi cấm, ngoài danh sách GV, không hỗ trợ, nội dung lệch', () => {
    expect(verifyUploadedFile('baitap', PDF, [])).toMatchObject({ ok: false });
    expect(verifyUploadedFile('setup.exe', EXE, [])).toMatchObject({ ok: false, reason: expect.stringMatching(/an toàn/) });
    expect(verifyUploadedFile('bai.png', bytes(0x89, 0x50, 0x4e, 0x47), ['pdf'])).toMatchObject({ ok: false, reason: expect.stringMatching(/\.pdf/) });
    expect(verifyUploadedFile('bai.xyz', PDF, [])).toMatchObject({ ok: false, reason: expect.stringMatching(/chưa hỗ trợ/) });
    expect(verifyUploadedFile('anh.jpg', PDF, [])).toMatchObject({ ok: false, reason: expect.stringMatching(/không đúng định dạng/) });
  });
  it('fileExtension', () => {
    expect(fileExtension('a.b.TAR')).toBe('tar');
    expect(fileExtension('noext')).toBe('');
  });
});
