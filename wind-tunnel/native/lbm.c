// Two-dimensional lattice Boltzmann air (D2Q9), compiled to WebAssembly.
// Build: see tools/build-wasm.sh. src/lbm.js holds the same maths in JavaScript terms.
//
//  - Recursive regularized collision with a Smagorinsky eddy viscosity.
//  - Pull scheme. The boundary writes the reflected population into the solid cell that the
//    next pull reads, so no copy pass is needed.
//  - Bouzidi interpolated bounce-back on the body, with a wall velocity for rotation and slip.
//  - A sponge on the edge that pulls the air towards the free stream plus the body's own vortex.
#define N9 9
typedef float f32;
extern unsigned char __heap_base;
static f32 *F[2]; static f32 *M; // M = mask: 0 fluid, 1 solid
static int nx, ny, n, cur;
f32 *RHO, *UX, *UY;
static f32 tau0 = 0.51f, smag = 0.0f;
// links: cell, dir, q, wall vx, vy, slip, rx, ry
#define MAXL 6000
static int *Lc, *Ld; static f32 *Lq, *Lvx, *Lvy, *Ls, *Lrx, *Lry, *Ltx, *Lty; static int nl; // tx, ty: along the wall
// sponge: cell, strength, target u, v, flag
#define MAXS 40000
static int *Sc; static f32 *Sa, *Su, *Sv; static int ns;
#define MAXB 30000
static int *Bc; static int nb; // cells in the body
static f32 *OUT; // fx, fy, m accumulators, steps, rho mean
static const int CX[9] = {0,1,0,-1,0,1,-1,-1,1};
static const int CY[9] = {0,0,1,0,-1,1,1,-1,-1};
static const int OP[9] = {0,3,4,1,2,7,8,5,6};
static const f32 W[9] = {4.f/9,1.f/9,1.f/9,1.f/9,1.f/9,1.f/36,1.f/36,1.f/36,1.f/36};
static unsigned top;
static void *al(int b){ top = (top + 63) & ~63u; void *p = (void*)top; top += b; return p; }
#define EX __attribute__((visibility("default")))
EX int init(int x, int y){
  nx = x; ny = y; n = x*y; cur = 0; top = (unsigned)&__heap_base;
  F[0] = al(4*9*n); F[1] = al(4*9*n); M = al(4*n); RHO = al(4*n); UX = al(4*n); UY = al(4*n);
  Lc = al(4*MAXL); Ld = al(4*MAXL); Lq = al(4*MAXL); Lvx = al(4*MAXL); Lvy = al(4*MAXL); Ls = al(4*MAXL); Lrx = al(4*MAXL); Lry = al(4*MAXL); Ltx = al(4*MAXL); Lty = al(4*MAXL);
  Sc = al(4*MAXS); Sa = al(4*MAXS); Su = al(4*MAXS); Sv = al(4*MAXS); OUT = al(64); Bc = al(4*MAXB);
  unsigned need = (top + 65535) / 65536, have = __builtin_wasm_memory_size(0);
  if (need > have) if (__builtin_wasm_memory_grow(0, need - have) == (unsigned long)-1) return 0;
  nl = ns = nb = 0; return 1;
}
EX int ptr(int k){ switch(k){case 0:return (int)M;case 1:return (int)RHO;case 2:return (int)UX;case 3:return (int)UY;
  case 4:return (int)Lc;case 5:return (int)Ld;case 6:return (int)Lq;case 7:return (int)Lvx;case 8:return (int)Lvy;case 9:return (int)Ls;
  case 10:return (int)Lrx;case 11:return (int)Lry;case 12:return (int)Sc;case 13:return (int)Sa;case 14:return (int)Su;case 15:return (int)Sv;case 16:return (int)OUT;case 17:return (int)Bc;case 18:return (int)Ltx;case 19:return (int)Lty;} return 0; }
EX void setLinks(int k){ nl = k > MAXL ? MAXL : k; }
EX void setBody(int k){ nb = k > MAXB ? MAXB : k; }
EX void setSponge(int k){ ns = k > MAXS ? MAXS : k; }
EX void setVisc(f32 t, f32 cs2){ tau0 = t; smag = cs2; }
static inline f32 feq(int i, f32 r, f32 u, f32 v){
  f32 cu = 3.f*(CX[i]*u + CY[i]*v); return W[i]*r*(1.f + cu + .5f*cu*cu - 1.5f*(u*u+v*v)); }
EX void setCell(int c, f32 r, f32 u, f32 v){ for (int i=0;i<9;i++){ f32 e = feq(i,r,u,v); F[0][i*n+c]=e; F[1][i*n+c]=e; } RHO[c]=r; UX[c]=u; UY[c]=v; }
EX void fill(f32 u, f32 v){ for (int c=0;c<n;c++) setCell(c,1.f,u,v); }

static void collide(void){
  f32 *restrict g = F[1-cur]; const f32 *restrict f = F[cur];
  const f32 t0 = tau0, sm = smag;
  for (int y=1;y<ny-1;y++){
    int b = y*nx;
    const f32 *restrict f0=f+b, *restrict f1=f+1*n+b-1, *restrict f2=f+2*n+b-nx, *restrict f3=f+3*n+b+1, *restrict f4=f+4*n+b+nx,
      *restrict f5=f+5*n+b-1-nx, *restrict f6=f+6*n+b+1-nx, *restrict f7=f+7*n+b+1+nx, *restrict f8=f+8*n+b-1+nx;
    f32 *restrict g0=g+b, *restrict g1=g+n+b, *restrict g2=g+2*n+b, *restrict g3=g+3*n+b, *restrict g4=g+4*n+b,
      *restrict g5=g+5*n+b, *restrict g6=g+6*n+b, *restrict g7=g+7*n+b, *restrict g8=g+8*n+b;
    f32 *restrict R=RHO+b, *restrict U=UX+b, *restrict V=UY+b;
#pragma clang loop vectorize(enable) interleave(disable)
    for (int x=1;x<nx-1;x++){
      f32 a0=f0[x],a1=f1[x],a2=f2[x],a3=f3[x],a4=f4[x],a5=f5[x],a6=f6[x],a7=f7[x],a8=f8[x];
      f32 r=a0+a1+a2+a3+a4+a5+a6+a7+a8, ir=1.f/r;
      f32 u=(a1+a5+a8-a3-a6-a7)*ir, v=(a2+a5+a6-a4-a7-a8)*ir;
      f32 uu=u*u, vv=v*v, uv=u*v;
      // second-order non-equilibrium moments
      f32 pxx=a1+a3+a5+a6+a7+a8 - r*(uu+1.f/3), pyy=a2+a4+a5+a6+a7+a8 - r*(vv+1.f/3), pxy=a5-a6+a7-a8 - r*uv;
      f32 q=__builtin_sqrtf(pxx*pxx+pyy*pyy+2.f*pxy*pxy);
      f32 tau=.5f*(t0+__builtin_sqrtf(t0*t0+sm*q*ir));
      f32 k=1.f-1.f/tau;
      pxx*=k; pyy*=k; pxy*=k;
      f32 pxxy=2.f*u*pxy+v*pxx, pxyy=2.f*v*pxy+u*pyy;
      f32 Axx=r*uu+pxx, Ayy=r*vv+pyy, Axy=r*uv+pxy, Axxy=r*uu*v+pxxy, Axyy=r*u*vv+pxyy;
      // Hermite series: w [ r + 3 c.j + 4.5 Hxx Axx + ... + 13.5 (Hxxy Axxy + Hxyy Axyy) ]
      f32 jx=3.f*r*u, jy=3.f*r*v;
      f32 qx=4.5f*Axx, qy=4.5f*Ayy, s=r-(qx+qy)*(1.f/3);
      f32 tx=4.5f*Axyy, ty=4.5f*Axxy; // 13.5/3
      f32 h0=(4.f/9)*s;
      f32 e1=s+qx, e2=s+qy, e5=s+qx+qy, x9=9.f*Axy;
      f32 h1=(1.f/9)*(e1+jx-tx), h3=(1.f/9)*(e1-jx+tx), h2=(1.f/9)*(e2+jy-ty), h4=(1.f/9)*(e2-jy+ty);
      f32 dx=jx+2.f*tx, dy=jy+2.f*ty;
      f32 h5=(1.f/36)*(e5+x9+dx+dy), h7=(1.f/36)*(e5+x9-dx-dy), h6=(1.f/36)*(e5-x9-dx+dy), h8=(1.f/36)*(e5-x9+dx-dy);
      g0[x]=h0; g1[x]=h1; g2[x]=h2; g3[x]=h3; g4[x]=h4; g5[x]=h5; g6[x]=h6; g7[x]=h7; g8[x]=h8;
      R[x]=r; U[x]=u; V[x]=v;
    }
  }
}
EX void step(int k){
  while (k-- > 0){
    collide();
    f32 *g = F[1-cur];
    // cells inside the body stay at rest
    for (int l=0;l<nb;l++){ int c=Bc[l]; for (int i=0;i<9;i++) g[i*n+c]=W[i]; RHO[c]=1.f; UX[c]=UY[c]=0.f; }
    f32 fx=0, fy=0, mo=0;
    for (int l=0;l<nl;l++){
      int c=Lc[l], i=Ld[l], o=OP[i]; f32 q=Lq[l];
      int s = c + CX[i] + CY[i]*nx, b = c - CX[i] - CY[i]*nx;
      f32 vx=Lvx[l], vy=Lvy[l];
      if (Ls[l]>0.f){ f32 a=Ls[l]*((UX[c]-vx)*Ltx[l]+(UY[c]-vy)*Lty[l]); vx+=a*Ltx[l]; vy+=a*Lty[l]; } // slide along the wall only
      f32 mv=6.f*W[i]*RHO[c]*(CX[i]*vx+CY[i]*vy);
      f32 fi=g[i*n+c], r;
      if (q<.5f) r = M[b]>.5f ? fi-mv : 2.f*q*fi+(1.f-2.f*q)*g[i*n+b]-mv;
      else { f32 h=.5f/q; r = h*(fi-mv)+(1.f-h)*g[o*n+c]; }
      g[o*n+s]=r;
      f32 e=fi+r-2.f*W[i]; f32 ax=e*CX[i], ay=e*CY[i];
      fx+=ax; fy+=ay; mo+=Lrx[l]*ay-Lry[l]*ax;
    }
    OUT[0]+=fx; OUT[1]+=fy; OUT[2]+=mo; OUT[3]+=1.f;
    // edge
    for (int l=0;l<ns;l++){
      int c=Sc[l]; f32 a=Sa[l]; f32 r,u,v;
      if (Su[l]>50.f){ // outlet column: copy the column before it, hold the density near 1
        for (int i=0;i<9;i++) g[i*n+c]=g[i*n+c-1];
        r=RHO[c-1]; u=UX[c-1]; v=UY[c-1]; RHO[c]=r; UX[c]=u; UY[c]=v;
        for (int i=0;i<9;i++) g[i*n+c]+=a*(feq(i,1.f,u,v)-feq(i,r,u,v));
      } else {
        u=Su[l]; v=Sv[l];
        for (int i=0;i<9;i++) g[i*n+c]+=a*(feq(i,1.f,u,v)-g[i*n+c]);
        if (a>.99f){ RHO[c]=1.f; UX[c]=u; UY[c]=v; }
      }
    }
    cur=1-cur;
  }
}
EX f32 check(void){ f32 m=0; for(int c=0;c<n;c++){ f32 u=UX[c]*UX[c]+UY[c]*UY[c]; if(!(u<1e3f)) return 1e9f; if(u>m)m=u;} return m; }
