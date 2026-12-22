// Fast original-puzzle generator for Tight Squeeze.
// Random layout -> explore every reachable arrangement -> keep the arrangement farthest from solved.
// Handles any board size up to 8x8 and bent pieces (L and U shapes) that slide along one direction.
//
// Build: gcc -O3 -march=native -o gen scripts/gen.c
// Run:   ./gen <seed> <seconds> <boardSize> <minPieces> <maxPieces> <%I3> <%L3> <%L4> <%U5> [maxStates]
// Prints one puzzle per line: optimal size pieces, then per piece: row col dir cells (dr dc)...
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
#define MAXP 21
#define TSIZE (1u << 21)
static int N, n, CAP = 250000;
static int dir[MAXP], nc[MAXP], cr[MAXP][5], cc[MAXP][5], fix[MAXP], ext[MAXP]; // dir 0 = slides left/right, 1 = up/down
static uint64_t *keys; static uint32_t *vals, *slot, *Q; static uint64_t *S; static int16_t *dist;
static uint64_t rs;
static uint32_t rnd(void){ rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (uint32_t)(rs >> 11); }
static inline int getp(uint64_t s, int i){ return (s >> (3*i)) & 7; }
static inline uint64_t setp(uint64_t s, int i, int p){ return (s & ~(7ULL << (3*i))) | ((uint64_t)p << (3*i)); }
static inline int cell(int i, int p, int k){ return dir[i] ? (p + cr[i][k]) * N + fix[i] + cc[i][k] : (fix[i] + cr[i][k]) * N + p + cc[i][k]; }
static void fill(uint64_t s, int8_t *g){ memset(g, -1, 64); for (int i = 0; i < n; i++){ int p = getp(s, i); for (int k = 0; k < nc[i]; k++) g[cell(i, p, k)] = i; } }
static inline int fits(const int8_t *g, int i, int p){ for (int k = 0; k < nc[i]; k++){ int v = g[cell(i, p, k)]; if (v != -1 && v != i) return 0; } return 1; }
static inline uint32_t find(uint64_t k){ uint32_t h = (uint32_t)((k * 0x9E3779B97F4A7C15ULL) >> 43); while (keys[h] && keys[h] != k + 1) h = (h + 1) & (TSIZE - 1); return h; }
static int nbrs(uint64_t s, uint64_t *out){
  int8_t g[64]; fill(s, g); int c = 0;
  for (int i = 0; i < n; i++){ int p = getp(s, i);
    for (int q = p - 1; q >= 0 && fits(g, i, q); q--) out[c++] = setp(s, i, q);
    for (int q = p + 1; q + ext[i] <= N && fits(g, i, q); q++) out[c++] = setp(s, i, q);
  }
  return c;
}
// Shapes are defined sliding left/right, then turned for up/down. kind: 0 I2, 1 I3, 2 L3, 3 L4, 4 U5
static int shape(int kind, int d, int (*o)[2]){
  int k = 0, side = rnd() & 1, end = rnd() & 1, len = kind == 0 ? 2 : kind == 2 ? 2 : 3;
  int spine = (kind >= 2) ? side : 0;
  for (int x = 0; x < len; x++){ o[k][0] = spine; o[k][1] = x; k++; }
  if (kind == 2 || kind == 3){ o[k][0] = 1 - spine; o[k][1] = end ? len - 1 : 0; k++; }
  if (kind == 4){ o[k][0] = 1 - spine; o[k][1] = 0; k++; o[k][0] = 1 - spine; o[k][1] = len - 1; k++; }
  if (d) for (int j = 0; j < k; j++){ int t = o[j][0]; o[j][0] = o[j][1]; o[j][1] = t; }
  return k;
}
int main(int argc, char **argv){
  if (argc < 10){ fprintf(stderr, "usage: gen seed seconds size minPieces maxPieces pI3 pL3 pL4 pU5 [maxStates]\n"); return 1; }
  rs = 88172645463325252ULL ^ ((uint64_t)atoi(argv[1]) * 2654435761ULL); double secs = atof(argv[2]); N = atoi(argv[3]);
  int minP = atoi(argv[4]), maxP = atoi(argv[5]), pI3 = atoi(argv[6]), pL3 = atoi(argv[7]), pL4 = atoi(argv[8]), pU5 = atoi(argv[9]);
  if (argc > 10) CAP = atoi(argv[10]);
  if (maxP > MAXP) maxP = MAXP;
  keys = calloc(TSIZE, 8); vals = malloc(TSIZE * 4); S = malloc((size_t)CAP * 8); dist = malloc((size_t)CAP * 2); Q = malloc((size_t)CAP * 4); slot = malloc((size_t)CAP * 4);
  clock_t t0 = clock(); uint64_t nb[MAXP * 8];
  while ((double)(clock() - t0) / CLOCKS_PER_SEC < secs){
    int8_t g[64]; memset(g, -1, 64); int hero = 1 + rnd() % (N - 2); uint64_t s = 0; n = 0;
    int target = minP + rnd() % (maxP - minP + 1), tries = 0, odd = 0;
    dir[0] = 0; nc[0] = 2; cr[0][0] = 0; cc[0][0] = 0; cr[0][1] = 0; cc[0][1] = 1; fix[0] = hero; ext[0] = 2;
    int hp = rnd() % (N - 3); s = setp(s, 0, hp); g[hero*N+hp] = 0; g[hero*N+hp+1] = 0; n = 1;
    while (n < target && tries++ < 400){
      int roll = rnd() % 100, kind = roll < pU5 ? 4 : roll < pU5 + pL4 ? 3 : roll < pU5 + pL4 + pL3 ? 2 : roll < pU5 + pL4 + pL3 + pI3 ? 1 : 0;
      int d = rnd() & 1, o[5][2], k = shape(kind, d, o), h = 0, w = 0;
      for (int j = 0; j < k; j++){ if (o[j][0] + 1 > h) h = o[j][0] + 1; if (o[j][1] + 1 > w) w = o[j][1] + 1; }
      int r = rnd() % (N - h + 1), c = rnd() % (N - w + 1), ok = 1;
      for (int j = 0; j < k; j++){ int rr = r + o[j][0], cx = c + o[j][1]; if (g[rr*N+cx] != -1) ok = 0; if (!d && rr == hero) ok = 0; }
      if (!ok) continue;
      for (int j = 0; j < k; j++){ g[(r + o[j][0])*N + c + o[j][1]] = n; cr[n][j] = o[j][0]; cc[n][j] = o[j][1]; }
      dir[n] = d; nc[n] = k; fix[n] = d ? c : r; ext[n] = d ? h : w; s = setp(s, n, d ? r : c); if (kind >= 2) odd++; n++;
    }
    if (n < minP) continue;
    if ((pL3 + pL4 + pU5) > 0 && odd < 1) continue;
    uint32_t m = 0, head = 0; int over = 0;
    uint32_t h = find(s); keys[h] = s + 1; vals[h] = 0; slot[m] = h; S[m++] = s;
    while (head < m && !over){ int c = nbrs(S[head++], nb);
      for (int j = 0; j < c; j++){ h = find(nb[j]); if (!keys[h]){ if (m >= (uint32_t)CAP){ over = 1; break; } keys[h] = nb[j] + 1; vals[h] = m; slot[m] = h; S[m++] = nb[j]; } } }
    if (!over){
      uint32_t qh = 0, qt = 0;
      for (uint32_t i = 0; i < m; i++){ if (getp(S[i], 0) == N - 2){ dist[i] = 0; Q[qt++] = i; } else dist[i] = -1; }
      if (qt){ uint32_t last = Q[0];
        while (qh < qt){ uint32_t i = Q[qh++]; last = i; int c = nbrs(S[i], nb);
          for (int j = 0; j < c; j++){ uint32_t v = vals[find(nb[j])]; if (dist[v] < 0){ dist[v] = dist[i] + 1; Q[qt++] = v; } } }
        int best = dist[last];
        if (best >= 3){
          int moved = 0; for (int i = 0; i < n; i++){ int p0 = getp(S[0], i); for (uint32_t k = 1; k < m && k < 6000; k++) if (getp(S[k], i) != p0){ moved++; break; } }
          if (moved >= n - 1){
            uint32_t cnt = 0, pick = last; for (uint32_t i = 0; i < m; i++) if (dist[i] == best && (rnd() % ++cnt) == 0) pick = i;
            printf("%d %d %d", best, N, n);
            for (int i = 0; i < n; i++){ int p = getp(S[pick], i); printf(" %d %d %c %d", dir[i] ? p : fix[i], dir[i] ? fix[i] : p, dir[i] ? 'v' : 'h', nc[i]); for (int k = 0; k < nc[i]; k++) printf(" %d %d", cr[i][k], cc[i][k]); }
            printf("\n"); fflush(stdout);
          }
        }
      }
    }
    for (uint32_t i = 0; i < m; i++) keys[slot[i]] = 0;
  }
  return 0;
}
