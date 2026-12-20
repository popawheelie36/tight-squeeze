// Fast original-puzzle generator. Random layout -> explore every reachable arrangement ->
// keep the arrangement farthest from solved. Prints: optimal n then n x "r c len dir".
// Build: gcc -O3 -march=native -o gen scripts/gen.c    Run: ./gen <seed> <seconds>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
#define N 6
#define CAP (1u << 19)
#define TSIZE (1u << 21)
static int n, dir[16], len[16], fix[16];
static uint64_t *keys; static uint32_t *vals; static uint64_t *S; static int16_t *dist; static uint32_t *Q, *slot;
static uint64_t rs;
static uint32_t rnd(void){ rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (uint32_t)(rs >> 11); }
static inline int getp(uint64_t s, int i){ return (s >> (3*i)) & 7; }
static inline uint64_t setp(uint64_t s, int i, int p){ return (s & ~(7ULL << (3*i))) | ((uint64_t)p << (3*i)); }
static void fill(uint64_t s, int8_t *g){
  memset(g, -1, 36);
  for (int i = 0; i < n; i++){ int p = getp(s, i);
    for (int k = 0; k < len[i]; k++){ if (dir[i]) g[(p+k)*N + fix[i]] = i; else g[fix[i]*N + p + k] = i; } }
}
static inline uint32_t find(uint64_t k){ uint32_t h = (uint32_t)((k * 0x9E3779B97F4A7C15ULL) >> 43);
  while (keys[h] && keys[h] != k + 1) h = (h + 1) & (TSIZE - 1); return h; }
static int nbrs(uint64_t s, uint64_t *out){
  int8_t g[36]; fill(s, g); int c = 0;
  for (int i = 0; i < n; i++){ int p = getp(s, i);
    for (int q = p - 1; q >= 0; q--){ int cell = dir[i] ? q*N + fix[i] : fix[i]*N + q; if (g[cell] != -1) break; out[c++] = setp(s, i, q); }
    for (int q = p + 1; q + len[i] <= N; q++){ int e = q + len[i] - 1; int cell = dir[i] ? e*N + fix[i] : fix[i]*N + e; if (g[cell] != -1) break; out[c++] = setp(s, i, q); }
  }
  return c;
}
int main(int argc, char **argv){
  rs = 88172645463325252ULL ^ ((uint64_t)atoi(argv[1]) * 2654435761ULL); double secs = atof(argv[2]);
  keys = calloc(TSIZE, 8); vals = malloc(TSIZE * 4); S = malloc(CAP * 8); dist = malloc(CAP * 2); Q = malloc(CAP * 4); slot = malloc(CAP * 4);
  clock_t t0 = clock(); uint64_t nb[80];
  while ((double)(clock() - t0) / CLOCKS_PER_SEC < secs){
    int8_t g[36]; memset(g, -1, 36); int hero = 1 + rnd() % 4; uint64_t s = 0; n = 0;
    int target = 4 + rnd() % 11; int tries = 0;
    dir[0] = 0; len[0] = 2; fix[0] = hero; int hp = rnd() % 3; s = setp(s, 0, hp); g[hero*N+hp] = 0; g[hero*N+hp+1] = 0; n = 1;
    while (n < target && tries++ < 300){
      int d = rnd() & 1, l = (rnd() % 100 < 70) ? 2 : 3, f = rnd() % N, p = rnd() % (N - l + 1);
      if (!d && f == hero) continue; int ok = 1;
      for (int k = 0; k < l; k++){ int cell = d ? (p+k)*N + f : f*N + p + k; if (g[cell] != -1) ok = 0; }
      if (!ok) continue;
      for (int k = 0; k < l; k++){ int cell = d ? (p+k)*N + f : f*N + p + k; g[cell] = n; }
      dir[n] = d; len[n] = l; fix[n] = f; s = setp(s, n, p); n++;
    }
    // enumerate component
    uint32_t m = 0, head = 0; int over = 0;
    uint32_t h = find(s); keys[h] = s + 1; vals[h] = 0; slot[m] = h; S[m++] = s;
    while (head < m && !over){ int c = nbrs(S[head++], nb);
      for (int j = 0; j < c; j++){ h = find(nb[j]); if (!keys[h]){ if (m >= CAP){ over = 1; break; } keys[h] = nb[j] + 1; vals[h] = m; slot[m] = h; S[m++] = nb[j]; } } }
    if (!over){
      uint32_t qh = 0, qt = 0;
      for (uint32_t i = 0; i < m; i++){ if (getp(S[i], 0) == N - 2){ dist[i] = 0; Q[qt++] = i; } else dist[i] = -1; }
      if (qt){ uint32_t last = Q[0];
        while (qh < qt){ uint32_t i = Q[qh++]; last = i; int c = nbrs(S[i], nb);
          for (int j = 0; j < c; j++){ uint32_t v = vals[find(nb[j])]; if (dist[v] < 0){ dist[v] = dist[i] + 1; Q[qt++] = v; } } }
        int best = dist[last];
        if (best >= 3){
          // count pieces that can ever move, to skip layouts with dead weight
          int moved = 0; for (int i = 0; i < n; i++){ int p0 = getp(S[0], i); for (uint32_t k = 1; k < m && k < 4000; k++) if (getp(S[k], i) != p0){ moved++; break; } }
          if (moved >= n - 1){
            // choose among farthest states pseudo-randomly
            uint32_t cnt = 0, pick = last; for (uint32_t i = 0; i < m; i++) if (dist[i] == best && (rnd() % ++cnt) == 0) pick = i;
            printf("%d %d", best, n);
            for (int i = 0; i < n; i++){ int p = getp(S[pick], i); printf(" %d %d %d %c", dir[i] ? p : fix[i], dir[i] ? fix[i] : p, len[i], dir[i] ? 'v' : 'h'); }
            printf("\n");
          }
        }
      }
    }
    for (uint32_t i = 0; i < m; i++) keys[slot[i]] = 0;
  }
  return 0;
}
