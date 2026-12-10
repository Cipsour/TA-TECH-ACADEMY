/** "Nguyễn Văn Minh" → "Minh N."; "Minh" → "Minh"; chuỗi rỗng → "Học viên". */
export function abbreviateName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Học viên';
  if (parts.length === 1) return parts[0];
  const given = parts[parts.length - 1];
  const familyInitial = parts[0].charAt(0).toLocaleUpperCase('vi-VN');
  return `${given} ${familyInitial}.`;
}
