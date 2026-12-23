// A small bridge from Node to OpenGL ES 3 through GLX. With Xvfb and Mesa it renders in software, with no browser.
// call(index, ints[], floats[], pointer) runs one GL function. Integer and float arguments use separate registers on x86-64.
#define NAPI_VERSION 8
#include <node_api.h>
#include <dlfcn.h>
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
#include <stdio.h>
typedef void *P; typedef intptr_t I;
static P fn[400]; static int nf = 0; static P (*gp)(const char *); static P dpy, pbuf, ctx;
#define A(n) napi_value a[n]; size_t c = n; napi_get_cb_info(e, i, &c, a, 0, 0)
static napi_value num(napi_env e, double v) { napi_value r; napi_create_double(e, v, &r); return r; }
static napi_value init(napi_env e, napi_callback_info i) {
  P x = dlopen("libX11.so.6", RTLD_NOW), g = dlopen("libGL.so.1", RTLD_NOW); if (!x || !g) return num(e, -1);
  P (*od)(char *) = dlsym(x, "XOpenDisplay"); dpy = od(0); if (!dpy) return num(e, -2); gp = dlsym(g, "glXGetProcAddressARB");
  P *(*cf)(P, int, int *, int *) = dlsym(g, "glXChooseFBConfig"); int at[] = {0x8010, 5, 0x8011, 1, 0}, n = 0; P *cs = cf(dpy, 0, at, &n); if (!n) return num(e, -3);
  P (*cc)(P, P, P, int, int *) = gp("glXCreateContextAttribsARB"); int ca[] = {0x2091, 3, 0x2092, 0, 0x9126, 4, 0}; ctx = cc(dpy, cs[0], 0, 1, ca); if (!ctx) return num(e, -4);
  P (*pb)(P, P, int *) = dlsym(g, "glXCreatePbuffer"); int pa[] = {0x8041, 16, 0x8040, 16, 0}; pbuf = pb(dpy, cs[0], pa); int (*mc)(P, P, P) = dlsym(g, "glXMakeCurrent"); return num(e, mc(dpy, pbuf, ctx)); }
static napi_value func(napi_env e, napi_callback_info i) { A(1); char s[80]; size_t l; napi_get_value_string_utf8(e, a[0], s, 80, &l); fn[nf] = gp(s); return num(e, fn[nf] ? nf++ : -1); }
static P data(napi_env e, napi_value v) { napi_valuetype t; napi_typeof(e, v, &t); if (t == napi_number) { int64_t q; napi_get_value_int64(e, v, &q); return (P)(I)q; } if (t != napi_object) return 0; bool b; P p = 0; size_t l;
  napi_is_typedarray(e, v, &b); if (b) { napi_get_typedarray_info(e, v, 0, &l, &p, 0, 0); return p; } napi_is_arraybuffer(e, v, &b); if (b) { napi_get_arraybuffer_info(e, v, &p, &l); return p; } napi_is_dataview(e, v, &b); if (b) { napi_get_dataview_info(e, v, &l, &p, 0, 0); } return p; }
// call(f, floats, a0, a1, ...): a typed array becomes a pointer. floats: how many of the last arguments are floats.
static napi_value call(napi_env e, napi_callback_info i) { A(16); int64_t f, k; napi_get_value_int64(e, a[0], &f); napi_get_value_int64(e, a[1], &k); I v[12] = {0}; float q[4] = {0}; int n = (int)c - 2 - (int)k; for (int j = 0; j < n; j++) v[j] = (I)data(e, a[j + 2]); for (int j = 0; j < k; j++) { double d; napi_get_value_double(e, a[2 + n + j], &d); q[j] = (float)d; }
  I r = ((I(*)(I, I, I, I, I, I, float, float, float, float, I, I, I, I, I, I))fn[f])(v[0], v[1], v[2], v[3], v[4], v[5], q[0], q[1], q[2], q[3], v[6], v[7], v[8], v[9], v[10], v[11]); return num(e, (double)(int32_t)r); }
static napi_value str(napi_env e, napi_callback_info i) { A(3); int64_t f, x = 0, y = 0; napi_get_value_int64(e, a[0], &f); napi_get_value_int64(e, a[1], &x); if (c > 2) napi_get_value_int64(e, a[2], &y); const char *s = ((const char *(*)(I, I))fn[f])(x, y); napi_value r; napi_create_string_utf8(e, s ? s : "", NAPI_AUTO_LENGTH, &r); return r; }
// source(f, shader, text), name(f, program, text), info(f, object) and active(f, program, index)
static napi_value source(napi_env e, napi_callback_info i) { A(3); int64_t f, o; napi_get_value_int64(e, a[0], &f); napi_get_value_int64(e, a[1], &o); size_t l; napi_get_value_string_utf8(e, a[2], 0, 0, &l); char *s = malloc(l + 1); napi_get_value_string_utf8(e, a[2], s, l + 1, &l); const char *q = s; ((void (*)(int, int, const char **, int *))fn[f])((int)o, 1, &q, 0); free(s); return 0; }
static napi_value name(napi_env e, napi_callback_info i) { A(4); int64_t f, o, x = 0; napi_get_value_int64(e, a[0], &f); napi_get_value_int64(e, a[1], &o); char s[512]; size_t l; napi_get_value_string_utf8(e, a[2], s, 512, &l); if (c > 3) { napi_get_value_int64(e, a[3], &x); ((void (*)(int, int, char *))fn[f])((int)o, (int)x, s); return 0; } return num(e, ((int (*)(int, char *))fn[f])((int)o, s)); }
static napi_value info(napi_env e, napi_callback_info i) { A(2); int64_t f, o; napi_get_value_int64(e, a[0], &f); napi_get_value_int64(e, a[1], &o); static char s[65536]; int l = 0; s[0] = 0; ((void (*)(int, int, int *, char *))fn[f])((int)o, 65535, &l, s); napi_value r; napi_create_string_utf8(e, s, l, &r); return r; }
static napi_value active(napi_env e, napi_callback_info i) { A(3); int64_t f, o, x; napi_get_value_int64(e, a[0], &f); napi_get_value_int64(e, a[1], &o); napi_get_value_int64(e, a[2], &x); char s[512]; int l = 0, z = 0, t = 0; ((void (*)(int, int, int, int *, int *, int *, char *))fn[f])((int)o, (int)x, 512, &l, &z, &t, s); napi_value r, v; napi_create_object(e, &r); napi_create_string_utf8(e, s, l, &v); napi_set_named_property(e, r, "name", v); napi_set_named_property(e, r, "size", num(e, z)); napi_set_named_property(e, r, "type", num(e, t)); return r; }
static napi_value start(napi_env e, napi_value x) { const char *n[] = {"init", "func", "call", "str", "source", "name", "info", "active"}; napi_callback f[] = {init, func, call, str, source, name, info, active}; for (int k = 0; k < 8; k++) { napi_value v; napi_create_function(e, n[k], NAPI_AUTO_LENGTH, f[k], 0, &v); napi_set_named_property(e, x, n[k], v); } return x; }
NAPI_MODULE(gl, start)
