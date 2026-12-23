"""Kiểm tra tài liệu trong content/tai-lieu.  Chạy: python scripts/check_docs.py [slug ...]

- Khối ```python được CHẠY THẬT. Nếu ngay sau nó là khối ```text ket-qua thì kết quả in ra phải khớp.
- Có input(): đặt khối ```text nhap ngay TRƯỚC khối python (mỗi dòng là một lần nhập).
- ```python loi : khối cố ý gây lỗi, phải thoát khác 0.   ```python khong-chay : chỉ kiểm tra cú pháp.
- ```cpp chạy bằng g++ -std=c++17 theo cùng quy ước (loi / khong-chay / nhap / ket-qua).
Kết quả so khớp bỏ qua khoảng trắng cuối dòng. Mỗi khối chạy độc lập trong thư mục tạm.
"""
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from os import cpu_count
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "content" / "tai-lieu"
FENCE = re.compile(r"^```(\w*)[ \t]*([\w-]*)[ \t]*\n(.*?)^```[ \t]*$", re.M | re.S)


def norm(text: str) -> str:
    return "\n".join(line.rstrip() for line in text.strip("\n").splitlines()).rstrip()


def run(lang: str, code: str, stdin: str, cwd: str) -> subprocess.CompletedProcess[str]:
    kw = dict(input=stdin, capture_output=True, text=True, timeout=30, cwd=cwd)
    if lang == "python":
        return subprocess.run([sys.executable, "-X", "utf8", "-c", code], **kw)
    Path(cwd, "main.cpp").write_text(code, encoding="utf-8")
    built = subprocess.run(["g++", "-std=c++17", "-o", "main", "main.cpp"], **kw)
    return built if built.returncode else subprocess.run(["./main"], **kw)


def check(path: Path) -> tuple[int, list[str]]:
    text = path.read_text(encoding="utf-8")
    errors: list[str] = []
    if re.search(r"^# ", FENCE.sub("", text), re.M):
        errors.append(f"{path.name}: không dùng H1 (tiêu đề lấy từ metadata)")
    blocks = list(FENCE.finditer(text))
    count = 0
    for i, m in enumerate(blocks):
        lang, flag, code = m.groups()
        if lang not in ("python", "cpp"):
            continue
        count += 1
        where = f"{path.name}:{text.count(chr(10), 0, m.start()) + 1}"
        if flag == "khong-chay":
            if lang == "python":
                try:
                    compile(code, where, "exec")
                except SyntaxError as e:
                    errors.append(f"{where}: sai cú pháp: {e}")
            continue
        prev = blocks[i - 1] if i else None
        nxt = blocks[i + 1] if i + 1 < len(blocks) else None
        stdin = prev.group(3) if prev and prev.group(1, 2) == ("text", "nhap") else ""
        with tempfile.TemporaryDirectory() as cwd:
            try:
                r = run(lang, code, stdin, cwd)
            except subprocess.TimeoutExpired:
                errors.append(f"{where}: chạy quá 30 giây")
                continue
        if flag == "loi":
            if r.returncode == 0:
                errors.append(f"{where}: khối 'loi' nhưng không lỗi")
            continue
        if r.returncode:
            errors.append(f"{where}: lỗi khi chạy:\n{r.stderr[-600:]}")
        elif nxt and nxt.group(1, 2) == ("text", "ket-qua") and norm(r.stdout) != norm(nxt.group(3)):
            errors.append(f"{where}: kết quả không khớp.\n--- thật\n{norm(r.stdout)}\n--- ghi trong bài\n{norm(nxt.group(3))}")
    return count, errors


def main() -> int:
    wanted = set(sys.argv[1:])
    files = [p for p in sorted(ROOT.glob("*.md")) if not wanted or p.stem in wanted]
    total, errors = 0, []
    with ThreadPoolExecutor(max_workers=max(1, (cpu_count() or 2) // 2)) as pool:
        for n, e in pool.map(check, files):
            total += n
            errors += e
    print("\n".join(errors))
    print(f"{len(files)} tài liệu, {total} khối code, {len(errors)} lỗi")
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
