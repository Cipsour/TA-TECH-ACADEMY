import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { Readable } from 'node:stream';
import { SIGNED_URL_TTL_SECONDS, type Storage } from './types';

export interface S3Config {
  endpoint?: string;
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

/** Cloudflare R2 / MinIO / AWS S3 (S3 API). Bucket phải private và đặt CORS cho phép PUT từ origin LMS. */
export class S3Storage implements Storage {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(cfg: S3Config) {
    this.bucket = cfg.bucket;
    this.client = new S3Client({
      region: cfg.region,
      endpoint: cfg.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey }
    });
  }

  async createUploadUrl(key: string, opts: { mime: string; size: number }) {
    const url = await getSignedUrl(
      this.client,
      new PutObjectCommand({ Bucket: this.bucket, Key: key, ContentType: opts.mime, ContentLength: opts.size }),
      { expiresIn: SIGNED_URL_TTL_SECONDS }
    );
    return { url, method: 'PUT' as const, headers: { 'Content-Type': opts.mime } };
  }

  createDownloadUrl(key: string, opts: { filename: string; mime: string; inline: boolean }) {
    const disposition = `${opts.inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(opts.filename)}`;
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ResponseContentType: opts.inline ? opts.mime : 'application/octet-stream',
        ResponseContentDisposition: disposition
      }),
      { expiresIn: SIGNED_URL_TTL_SECONDS }
    );
  }

  async head(key: string) {
    try {
      const out = await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
      return { size: out.ContentLength ?? 0 };
    } catch {
      return null;
    }
  }

  async readHead(key: string, bytes: number) {
    const out = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key, Range: `bytes=0-${bytes - 1}` }));
    return (await out.Body?.transformToByteArray()) ?? new Uint8Array();
  }

  async getStream(key: string) {
    const out = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    return out.Body as Readable;
  }

  async delete(key: string) {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}
