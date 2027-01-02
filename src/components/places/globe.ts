import { clamp, smoothstep } from "../launch/geometry";

const RAD = Math.PI / 180;

export interface Spot {
  lat: number;
  lon: number;
}

/** The size of the page. */
export interface Size {
  width: number;
  height: number;
}

/** Where the globe sits on the page, before zooming. */
export interface Seat {
  x: number;
  y: number;
  radius: number;
}

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

// Each pixel works out which bit of the Earth it's looking at, so there's no mesh to see edges on.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 seat;
uniform float radius, height, drift, cover, ready, across;
uniform vec2 view;
uniform sampler2D earth, clouds;
out vec4 color;

vec4 look(sampler2D map, float lat, float lon, float wide, float squash) {
  float level = max(0.0, log2(wide / 6.2832 / radius / squash));
  return textureLod(map, vec2(lon / 6.28318531 + 0.5, 0.5 - lat / 3.14159265), level);
}

// Zoomed in past the size of the painting, edges go soft and blocky. This smooths out the
// blocks, then firms each edge back up between the two colors on either side of it.
vec3 firm(vec3 here, float lat, float lon) {
  float enlarged = radius * 6.2832 / across;
  float amount = smoothstep(0.9, 2.0, enlarged);
  if (amount <= 0.0) return here;
  vec2 size = vec2(across, across * 0.5);
  vec2 spot = vec2(lon / 6.28318531 + 0.5, 0.5 - lat / 3.14159265) * size - 0.5;
  vec2 f = fract(spot);
  spot += 0.5 - f;
  vec2 g = 1.0 - f;
  vec2 w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0;
  vec2 near = g * g * g / 6.0 + w1;
  vec2 a = (spot + w1 / near - 1.0) / size;
  vec2 b = (spot + w3 / (1.0 - near) + 1.0) / size;
  vec3 even = mix(
    mix(textureLod(earth, b, 0.0).rgb, textureLod(earth, vec2(a.x, b.y), 0.0).rgb, near.x),
    mix(textureLod(earth, vec2(b.x, a.y), 0.0).rgb, textureLod(earth, a, 0.0).rgb, near.x), near.y);
  vec2 middle = (spot + f) / size;
  vec2 x = vec2(1.6, 0.0) / size;
  vec2 y = vec2(0.0, 1.6) / size;
  vec3 n = textureLod(earth, middle - y, 0.0).rgb;
  vec3 s = textureLod(earth, middle + y, 0.0).rgb;
  vec3 e = textureLod(earth, middle + x, 0.0).rgb;
  vec3 w = textureLod(earth, middle - x, 0.0).rgb;
  vec3 low = min(min(n, s), min(e, w));
  vec3 high = max(max(n, s), max(e, w));
  float blend = clamp(0.7 / enlarged, 0.08, 0.5);
  vec3 side = smoothstep(0.5 - blend, 0.5 + blend, (even - low) / max(high - low, 0.004));
  return mix(here, mix(low, high, side), amount);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x - seat.x, gl_FragCoord.y - (height - seat.y)) / radius;
  float far = length(p);
  float side = clamp(0.5 + (p.x * 0.75 + p.y * 0.5) * 0.5, 0.0, 1.0);
  float glow = exp(-max(0.0, far - 1.0) * 30.0) * (0.16 + side * 0.84) * 0.85;
  vec3 air = vec3(mix(0.43, 1.0, side * side * 0.85), mix(0.63, 0.8, side), mix(1.0, 0.75, side * side));
  color = vec4(air * glow, glow);
  float edge = smoothstep(1.0 + 0.75 / radius, 1.0 - 0.75 / radius, far);
  if (edge <= 0.0) return;

  float z = sqrt(max(0.0, 1.0 - far * far));
  float lat = asin(clamp(z * sin(view.x) + p.y * cos(view.x), -1.0, 1.0));
  float lon = view.y + atan(p.x, z * cos(view.x) - p.y * sin(view.x));
  float squash = max(0.3, z);
  vec3 ground = firm(look(earth, lat, lon, across, squash).rgb, lat, lon);
  float shadow = look(clouds, lat + 0.016, lon + drift + 0.023, 2048.0, squash).a;
  vec4 cloud = look(clouds, lat, lon + drift, 2048.0, squash);
  ground *= 1.0 - 0.2 * shadow * cover;
  ground = mix(ground, cloud.rgb / max(cloud.a, 0.001), cloud.a * cover);

  float light = dot(vec3(p, z), vec3(0.72, 0.42, 0.55));
  vec3 night = vec3(0.051, 0.078, 0.18);
  vec3 lit = mix(night, ground, (0.16 + smoothstep(-0.3, 0.42, light) * 0.84) * ready);
  lit = mix(lit, vec3(1.0, 0.84, 0.77), pow(1.0 - z, 3.0) * clamp(light + 0.5, 0.0, 1.0) * 0.55);
  color = mix(color, vec4(lit, 1.0), edge);
}`;

const TEXTURES = { earth: "/images/globe/earth.webp", clouds: "/images/globe/clouds.webp" };
/** Twice as sharp, for larger screens that go in for a closer look. */
const CLOSE_UP = "/images/globe/earth-close.webp";

const download = async (src: string) =>
  createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: "premultiply" });
let downloads: Promise<ImageBitmap[]> | undefined;
/** Starts fetching the Earth. Safe to call early, and as often as you like. */
export const fetchEarth = () =>
  (downloads ??= Promise.all(Object.values(TEXTURES).map(download)));

const makeProgram = (gl: WebGL2RenderingContext) => {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

interface GlobeOptions {
  /** Gets filled with the picture of the Earth. */
  host: HTMLElement;
  /** Dragging, pinching and scrolling anywhere on this turns the globe. */
  surface: HTMLElement;
  seatFor: (width: number, height: number) => Seat;
  start: Spot;
  still: boolean;
  onFrame: (globe: Globe, beats: number) => void;
  /** How far in it goes on a page this size. */
  closest: (size: Size) => number;
  /** Called when someone keeps scrolling out from the widest view. */
  onLeave: () => void;
}

export type Globe = ReturnType<typeof createGlobe>;

export function createGlobe({ host, surface, seatFor, start, still, closest, onFrame, onLeave }: GlobeOptions) {
  const canvas = host.appendChild(document.createElement("canvas"));
  canvas.style.cssText = "display:block;width:100%;height:100%";
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
  const program = gl && makeProgram(gl);
  const view = { ...start, zoom: 1 };
  const spin = { lat: 0, lon: 0 };
  let size = { width: 0, height: 0 };
  let seat: Seat = { x: 0, y: 0, radius: 1 };
  let ready = 0;
  let isLoaded = false;
  let isStopped = false;
  let isPaused = false;
  let frame = 0;
  let lastTime = performance.now();
  let flight: { from: typeof view; to: typeof view; began: number; takes: number; land: (arrived: boolean) => void } | null = null;

  const locate = (name: string) => (gl && program ? gl.getUniformLocation(program, name) : null);
  const uniforms = Object.fromEntries(
    ["seat", "radius", "height", "drift", "cover", "ready", "view", "across", "earth", "clouds"].map((name) => [name, locate(name)]),
  );
  const load = (image: ImageBitmap, unit: number) => {
    if (!gl) return;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  let isSharp = false;
  const sharpen = () => {
    isSharp = true;
    if (!gl || size.width < 900 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192) return;
    download(CLOSE_UP).then((image) => {
      if (isStopped) return;
      load(image, 0);
      image.close();
      gl.uniform1f(uniforms.across, 8192);
      painted = "";
    }, () => undefined);
  };

  if (gl && program) {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(program, "corner"), 2, gl.FLOAT, false, 0, 0);
    fetchEarth().then((images) => {
      if (isStopped) return;
      images.forEach((image, index) => {
        load(image, index);
        gl.uniform1i(uniforms[Object.keys(TEXTURES)[index]], index);
      });
      gl.uniform1f(uniforms.across, 4096);
      isLoaded = true;
    }, () => undefined);
  }

  const resize = () => {
    size = { width: surface.clientWidth, height: surface.clientHeight };
    seat = seatFor(size.width, size.height);
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size.width * density;
    canvas.height = size.height * density;
    gl?.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();

  let painted = "";
  let skipped = 0;
  const paint = (now: number) => {
    // Nothing but the clouds moves while the globe is left alone, so it can take it easy.
    const scene = [view.lat, view.lon, view.zoom, ready, size.width, size.height].join();
    if (scene === painted && (still || ++skipped < 3)) return;
    painted = scene;
    skipped = 0;
    const density = canvas.width / size.width;
    if (!gl || !program) {
      paintPlain(density);
      return;
    }
    gl.uniform2f(uniforms.seat, seat.x * density, seat.y * density);
    gl.uniform1f(uniforms.radius, seat.radius * view.zoom * density);
    gl.uniform1f(uniforms.height, canvas.height);
    gl.uniform1f(uniforms.drift, still ? 0 : -now / 260000);
    // The clouds clear as you come in for a closer look.
    gl.uniform1f(uniforms.cover, 1 - smoothstep(1.15, 1.9, view.zoom));
    gl.uniform1f(uniforms.ready, ready);
    gl.uniform2f(uniforms.view, view.lat * RAD, view.lon * RAD);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** For browsers that can't draw the Earth: a plain ball, with every place still on it. */
  const paintPlain = (density: number) => {
    const pen = canvas.getContext("2d");
    if (!pen) return;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = "#245b91";
    pen.beginPath();
    pen.arc(seat.x * density, seat.y * density, seat.radius * view.zoom * density, 0, Math.PI * 2);
    pen.fill();
  };

  const globe = {
    view,
    get size() {
      return size;
    },
    get seat() {
      return seat;
    },
    /** Where a spot is on the page. `facing` is 1 in the middle of the globe and below 0 round the back. */
    project({ lat, lon }: Spot) {
      const a = lat * RAD;
      const b = view.lat * RAD;
      const turn = (lon - view.lon) * RAD;
      const radius = seat.radius * view.zoom;
      return {
        x: seat.x + radius * Math.cos(a) * Math.sin(turn),
        y: seat.y - radius * (Math.cos(b) * Math.sin(a) - Math.sin(b) * Math.cos(a) * Math.cos(turn)),
        facing: Math.sin(b) * Math.sin(a) + Math.cos(b) * Math.cos(a) * Math.cos(turn),
      };
    },
    /** Turns to face a spot. Resolves to false if someone grabs the globe on the way. */
    flyTo(spot: Spot, zoom = view.zoom, takes = 900) {
      flight?.land(false);
      spin.lat = spin.lon = 0;
      const turn = ((((spot.lon - view.lon) % 360) + 540) % 360) - 180;
      const to = { lat: clamp(spot.lat, -75, 75), lon: view.lon + turn, zoom };
      if (still || !takes) {
        Object.assign(view, to);
        flight = null;
        return Promise.resolve(true);
      }
      return new Promise<boolean>((land) => {
        flight = { from: { ...view }, to, began: performance.now(), takes, land };
      });
    },
    pause(value: boolean) {
      isPaused = value;
    },
    stop() {
      isStopped = true;
      cancelAnimationFrame(frame);
      listeners.abort();
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };

  // The scroll that opened the globe is still coasting when it appears, so it waits for a new
  // one. Scrolling out from the widest view backs away, and far enough goes back to the rocket.
  const opened = performance.now();
  let lastWheel = opened;
  let isCoasting = true;
  let wasWide = false;
  let hasLeft = false;
  const backing = { goal: 0, shown: 0 };

  const tick = (now: number) => {
    const beats = Math.min(4, (now - lastTime) / 16.7);
    lastTime = now;
    frame = requestAnimationFrame(tick);
    if (isPaused) return;
    if (flight) {
      const t = clamp((now - flight.began) / flight.takes);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
      const { from, to, land } = flight;
      view.lat = from.lat + (to.lat - from.lat) * eased;
      view.lon = from.lon + (to.lon - from.lon) * eased;
      view.zoom = from.zoom + (to.zoom - from.zoom) * eased;
      if (t === 1) {
        flight = null;
        land(true);
      }
    } else if (!fingers.size) {
      view.lat = clamp(view.lat + spin.lat * beats, -75, 75);
      view.lon += spin.lon * beats;
      const drag = still ? 0 : Math.pow(0.94, beats);
      spin.lat *= drag;
      spin.lon *= drag;
      if (backing.goal || backing.shown) {
        if (now - lastWheel > 380) backing.goal = Math.max(0, backing.goal - 0.035 * beats);
        backing.shown += (backing.goal - backing.shown) * (1 - Math.pow(0.8, beats));
        if (!backing.goal && backing.shown < 0.004) backing.shown = 0;
        view.zoom = 1 - 0.24 * backing.shown;
        if (backing.shown > 0.985 && !hasLeft) {
          hasLeft = true;
          onLeave();
        }
      }
    }
    if (isLoaded && !isSharp && view.zoom > 1.35) sharpen();
    if (isLoaded) ready = still ? 1 : Math.min(1, ready + 0.04 * beats);
    paint(now);
    onFrame(globe, beats);
  };

  // Turning it by hand
  const listeners = new AbortController();
  const { signal } = listeners;
  const fingers = new Map<number, { x: number; y: number }>();
  let traveled = 0;
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const zoomBy = (times: number) => {
    view.zoom = clamp(view.zoom * times, 1, closest(size));
  };
  surface.addEventListener("pointerdown", (event) => {
    if (event.button) return;
    if (!fingers.size) traveled = 0;
    flight?.land(false);
    flight = null;
    spin.lat = spin.lon = 0;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }, { signal });
  window.addEventListener("pointermove", (event) => {
    const last = fingers.get(event.pointerId);
    if (!last) return;
    const before = fingers.size === 2 ? spread() : 0;
    const dx = (event.clientX - last.x) / fingers.size;
    const dy = (event.clientY - last.y) / fingers.size;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (before) zoomBy(spread() / before);
    traveled += Math.hypot(dx, dy);
    const degrees = 1 / RAD / (seat.radius * view.zoom);
    spin.lat = dy * degrees;
    spin.lon = (-dx * degrees) / Math.max(0.35, Math.cos(view.lat * RAD));
    view.lat = clamp(view.lat + spin.lat, -75, 75);
    view.lon += spin.lon;
  }, { signal });
  const letGo = (event: PointerEvent) => fingers.delete(event.pointerId);
  window.addEventListener("pointerup", letGo, { signal });
  window.addEventListener("pointercancel", letGo, { signal });
  // A drag that happens to end on a photo isn't a click on it. Ones from the keyboard have no detail.
  surface.addEventListener("click", (event) => {
    if (event.detail && traveled > 6) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, { signal, capture: true });
  surface.addEventListener("wheel", (event) => {
    event.preventDefault();
    const pause = event.timeStamp - lastWheel;
    lastWheel = event.timeStamp;
    if (pause > 200 && event.timeStamp > opened + 900) {
      isCoasting = false;
      wasWide = view.zoom < 1.01;
    }
    if (isCoasting) return;
    flight?.land(false);
    flight = null;
    if (event.deltaY > 0 && wasWide && !event.ctrlKey) {
      backing.goal = Math.min(1, backing.goal + event.deltaY / 460);
      return;
    }
    wasWide = false;
    backing.goal = backing.shown = 0;
    zoomBy(Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0016)));
  }, { signal, passive: false });
  window.addEventListener("resize", resize, { signal });

  frame = requestAnimationFrame(tick);
  return globe;
}
