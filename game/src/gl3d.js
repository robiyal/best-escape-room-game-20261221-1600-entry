// A small hand-written WebGL1 engine for one lamplit room.
// Every surface shares one warm light direction (the work lamp) and one
// indigo fog colour, so the whole room agrees about where light lives.
// Geometry is built from boxes, cylinders, spheres and extruded outlines,
// flat-shaded, with procedural material grain in the fragment shader.

const VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec3 aColor;
attribute float aMat;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec3 vWorld;
varying vec3 vNorm;
varying vec3 vColor;
varying float vMat;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vWorld = world.xyz;
  vNorm = normalize(mat3(uModel) * aNorm);
  vColor = aColor;
  vMat = aMat;
  gl_Position = uMVP * world;
}`;

const FRAG = `
precision mediump float;
varying vec3 vWorld;
varying vec3 vNorm;
varying vec3 vColor;
varying float vMat;
uniform vec3 uLightDir;
uniform vec3 uLampPos;
uniform vec3 uCamPos;
uniform vec3 uFogColor;
uniform float uAlpha;
uniform float uTime;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec3 base = vColor;
  int mat = int(vMat + 0.5);
  if (mat == 1) {            // wood grain
    float g = sin((vWorld.x * 3.1 + vWorld.z * 7.0 + vWorld.y * 2.0) * 6.0
                  + hash(floor(vWorld.xz * 3.0)) * 2.4);
    base *= 0.86 + 0.14 * g;
  } else if (mat == 2) {     // floor planks
    float plank = floor(vWorld.x * 1.6);
    float seam = smoothstep(0.0, 0.05, fract(vWorld.x * 1.6))
               * smoothstep(1.0, 0.95, fract(vWorld.x * 1.6));
    float joint = smoothstep(0.0, 0.03, fract(vWorld.z * 0.55 + hash(vec2(plank, 7.0))))
                * smoothstep(1.0, 0.97, fract(vWorld.z * 0.55 + hash(vec2(plank, 7.0))));
    base *= (0.72 + 0.28 * seam * joint) * (0.85 + 0.3 * hash(vec2(plank, 3.0)));
    base *= 0.92 + 0.08 * sin(vWorld.z * 26.0 + plank * 9.0);
  } else if (mat == 3) {     // plaster / cloth noise
    base *= 0.9 + 0.2 * hash(floor(vWorld.xy * 14.0) + floor(vWorld.z * 14.0));
  } else if (mat == 4) {     // piano keys: pale stripes
    float k = fract(vWorld.x * 9.0);
    base *= 0.78 + 0.22 * smoothstep(0.0, 0.12, k) * smoothstep(1.0, 0.88, k);
  } else if (mat == 5) {     // stained glass cells
    vec2 cell = floor(vec2(vWorld.x * 3.2, vWorld.y * 3.2));
    float h = hash(cell);
    vec3 jewel = mix(vec3(0.05, 0.45, 0.5), vec3(0.85, 0.45, 0.12), step(0.45, h));
    jewel = mix(jewel, vec3(0.55, 0.16, 0.35), step(0.78, h));
    jewel = mix(jewel, vec3(0.25, 0.2, 0.6), step(0.92, h));
    vec2 f = fract(vec2(vWorld.x * 3.2, vWorld.y * 3.2));
    float lead = smoothstep(0.0, 0.09, f.x) * smoothstep(1.0, 0.91, f.x)
               * smoothstep(0.0, 0.09, f.y) * smoothstep(1.0, 0.91, f.y);
    base = jewel * (0.25 + 0.75 * lead);
  } else if (mat == 6) {     // rug pattern
    vec2 p = vWorld.xz * 2.2;
    float diamond = abs(fract(p.x + p.y) - 0.5) + abs(fract(p.x - p.y) - 0.5);
    base *= 0.84 + 0.3 * smoothstep(0.55, 0.45, diamond);
  }
  vec3 n = normalize(vNorm);
  vec3 toLamp = uLampPos - vWorld;
  float dist = length(toLamp);
  float atten = 1.0 / (1.0 + 0.034 * dist * dist);
  float diff = max(dot(n, normalize(toLamp)), 0.0);
  float dirDiff = max(dot(n, normalize(uLightDir)), 0.0);
  vec3 viewDir = normalize(uCamPos - vWorld);
  vec3 halfVec = normalize(normalize(toLamp) + viewDir);
  float spec = pow(max(dot(n, halfVec), 0.0), mat == 7 ? 42.0 : 14.0)
             * (mat == 7 ? 0.85 : 0.18);
  float rim = pow(1.0 - abs(dot(n, viewDir)), 3.0) * 0.35;
  vec3 warm = vec3(1.0, 0.72, 0.42);
  vec3 ambient = vec3(0.26, 0.28, 0.44);
  vec3 lit = base * (ambient + warm * (diff * atten * 1.85 + dirDiff * 0.42))
           + warm * spec * atten + vec3(0.45, 0.55, 0.85) * rim * base;
  if (mat == 8) lit = base * (1.5 + 0.25 * sin(uTime * 7.0));  // emissive
  if (mat == 9) lit = base;                                     // unlit glow/shadow
  float fogF = smoothstep(9.0, 20.0, length(uCamPos - vWorld));
  lit = mix(lit, uFogColor, fogF * 0.55);
  gl_FragColor = vec4(lit, uAlpha);
}`;

// ---- tiny matrix kit (column-major, like WebGL expects) ----
export function ident() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
export function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}
export function translate(x, y, z) { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; }
export function scaleM(x, y, z) { const m = ident(); m[0] = x; m[5] = y; m[10] = z; return m; }
export function rotX(a) { const c = Math.cos(a), s = Math.sin(a);
  return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }
export function rotY(a) { const c = Math.cos(a), s = Math.sin(a);
  return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }
export function rotZ(a) { const c = Math.cos(a), s = Math.sin(a);
  return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; }
export function compose(...ms) { return ms.reduce((a, b) => mul(a, b), ident()); }
export function perspective(fovDeg, aspect, near, far) {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return [f / aspect,0,0,0, 0,f,0,0, 0,0,(far + near) * nf,-1, 0,0,2 * far * near * nf,0];
}
function sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function norm(a) { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }
export function lookAt(eye, target, up = [0, 1, 0]) {
  const z = norm(sub(eye, target));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
          -(x[0]*eye[0]+x[1]*eye[1]+x[2]*eye[2]),
          -(y[0]*eye[0]+y[1]*eye[1]+y[2]*eye[2]),
          -(z[0]*eye[0]+z[1]*eye[1]+z[2]*eye[2]), 1];
}
export function applyMat(m, p) {
  return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],
          m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],
          m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
}

// ---- geometry builders: each returns {pos, norm, col, mat} flat arrays ----
export function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
export class Mesh {
  constructor() { this.pos = []; this.norm = []; this.col = []; this.mat = []; }
  tri(a, b, c, color, mat = 0) {
    const n = norm(cross(sub(b, a), sub(c, a)));
    for (const p of [a, b, c]) { this.pos.push(...p); this.norm.push(...n); this.col.push(...color); this.mat.push(mat); }
  }
  quad(a, b, c, d, color, mat = 0) { this.tri(a, b, c, color, mat); this.tri(a, c, d, color, mat); }
  // Axis-aligned box centred at (x,y,z) with size (w,h,d); optional per-face tint.
  box(x, y, z, w, h, d, color, mat = 0) {
    const x0 = x - w/2, x1 = x + w/2, y0 = y - h/2, y1 = y + h/2, z0 = z - d/2, z1 = z + d/2;
    const dark = color.map((v) => v * 0.72), mid = color.map((v) => v * 0.88);
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1], color, mat);      // front
    this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0], dark, mat);       // back
    this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0], mid, mat);        // top
    this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1], dark, mat);       // bottom
    this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0], mid, mat);        // left
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1], color, mat);      // right
  }
  // Vertical cylinder (or cone when rTop differs), centred at (x,y,z).
  cyl(x, y, z, rBot, rTop, h, color, mat = 0, seg = 14) {
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const p = (r, a, yy) => [x + Math.cos(a) * r, yy, z + Math.sin(a) * r];
      const shade = color.map((v) => v * (0.8 + 0.2 * Math.cos(a0 - 0.7)));
      this.quad(p(rBot, a0, y - h/2), p(rBot, a1, y - h/2), p(rTop, a1, y + h/2), p(rTop, a0, y + h/2), shade, mat);
      this.tri([x, y + h/2, z], p(rTop, a0, y + h/2), p(rTop, a1, y + h/2), color, mat);
      this.tri([x, y - h/2, z], p(rBot, a1, y - h/2), p(rBot, a0, y - h/2), color.map((v) => v * 0.6), mat);
    }
  }
  sphere(x, y, z, r, color, mat = 0, seg = 12, rings = 8, squashY = 1) {
    const pt = (i, j) => {
      const th = (j / rings) * Math.PI, ph = (i / seg) * Math.PI * 2;
      return [x + r * Math.sin(th) * Math.cos(ph), y + r * Math.cos(th) * squashY, z + r * Math.sin(th) * Math.sin(ph)];
    };
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const shade = color.map((v) => v * (0.78 + 0.22 * Math.cos((i / seg) * Math.PI * 2 - 0.7)));
      this.quad(pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), pt(i, j), shade, mat);
    }
  }
  // Extrude a top-view outline (array of [x,z]) between y0 and y1.
  prism(outline, y0, y1, color, mat = 0, topColor = null, bottomColor = null) {
    const n = outline.length;
    for (let i = 0; i < n; i++) {
      const [ax, az] = outline[i], [bx, bz] = outline[(i + 1) % n];
      const shade = color.map((v) => v * (0.75 + 0.25 * Math.abs(Math.sin(i * 1.3))));
      this.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], shade, mat);
    }
    // Fan caps around the centroid (outline is convex enough for our shapes).
    const cx = outline.reduce((s, p) => s + p[0], 0) / n;
    const cz = outline.reduce((s, p) => s + p[1], 0) / n;
    for (let i = 0; i < n; i++) {
      const [ax, az] = outline[i], [bx, bz] = outline[(i + 1) % n];
      this.tri([cx, y1, cz], [ax, y1, az], [bx, y1, bz], topColor || color, mat);
      this.tri([cx, y0, cz], [bx, y0, bz], [ax, y0, az], bottomColor || color.map((v) => v * 0.55), mat);
    }
  }
  // Flat disc on the floor (contact shadows, light pools).
  disc(x, y, z, r, color, mat = 9, seg = 20, squashZ = 0.72) {
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      this.tri([x, y, z],
        [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r * squashZ],
        [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r * squashZ], color, mat);
    }
  }
  // Ring facing the camera-ish (visible sound), in the XY plane at z.
  ring(x, y, z, r, thick, color, mat = 8, seg = 36) {
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const p = (rr, a) => [x + Math.cos(a) * rr, y + Math.sin(a) * rr, z];
      this.quad(p(r, a0), p(r, a1), p(r + thick, a1), p(r + thick, a0), color, mat);
    }
  }
  // Merge another mesh under a transform.
  add(other, m = ident()) {
    for (let i = 0; i < other.pos.length; i += 3) {
      const p = applyMat(m, [other.pos[i], other.pos[i+1], other.pos[i+2]]);
      // Normal: rotate only (drop translation, renormalise).
      const nv = [other.norm[i], other.norm[i+1], other.norm[i+2]];
      const nr = norm([m[0]*nv[0]+m[4]*nv[1]+m[8]*nv[2],
                       m[1]*nv[0]+m[5]*nv[1]+m[9]*nv[2],
                       m[2]*nv[0]+m[6]*nv[1]+m[10]*nv[2]]);
      this.pos.push(...p); this.norm.push(...nr);
      this.col.push(other.col[i], other.col[i+1], other.col[i+2]);
      this.mat.push(other.mat[i / 3]);
    }
  }
  get count() { return this.pos.length / 3; }
}

export class Renderer {
  constructor(canvas) {
    this.gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!this.gl) throw new Error("WebGL unavailable");
    const gl = this.gl;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    this.prog = gl.createProgram();
    gl.attachShader(this.prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(this.prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(this.prog);
    gl.useProgram(this.prog);
    this.loc = {};
    for (const name of ["aPos", "aNorm", "aColor", "aMat"])
      this.loc[name] = gl.getAttribLocation(this.prog, name);
    for (const name of ["uMVP", "uModel", "uLightDir", "uLampPos", "uCamPos", "uFogColor", "uAlpha", "uTime"])
      this.loc[name] = gl.getUniformLocation(this.prog, name);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
  upload(mesh) {
    const gl = this.gl;
    const buf = (data) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      return b;
    };
    return { pos: buf(mesh.pos), norm: buf(mesh.norm), col: buf(mesh.col), mat: buf(mesh.mat), count: mesh.count };
  }
  frame(camPos, viewProj, lampPos, time) {
    const gl = this.gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0.03, 0.04, 0.09, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.viewProj = viewProj;
    gl.uniform3fv(this.loc.uLightDir, norm(sub(lampPos, [0, 1, 0])));
    gl.uniform3fv(this.loc.uLampPos, lampPos);
    gl.uniform3fv(this.loc.uCamPos, camPos);
    gl.uniform3fv(this.loc.uFogColor, [0.05, 0.06, 0.13]);
    gl.uniform1f(this.loc.uTime, time);
  }
  draw(uploaded, model = ident(), alpha = 1) {
    const gl = this.gl;
    if (alpha < 1) gl.depthMask(false); else gl.depthMask(true);
    gl.uniformMatrix4fv(this.loc.uMVP, false, this.viewProj);
    gl.uniformMatrix4fv(this.loc.uModel, false, model);
    gl.uniform1f(this.loc.uAlpha, alpha);
    const bind = (loc, buffer, size) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bind(this.loc.aPos, uploaded.pos, 3);
    bind(this.loc.aNorm, uploaded.norm, 3);
    bind(this.loc.aColor, uploaded.col, 3);
    bind(this.loc.aMat, uploaded.mat, 1);
    gl.drawArrays(gl.TRIANGLES, 0, uploaded.count);
    gl.depthMask(true);
  }
}
