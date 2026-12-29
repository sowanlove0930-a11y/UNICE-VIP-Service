/* the visitor's document travels inside the link itself (after #), so nothing is stored on a server.
   z + deflate-raw + base64url, or r + base64url when the browser cannot compress */
var JFLINK = (function () {
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode.apply(null, u.subarray(i, i + 4096)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const pipe = async (u, st) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(st)).arrayBuffer());
  /* small inflate for phones without DecompressionStream */
  function inflate(src) {
    const out = []; let p = 0, bit = 0, n = 0;
    const need = k => { while (n < k) { if (p >= src.length) throw new Error('end'); bit |= src[p++] << n; n += 8; } }, bits = k => { if (!k) return 0; need(k); const v = bit & ((1 << k) - 1); bit >>>= k; n -= k; return v; };
    const tree = len => { const c = new Array(16).fill(0), o = new Array(16).fill(0), s = []; len.forEach(l => c[l]++); c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; len.forEach((l, i) => { if (l) s[o[l]++] = i; }); return {c, s}; };
    const sym = t => { let code = 0, first = 0, ix = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const k = t.c[l]; if (code - k < first) return t.s[ix + code - first]; ix += k; first = (first + k) << 1; code <<= 1; } throw new Error('code'); };
    const LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LX = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    const DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], DX = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    let last = 0;
    while (!last) {
      last = bits(1); const type = bits(2); let L, D;
      if (type === 0) { bit = 0; n = 0; const l = src[p] | src[p + 1] << 8; p += 4; for (let i = 0; i < l; i++) out.push(src[p++]); continue; }
      if (type === 1) { const a = []; for (let i = 0; i < 288; i++) a.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); L = tree(a); D = tree(new Array(30).fill(5)); }
      else if (type === 2) {
        const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Array(19).fill(0), O = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15], a = [];
        for (let i = 0; i < hc; i++) cl[O[i]] = bits(3); const T = tree(cl);
        while (a.length < hl + hd) { const s = sym(T); if (s < 16) a.push(s); else { const v = s === 16 ? a[a.length - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) a.push(v); } }
        L = tree(a.slice(0, hl)); D = tree(a.slice(hl, hl + hd));
      } else throw new Error('type');
      for (;;) { const s = sym(L); if (s < 256) out.push(s); else if (s === 256) break; else { const l = LB[s - 257] + bits(LX[s - 257]), ds = sym(D), d = DB[ds] + bits(DX[ds]); if (d > out.length) throw new Error('far'); for (let i = 0; i < l; i++) out.push(out[out.length - d]); } }
    }
    return new Uint8Array(out);
  }
  async function enc(a) {
    const u = new TextEncoder().encode(JSON.stringify(a));
    if (window.CompressionStream) { try { return 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch (e) {} }
    return 'r' + b64(u);
  }
  async function dec(h) {
    let u = un64(h.slice(1));
    if (h[0] === 'z') { let v = null; if (window.DecompressionStream) { try { v = await pipe(u, new DecompressionStream('deflate-raw')); } catch (e) {} } u = v || inflate(u); } else if (h[0] !== 'r') throw new Error('kind');
    return JSON.parse(new TextDecoder().decode(u));
  }
  /* only the chosen headline of the AI answer goes along */
  function pack(p, d) {
    const c = d.ct || {}, ai = d.ai ? [d.ai.bigs[d.pick] || d.ai.bigs[0], d.ai.head, d.ai.story, d.ai.qa] : d.pick;
    return [1, p.name, p.ft, p.str.slice(0, 3), d.job, d.y, d.did, d.cert, d.rest, d.g, d.note, d.kw, d.vow, d.time, d.look, [c.tel || '', c.mail || '', c.co || '', c.term || ''], ai, d.ed || 0];
  }
  function unpack(a) {
    if (!Array.isArray(a) || a[0] !== 1) throw new Error('v');
    const s = (v, n) => String(v == null ? '' : v).slice(0, n), num = (v, m) => Math.min(m, Math.max(0, v | 0)), list = (v, m) => (Array.isArray(v) ? v : []).map(x => x | 0).filter(x => x >= 0 && x < m), txt = v => (Array.isArray(v) ? v : []).map(x => s(x, 400));
    const job = num(a[4], MJOB.length - 1), ai = Array.isArray(a[16]) ? {bigs:[txt(a[16][0]).concat('', '').slice(0, 2)], head:s(a[16][1], 60), story:txt(a[16][2]), qa:(a[16][3] || []).map(x => txt(x).concat('', '').slice(0, 2))} : null;
    const e = a[17] && typeof a[17] === 'object' ? a[17] : {}, ed = {more:[]}; Object.keys(e).forEach(k => { if (k === 'more') ed.more = (Array.isArray(e.more) ? e.more : []).slice(0, 3).map(m => ({work:s(m.work, 80), co:s(m.co, 80), term:s(m.term, 80), did:s(m.did, 600)})); else if (/^[a-z]{1,8}\d?$/.test(k)) ed[k] = s(e[k], 900); });
    return {p:{id:'me', name:s(a[1], 20), ft:s(a[2], 40), str:list(a[3], MKW.length), mentor:[]},
     d:{step:0, out:'intro', job, y:num(a[5], 60), did:list(a[6], MJOB[job].did.length), cert:list(a[7], MCERT.length), rest:list(a[8], MREST.length), g:num(a[9], 60), proud:-1, note:s(a[10], 200), kw:list(a[11], MKW.length), vow:list(a[12], MVOW.length), time:s(a[13], 40), look:num(a[14], 2), ct:{tel:s((a[15] || [])[0], 40), mail:s((a[15] || [])[1], 60), co:s((a[15] || [])[2], 60), term:s((a[15] || [])[3], 60)}, pick:ai ? 0 : num(a[16], 2), ai, ed}};
  }
  return {enc, dec, pack, unpack, inflate};
})();
