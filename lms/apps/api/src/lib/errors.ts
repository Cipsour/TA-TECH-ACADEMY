/** Lỗi nghiệp vụ có mã + HTTP status + thông báo tiếng Việt; errorHandler đổi thành { code, message, fields? }. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const notFound = (what = 'Dữ liệu') => new AppError(404, 'NOT_FOUND', `${what} không tồn tại hoặc em không có quyền xem.`);
export const forbidden = (message = 'Em không có quyền thực hiện thao tác này.') => new AppError(403, 'FORBIDDEN', message);
export const unauthorized = () => new AppError(401, 'UNAUTHENTICATED', 'Vui lòng đăng nhập.');
export const badRequest = (message: string, fields?: Record<string, string>) =>
  new AppError(400, 'BAD_REQUEST', message, fields);
export const conflict = (message: string) => new AppError(409, 'CONFLICT', message);
