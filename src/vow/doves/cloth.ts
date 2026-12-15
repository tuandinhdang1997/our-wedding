// Tà voan cô dâu: lưới vải mô phỏng 3 chiều (Verlet), vẽ bằng WebGL với hoạ tiết ren.
// Toạ độ mô phỏng: x theo hướng bay, y hướng xuống, z hướng về người xem. Đơn vị: px ở tỉ lệ 1.

export const NX = 44; // số điểm dọc chiều dài tà
const NY = 11;
const N = NX * NY;
const LENGTH = 640;
const SUB = 2; // chia nhỏ lưới khi vẽ cho viền mượt
const RX = (NX - 1) * SUB + 1;
const RY = (NY - 1) * SUB + 1;

const at = (i: number, j: number) => j * NX + i;
/** Bề rộng tà: hẹp ở đầu chim cắp, xoè dần về đuôi. */
const widthAt = (u: number) => 78 + 92 * Math.sin((Math.min(1, u * 1.12) * Math.PI) / 2);

export class Cloth {
  p = new Float32Array(N * 3);
  private q = new Float32Array(N * 3); // vị trí bước trước
  private links: Int16Array;
  private rest: Float32Array;

  constructor() {
    const L: number[] = [];
    const R: number[] = [];
    const shape = (i: number, j: number) => [(i / (NX - 1)) * LENGTH, (j / (NY - 1)) * widthAt(i / (NX - 1))];
    const link = (i: number, j: number, k: number, l: number) => {
      if (k >= NX || l >= NY || l < 0) return;
      const a = shape(i, j);
      const b = shape(k, l);
      L.push(at(i, j), at(k, l));
      R.push(Math.hypot(a[0] - b[0], a[1] - b[1]));
    };
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        link(i, j, i + 1, j);
        link(i, j, i, j + 1);
        link(i, j, i + 1, j + 1);
        link(i, j, i + 1, j - 1);
      }
    this.links = Int16Array.from(L);
    this.rest = Float32Array.from(R);
  }

  /** Trải tà ra phía sau điểm (x, y). */
  reset(x: number, y: number, speed: number, dt: number) {
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const u = i / (NX - 1);
        const o = at(i, j) * 3;
        this.p[o] = x - u * LENGTH * 0.94 - j * 5;
        this.p[o + 1] = y + (j / (NY - 1)) * widthAt(u) * 0.8 + u * 30;
        this.p[o + 2] = Math.sin(u * 14 + j) * 8;
        this.q[o] = this.p[o] - speed * dt;
        this.q[o + 1] = this.p[o + 1];
        this.q[o + 2] = this.p[o + 2];
      }
  }

  /** pins: [cột, x, y] — các điểm mép trên đang được chim cắp. */
  step(dt: number, t: number, pins: [number, number, number][]) {
    const { p, q } = this;
    const drag = Math.exp(-2.3 * dt);
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const o = at(i, j) * 3;
        const u = i / (NX - 1);
        const v = j / (NY - 1);
        // Gió: các đợt sóng chạy dọc tà, mạnh dần về phía đuôi
        const g = 0.35 + 0.65 * u;
        const ax = -60 * Math.sin(t * 1.7 + v * 3);
        const ay = 265 + g * (260 * Math.sin(u * 8.5 - t * 5.2 + v * 1.3) + 120 * Math.sin(u * 17 - t * 8.3));
        const az = g * (520 * Math.sin(u * 13 - t * 6.4 + v * 2.6) + 300 * Math.sin(u * 5 + v * 5 - t * 3.6));
        const a = [ax, ay, az];
        for (let k = 0; k < 3; k++) {
          const cur = p[o + k];
          p[o + k] = cur + (cur - q[o + k]) * drag + a[k] * dt * dt;
          q[o + k] = cur;
        }
      }
    const { links, rest } = this;
    for (let it = 0; it < 7; it++) {
      for (let k = 0; k < rest.length; k++) {
        const a = links[k * 2] * 3;
        const b = links[k * 2 + 1] * 3;
        const dx = p[b] - p[a];
        const dy = p[b + 1] - p[a + 1];
        const dz = p[b + 2] - p[a + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const f = ((d - rest[k]) / d) * (d > rest[k] ? 0.5 : 0.12); // vải chịu kéo, gần như không chịu nén
        p[a] += dx * f;
        p[a + 1] += dy * f;
        p[a + 2] += dz * f;
        p[b] -= dx * f;
        p[b + 1] -= dy * f;
        p[b + 2] -= dz * f;
      }
      for (const [i, x, y] of pins) {
        const o = at(i, 0) * 3;
        p[o] = x;
        p[o + 1] = y;
        p[o + 2] = 0;
      }
    }
  }
}

// ---------- Hoạ tiết ren ----------
/** Kênh đỏ: độ dày ren · kênh alpha: hình cắt của viền. Trục ngang là chiều dài tà, trục dọc từ mép trên xuống gấu. */
function laceTexture() {
  const W = 2048;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const R = 32; // bán kính múi ren ở gấu
  // Hình cắt: gấu dưới và đầu đuôi có múi tròn
  g.fillStyle = '#000';
  g.beginPath();
  g.rect(0, 4, W - R * 1.2, H - R * 1.2);
  for (let x = R; x < W - R; x += R * 1.6) g.moveTo(x + R, H - R * 1.2), g.arc(x, H - R * 1.2, R, 0, 7);
  for (let y = R; y < H - R; y += R * 1.6) g.moveTo(W - R * 1.2 + R, y), g.arc(W - R * 1.2, y, R, 0, 7);
  g.fill();
  g.globalCompositeOperation = 'source-atop';
  g.strokeStyle = g.fillStyle = '#f00';
  g.lineCap = 'round';

  const flower = (x: number, y: number, r: number, rot: number) => {
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, r * 0.27, a, 0, 7);
      g.fill();
    }
  };
  const sprig = (x: number, y: number, r: number, rot: number) => {
    flower(x, y, r, rot);
    for (const s of [1, -1]) {
      g.lineWidth = r * 0.12;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + s * r * 1.5, y - r * 0.9, x + s * r * 2.5, y + r * 0.2);
      g.stroke();
      for (const t of [0.5, 0.75, 1]) {
        g.beginPath();
        g.ellipse(x + s * r * 2.5 * t, y - r * 0.9 * Math.sin(Math.PI * t * 0.95) + r * 0.12, r * 0.4, r * 0.16, s * (0.6 - t), 0, 7);
        g.fill();
      }
    }
  };
  // Dải ren đậm ở gấu và đuôi
  for (let x = R; x < W; x += R * 1.6) {
    g.globalAlpha = 0.95;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(x, H - R * 1.2, R - 4, 0, Math.PI);
    g.stroke();
    flower(x, H - R * 1.25, R * 0.62, x);
  }
  for (let y = R; y < H; y += R * 1.6) {
    g.beginPath();
    g.arc(W - R * 1.2, y, R - 4, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    flower(W - R * 1.25, y, R * 0.62, y);
  }
  for (let x = 70; x < W; x += 148) sprig(x, H - 108 - (x % 3) * 8, 27, x);
  g.globalAlpha = 0.8;
  for (let x = 140; x < W; x += 222) sprig(x, H - 208, 18, x * 2);
  g.globalAlpha = 0.65;
  for (let x = 60, k = 0; x < W; x += 118, k++) flower(x, 70 + ((k * 97) % 190), 11, k);
  // Mép trên có đường viền mảnh
  g.globalAlpha = 0.9;
  g.fillRect(0, 4, W, 9);
  return c;
}

const VS = `attribute vec3 p; attribute vec3 n; attribute vec2 uv; uniform vec2 res; uniform vec2 off; varying vec3 vn; varying vec2 vu;
void main(){ vec2 q=(p.xy+off)/res*2.-1.; gl_Position=vec4(q.x,-q.y,0.,1.); vn=n; vu=uv; }`;
const FS = `precision mediump float; varying vec3 vn; varying vec2 vu; uniform sampler2D tex; uniform float shadow; uniform float fade;
void main(){
  vec4 t=texture2D(tex,vu); vec3 n=normalize(vn); if(n.z<0.) n=-n;
  float edge=1.-n.z;                                   // vải nghiêng thì trông dày và đục hơn, như voan thật
  float a=mix(.5+.42*smoothstep(.05,.8,edge),.96,t.r)*t.a*fade;
  if(shadow>0.){ gl_FragColor=vec4(.10,.09,.09,1.)*a*shadow; return; }
  float l=dot(n,normalize(vec3(-.45,-.6,.66)));
  float s=mix(.70,1.04,smoothstep(-.1,.95,l))-.10*edge*edge;
  s=mix(s,min(1.,s+.10),t.r);
  gl_FragColor=vec4(vec3(1.,.995,.98)*min(1.,s)*a,a);
}`;

export class ClothView {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private buf: WebGLBuffer;
  private data = new Float32Array(RX * RY * 8);
  private count: number;
  private loc: Record<string, WebGLUniformLocation | null> = {};

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error('no-webgl');
    this.gl = gl;
    const prog = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.prog = prog;
    for (const u of ['res', 'off', 'shadow', 'fade']) this.loc[u] = gl.getUniformLocation(prog, u);

    const idx: number[] = [];
    for (let j = 0; j < RY - 1; j++)
      for (let i = 0; i < RX - 1; i++) {
        const a = j * RX + i;
        idx.push(a, a + 1, a + RX, a + 1, a + RX + 1, a + RX);
        // (toạ độ hoạ tiết không đổi nên ghi một lần)
      }
    for (let j = 0; j < RY; j++)
      for (let i = 0; i < RX; i++) {
        const o = (j * RX + i) * 8;
        this.data[o + 6] = i / (RX - 1);
        this.data[o + 7] = j / (RY - 1);
      }
    this.count = idx.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    this.buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (const [name, size, off] of [
      ['p', 3, 0],
      ['n', 3, 12],
      ['uv', 2, 24],
    ] as const) {
      const l = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, off);
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, laceTexture());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** flip: bề ngang màn hình nếu bay từ phải sang trái (lật gương), ngược lại là 0. */
  draw(cloth: Cloth, scale: number, flip: number, w: number, h: number) {
    const { gl, data } = this;
    const P = cloth.p;
    const D = 8;
    const put = (i: number, j: number, x: number, y: number, z: number) => {
      const o = (j * RX + i) * D;
      data[o] = x;
      data[o + 1] = y;
      data[o + 2] = z;
    };
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const o = at(i, j) * 3; put(i * SUB, j * SUB, P[o], P[o + 1], P[o + 2]); }
    // Chèn điểm giữa theo đường cong 4 điểm (trước theo chiều dài, rồi theo bề rộng)
    const mid = (i: number, j: number, di: number, dj: number, max: number, k: number) => {
      const clamp = (n: number) => Math.max(0, Math.min(max, n));
      const g = (n: number, c: number) => data[((dj ? clamp(k + n) : j) * RX + (di ? clamp(k + n) : i)) * D + c];
      const v = [0, 1, 2].map((c) => (9 * (g(-1, c) + g(1, c)) - g(-3, c) - g(3, c)) / 16);
      put(i, j, v[0], v[1], v[2]);
    };
    for (let j = 0; j < RY; j += SUB) for (let i = 1; i < RX; i += SUB) mid(i, j, 1, 0, RX - 1, i);
    for (let j = 1; j < RY; j += SUB) for (let i = 0; i < RX; i++) mid(i, j, 0, 1, RY - 1, j);
    const sx = flip ? -1 : 1;
    for (let j = 0; j < RY; j++)
      for (let i = 0; i < RX; i++) {
        const o = (j * RX + i) * D;
        const a = (j * RX + Math.min(RX - 1, i + 1)) * D;
        const b = (j * RX + Math.max(0, i - 1)) * D;
        const c = (Math.min(RY - 1, j + 1) * RX + i) * D;
        const d = (Math.max(0, j - 1) * RX + i) * D;
        const ux = data[a] - data[b], uy = data[a + 1] - data[b + 1], uz = data[a + 2] - data[b + 2];
        const vx = data[c] - data[d], vy = data[c + 1] - data[d + 1], vz = data[c + 2] - data[d + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1;
        data[o + 3] = (nx / l) * sx;
        data[o + 4] = ny / l;
        data[o + 5] = nz / l;
      }
    for (let o = 0; o < data.length; o += D) {
      data[o] = flip ? flip - data[o] * scale : data[o] * scale;
      data[o + 1] *= scale;
    }
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.uniform2f(this.loc.res, w, h);
    gl.uniform1f(this.loc.fade, 1);
    // Bóng đổ mềm: vài lớp mờ lệch nhau, để tà trắng vẫn nổi trên nền giấy trắng
    for (const [x, y] of [[3, 7], [6, 12], [9, 17], [5, 20], [11, 11]]) {
      gl.uniform1f(this.loc.shadow, 0.045);
      gl.uniform2f(this.loc.off, x * scale, y * scale);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    }
    gl.uniform1f(this.loc.shadow, 0);
    gl.uniform2f(this.loc.off, 0, 0);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
  }

  clear() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }
  dispose() {
    this.gl.deleteProgram(this.prog);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
