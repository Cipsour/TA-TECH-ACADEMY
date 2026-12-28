/** Che email và số điện thoại Việt Nam trước khi gửi câu hỏi lên dịch vụ AI bên ngoài (chuyển từ local-advisor của bản Codex). */
export function maskContacts(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi, '[email]')
    .replace(/(?<!\d)(?:\+?84|0)(?:[ .()-]*\d){8,10}(?!\d)/g, '[số điện thoại]');
}
