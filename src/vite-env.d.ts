/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** GA4 Measurement ID, ví dụ G-XXXXXXX. Để trống thì không gửi analytics. */
  readonly VITE_GA4_ID?: string;
  /** Địa chỉ LMS, ví dụ https://lms.tuananhtinhoc.info.vn. Để trống = ẩn nút Đăng nhập. */
  readonly VITE_LMS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
