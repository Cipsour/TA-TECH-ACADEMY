/** false = trình duyệt không cho sao chép; giao diện phải hiện nội dung để người dùng tự chép. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
