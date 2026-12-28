Tìm đường ngắn nhất ra khỏi mê cung. Đếm số hồ nước trên bản đồ. Kiểm tra hai bạn có quen nhau qua bạn chung hay không. Ba bài này dùng chung hai thuật toán: BFS và DFS. Đọc xong em viết được cả hai và biết lúc nào dùng cái nào.

## Hai cách đi khám phá

Hình dung em lạc trong mê cung.

- **DFS (đi sâu trước):** cứ thấy lối là đi tới cùng, cụt thì quay lại ngã rẽ gần nhất.
- **BFS (loang đều):** đổ nước vào ô xuất phát. Giây 1 nước lan ra các ô kề, giây 2 lan thêm một lớp nữa. Nước tới ô nào ở giây thứ k thì đường ngắn nhất tới ô đó dài đúng k bước.

Cả hai đều đi qua mỗi ô một lần, đều phải **đánh dấu ô đã thăm** để không đi vòng tròn.

## DFS: đếm hồ nước

Bản đồ có `W` là nước, `.` là đất. Các ô nước chung cạnh thuộc cùng một hồ. Có mấy hồ?

Cách làm: quét từng ô. Gặp ô nước chưa thăm thì đó là một hồ mới; tăng biến đếm rồi "tô" hết cả hồ để không đếm lại.

```cpp
#include <iostream>
#include <vector>
#include <string>
using namespace std;

vector<string> b = {
    "WW..W",
    "W...W",
    "..W..",
    "WW..."
};
int n = b.size(), m = b[0].size();
int dx[] = {-1, 1, 0, 0};
int dy[] = {0, 0, -1, 1};

void toMau(int x, int y) {
    b[x][y] = '.';                       // đánh dấu đã thăm
    for (int k = 0; k < 4; k++) {
        int u = x + dx[k], v = y + dy[k];
        if (u >= 0 && u < n && v >= 0 && v < m && b[u][v] == 'W')
            toMau(u, v);
    }
}

int main() {
    int dem = 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++)
            if (b[i][j] == 'W') { dem++; toMau(i, j); }
    cout << "So ho: " << dem << "\n";
}
```

```text ket-qua
So ho: 4
```

Hai mảng `dx`, `dy` ghi sẵn bốn hướng: lên, xuống, trái, phải. Đề cho đi cả chéo thì thêm bốn hướng nữa, phần còn lại giữ nguyên.

Điều kiện biên `u >= 0 && u < n...` phải đứng **trước** `b[u][v]`. C++ kiểm tra từ trái qua, sai là dừng luôn nên không bao giờ đọc ra ngoài bảng.

## BFS: đường ngắn nhất trong mê cung

`S` là chỗ đứng, `E` là lối ra, `#` là tường. BFS dùng **hàng đợi**: ô nào thấy trước thì xử lý trước.

Bảng `d` vừa lưu khoảng cách, vừa làm luôn việc đánh dấu (−1 là chưa tới). Bảng `truoc` nhớ mình đi từ ô nào tới, để lần ngược ra đường đi.

```python
from collections import deque

b = ["S.#.....",
     "..#.###.",
     "....#E..",
     ".##.####",
     "........"]
n, m = len(b), len(b[0])
xs, ys = 0, 0
d = [[-1] * m for _ in range(n)]
truoc = {}
d[xs][ys] = 0
hang = deque([(xs, ys)])
while hang:
    x, y = hang.popleft()
    if b[x][y] == "E":
        break
    for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        u, v = x + dx, y + dy
        if 0 <= u < n and 0 <= v < m and b[u][v] != "#" and d[u][v] == -1:
            d[u][v] = d[x][y] + 1
            truoc[(u, v)] = (x, y)
            hang.append((u, v))

print("So buoc:", d[x][y])
ve = [list(dong) for dong in b]
o = truoc[(x, y)]
while o != (xs, ys):
    ve[o[0]][o[1]] = "*"
    o = truoc[o]
for dong in ve:
    print("".join(dong))
```

```text ket-qua
So buoc: 15
S.#*****
*.#*###*
****#E**
.##.####
........
```

Chạy lại bằng tay vài bước đầu, em sẽ thấy hàng đợi luôn chứa các ô có khoảng cách k rồi tới k + 1, không lẫn lộn. Vì vậy lần **đầu tiên** chạm tới `E` đã là ngắn nhất.

Lưu ý: điều này chỉ đúng khi mỗi bước tốn như nhau. Nếu đường có độ dài khác nhau thì phải dùng thuật toán khác (Dijkstra).

## Từ mê cung sang đồ thị

Lưới chỉ là một dạng đồ thị. Tổng quát hơn, ta có n đỉnh và danh sách cạnh. Lưu bằng **danh sách kề**: với mỗi đỉnh, ghi các đỉnh nối với nó.

Sáu bạn, các cặp quen nhau: 1–2, 2–3, 4–5. Có mấy nhóm bạn?

```text nhap
6 3
1 2
2 3
4 5
```

```cpp
#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> ke(n + 1);
    while (m--) {
        int u, v;
        cin >> u >> v;
        ke[u].push_back(v);
        ke[v].push_back(u);          // quen nhau hai chiều
    }
    vector<bool> tham(n + 1, false);
    int nhom = 0;
    for (int s = 1; s <= n; s++) {
        if (tham[s]) continue;
        nhom++;
        cout << "Nhom " << nhom << ":";
        queue<int> q;
        q.push(s);
        tham[s] = true;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            cout << " " << u;
            for (int v : ke[u])
                if (!tham[v]) { tham[v] = true; q.push(v); }
        }
        cout << "\n";
    }
}
```

```text ket-qua
Nhom 1: 1 2 3
Nhom 2: 4 5
Nhom 3: 6
```

Độ phức tạp O(n + m): mỗi đỉnh vào hàng đợi một lần, mỗi cạnh được nhìn hai lần.

## BFS hay DFS

| Câu hỏi của đề | Chọn |
| --- | --- |
| Ít bước nhất, đường ngắn nhất (mỗi bước như nhau) | BFS |
| Đếm vùng, tô màu, có đi tới được không | cái nào cũng được |
| Liệt kê mọi cách, quay lui | DFS |
| Lưới rất lớn, sợ đệ quy quá sâu | BFS |

## Lỗi hay gặp

- **Đánh dấu lúc lấy ra khỏi hàng đợi.** Một ô sẽ bị đẩy vào nhiều lần, hàng đợi phình to. Phải đánh dấu **ngay khi đẩy vào**.
- **Python báo `RecursionError`.** Mặc định Python chỉ cho gọi lồng khoảng 1000 lớp. Lưới lớn thì dùng BFS, hoặc tự viết DFS bằng một danh sách làm ngăn xếp.
- **Nhầm hàng với cột.** `b[x][y]`: x là hàng, y là cột. Đề ghi "x là cột" thì đổi lại cho cẩn thận.
- **Cạnh hai chiều chỉ thêm một chiều.** Đồ thị vô hướng cần hai lệnh `push_back`.
- **Quên `queue` hết mà vẫn chưa tới `E`.** Phải in ra "không có đường", đừng in khoảng cách của ô cuối cùng.

## Bài tập

1. Trong bản đồ hồ nước ở trên, nếu tính cả ô chạm nhau qua góc thì còn mấy hồ?
2. In diện tích (số ô) của hồ lớn nhất.
3. Quân mã trên bàn cờ 8×8 đứng ở góc (0, 0). Cần ít nhất mấy nước để tới góc đối diện (7, 7)?
4. Đám cháy bắt đầu từ **nhiều** ô `F` cùng lúc, mỗi phút lan sang bốn ô kề không phải tường. Sau bao nhiêu phút thì cháy hết? Thử với `["F..", ".#.", "..F"]`.

### Đáp án

**Bài 1.** 3 hồ. Ô (2, 2) chạm góc với ô (3, 1), nên hai hồ này nhập làm một.

**Bài 2.** Cho `toMau` trả về số ô: bắt đầu `int dt = 1;`, mỗi lần gọi đệ quy thì `dt += toMau(u, v);`, cuối hàm `return dt;`. Với bản đồ trên, đáp án là 3.

**Bài 3.** Giữ nguyên BFS, chỉ đổi bốn hướng thành tám nước đi của mã.

```python
from collections import deque

nuoc = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]
d = {(0, 0): 0}
hang = deque([(0, 0)])
while hang:
    x, y = hang.popleft()
    for dx, dy in nuoc:
        o = (x + dx, y + dy)
        if 0 <= o[0] < 8 and 0 <= o[1] < 8 and o not in d:
            d[o] = d[(x, y)] + 1
            hang.append(o)
print(d[(7, 7)])
```

```text ket-qua
6
```

**Bài 4.** Đẩy tất cả ô `F` vào hàng đợi ngay từ đầu với khoảng cách 0, rồi loang như thường. Đáp án là khoảng cách lớn nhất.

```python
from collections import deque

b = ["F..", ".#.", "..F"]
d = {(i, j): 0 for i in range(3) for j in range(3) if b[i][j] == "F"}
hang = deque(d)
while hang:
    x, y = hang.popleft()
    for u, v in [(x-1, y), (x+1, y), (x, y-1), (x, y+1)]:
        if 0 <= u < 3 and 0 <= v < 3 and b[u][v] != "#" and (u, v) not in d:
            d[(u, v)] = d[(x, y)] + 1
            hang.append((u, v))
print(max(d.values()))
```

```text ket-qua
2
```
