/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** GA4 Measurement ID, ví dụ G-XXXXXXX. Để trống thì không gửi analytics. */
  readonly VITE_GA4_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
