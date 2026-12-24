#!/usr/bin/env python3
"""5편 논리 퍼즐이 '정답 하나'인지 전부 따져 본다. 사용법: python3 tools/verify-part5.py"""
from itertools import permutations, product, combinations
from collections import deque

# ── 24장 안개 여관: 손님 6 × 방 × 짐 × 도착 순서 ──
G = ['고양이', '거위', '염소', '두꺼비', '다람쥐', '여우']
IT = ['화구통', '바이올린', '지팡이', '낚싯대', '우산', '모자상자']
# 방 1 2 3 = 아래층 왼쪽부터, 4 5 6 = 위층 왼쪽부터 (4는 1 바로 위)
CLUES = {
 '젖은 우산꽂이: 비는 첫 손님 때만 왔다 → 우산 주인이 1등': lambda r, i, a: a[i.index('우산')] == 1,
 '계단의 발굽 자국: 염소는 위층': lambda r, i, a: r[2] >= 4,
 '왼손잡이 물감 자국: 화구통은 고양이': lambda r, i, a: i[0] == '화구통',
 '천장 물 얼룩: 낚싯대 방은 우산 방 바로 위': lambda r, i, a: r[i.index('낚싯대')] == r[i.index('우산')] + 3,
 '벽 너머 음악: 거위 방은 바이올린 방 바로 옆(같은 층)': lambda r, i, a: abs(r[1]-r[i.index('바이올린')]) == 1 and (r[1]-1)//3 == (r[i.index('바이올린')]-1)//3,
 '촛불 길이: 여우는 고양이 바로 다음에 왔다': lambda r, i, a: a[5] == a[0]+1,
 '열쇠판: 마지막 손님이 6호 열쇠를 받았다': lambda r, i, a: r[a.index(6)] == 6,
 '낮은 옷걸이: 다람쥐는 3호': lambda r, i, a: r[4] == 3,
 '숙박부 눌린 자국: 두꺼비는 세 번째': lambda r, i, a: a[3] == 3,
 '모자상자 리본: 모자상자 주인은 5호': lambda r, i, a: r[i.index('모자상자')] == 5,
 '식당 시계(한 시간 느림)를 바로잡은 증언: 염소는 두꺼비 바로 다음에 왔다': lambda r, i, a: a[2] == a[3]+1,
 '초인종 줄: 고양이 방은 계단 옆 1호': lambda r, i, a: r[0] == 1,
}
def inn(clues):
    P = list(permutations(range(1, 7))); out = []
    for r in P:
        if r[4] != 3: continue
        for i in permutations(IT):
            if i[0] != '화구통': continue
            for a in P:
                if a[3] != 3 or a[5] != a[0]+1: continue
                if all(c(r, i, a) for c in clues): out.append((r, i, a))
    return out

# ── 22장 가면 쓴 장수 셋: 참말은 딱 하나 ──
def masks():
    st = [lambda p: p == 0, lambda p: p != 1, lambda p: p != 0]
    return [p for p in range(3) if sum(s(p) for s in st) == 1]

# ── 22장 물물교환: 물건 하나씩, 장수마다 한 번만 ──
TR = {'조개': [('소금', '게')], '소금': [('치즈', '염소'), ('등잔', '고양이')], '치즈': [('방울', '생쥐')],
      '등잔': [('밧줄', '두더지')], '방울': [('등잔', '고양이2')], '밧줄': [('종이배', '수달')]}
def barter():
    res = []
    def go(x, path):
        if x == '종이배': res.append(path); return
        for y, w in TR.get(x, []):
            if w not in [p[1] for p in path]: go(y, path+[(x, w, y)])
    go('조개', []); return res

# ── 23장 고리 자물쇠(고리 넷): 맨 앞 고리는 늘, 다른 고리는 '바로 앞 하나만' 걸려 있을 때 움직인다 ──
def rings(n=4):
    s, q, seen = (1,)*n, deque(), {}
    q.append(s); seen[s] = None
    while q:
        c = q.popleft()
        if not any(c):
            k = 0
            while seen[c]: c = seen[c]; k += 1
            return k
        for i in range(n):
            if i == 0 or (c[i-1] and not any(c[:i-1])):
                d = list(c); d[i] ^= 1; d = tuple(d)
                if d not in seen: seen[d] = c; q.append(d)

# ── 23장 미닫이 상자: 5×5 칸, 금 조각 K(가로 2칸)를 오른쪽 문(3번째 줄)으로 ──
SLIDE = ['GG.E.', 'AAAED', 'KKH.D', 'C.H.F', 'CBB.F']
def slide(rows):
    W, H = 5, 5; cells = {}
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != '.': cells.setdefault(c, []).append((x, y))
    st = tuple(sorted((k, tuple(v)) for k, v in cells.items())); q = deque([st]); seen = {st: None}
    while q:
        s = q.popleft(); d = dict(s)
        if (4, 2) in d['K']:
            path = []
            while seen[s]: s, m = seen[s]; path.append(m)
            return path[::-1]
        occ = {c for v in d.values() for c in v}
        for k, v in d.items():
            hor = v[0][1] == v[1][1]
            for dx, dy, nm in ([(1, 0, '→'), (-1, 0, '←')] if hor else [(0, 1, '↓'), (0, -1, '↑')]):
                for n in range(1, 5):
                    w = tuple((x+dx*n, y+dy*n) for x, y in v)
                    if any(not (0 <= x < W and 0 <= y < H) or ((x, y) in occ and (x, y) not in v) for x, y in w): break
                    t = tuple(sorted({**d, k: w}.items()))
                    if t not in seen: seen[t] = (s, k+nm+str(n)); q.append(t)

# ── 25장 그림 아홉 폭: (위, 오른쪽, 아래, 왼쪽) 가장자리가 이어지게 3×3 ──
def quilt(t):
    out = []
    def go(pos, used):
        if pos == 9: out.append(tuple(used)); return
        for k in range(9):
            if k in used: continue
            u, r, d, l = t[k]
            if pos % 3 and t[used[pos-1]][1] != l: continue
            if not pos % 3 and l != '담': continue
            if pos % 3 == 2 and r != '담': continue
            if pos > 2 and t[used[pos-3]][2] != u: continue
            if pos < 3 and u != '담': continue
            if pos > 5 and d != '담': continue
            go(pos+1, used+[k])
    go(0, []); return out
def make_quilt():
    import random
    for seed in range(20000):
        R = random.Random(seed); K = ['길', '강', '담']
        h = [[R.choice(K) for _ in range(2)] for _ in range(3)]; v = [[R.choice(K) for _ in range(3)] for _ in range(2)]
        t = [(v[y-1][x] if y else '담', h[y][x] if x < 2 else '담', v[y][x] if y < 2 else '담', h[y][x-1] if x else '담') for y in range(3) for x in range(3)]
        flat = sum(h, []) + sum(v, [])
        if len(set(t)) == 9 and flat.count('담') >= 3 and len(quilt(t)) == 1: return seed, t

if __name__ == '__main__':
    s = inn(CLUES.values()); print('24장 여관 정답 수:', len(s))
    for r, i, a in s[:3]:
        for k in range(6): print('  ', G[k], f'{r[k]}호', i[k], f'{a[k]}번째')
    print('22장 가면: 종이가 든 상자 =', ['첫째', '둘째', '셋째'][masks()[0]], '/ 정답 수', len(masks()))
    for p in barter(): print('22장 교환:', ' → '.join([p[0][0]]+[x[2] for x in p]), f'({len(p)}번)')
    print('23장 고리 넷 최소 횟수:', rings()); p = slide(SLIDE); print('23장 미닫이 최소:', p and len(p), p)
    q = make_quilt(); print('25장 그림 아홉 폭:', q)

# ── 22장 구현판: 여우 말 세 벌(각각 참말 하나·답 하나), 지도 길 하나 ──
def fox_sets():
    for says, ans in [([(0,0),(1,1),(0,1)],1), ([(2,1),(0,1),(2,0)],0), ([(1,0),(2,1),(1,1)],2)]:
        assert [b for b in range(3) if sum((b == k) != bool(no) for k, no in says) == 1] == [ans]
def route():
    ed = dict(a='bc', b='acd', c='abei', d='befz', e='cdgj', f='dgh', g='efhk', h='fg', i='c', j='e', k='g', z='d')
    out = []
    def go(p):
        if p[-1] == 'z': out.append(p); return
        for n in ed[p[-1]]:
            if n not in p: go(p + n)
    go('a'); return [p for p in out if ('bc' in p or 'cb' in p) and 'h' in p]
if __name__ == '__main__':
    fox_sets(); r = route(); assert r == ['abceghfdz'], r; print('22장 여우 말 세 벌 OK, 지도 길:', r)
