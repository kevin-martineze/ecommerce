// Tipos
import type { Action } from 'svelte/action';

/**
 * Los videos de un bloque se doblan con la velocidad del scroll: bajas rápido
 * y se arquean, se estiran y separan un poco sus colores; paras y se asientan.
 * Basado en Velocity Gallery (reacthive, 21st.dev), pasado de fotos a video.
 *
 * Los `<video>` siguen en la página tal cual (los pausa y reproduce quien los
 * pinta); un lienzo encima del bloque los vuelve a dibujar donde están, cuadro
 * a cuadro. Mide su posición en pantalla y no `scrollY`, así que funciona
 * igual dentro de ScrollSmoother. Sin WebGL2, o con movimiento reducido, no
 * hace nada y los videos se ven como siempre.
 */
interface VelocityBendOptions {
	/** Cuánto se arquean con la velocidad, de 0 a 1. */
	bend?: number;
	/** Cuánto se estiran a lo largo del scroll, de 0 a 1. */
	stretch?: number;
	/** Separa el rojo y el azul mientras se mueven. */
	colorSplit?: boolean;
}

type GL = WebGL2RenderingContext;

interface Tile {
	video: HTMLVideoElement;
	texture: WebGLTexture;
	/** Tamaño de lo último que se subió (póster o cuadro), para encuadrar. */
	width: number;
	height: number;
	ready: boolean;
	/** El tiempo del último cuadro subido: si no cambió, no se vuelve a subir. */
	time: number;
	poster: HTMLImageElement;
}

/** Cuadrícula del plano: más cortes, curva más suave. */
const SEGMENTS = 24;

/* El plano se arquea con la velocidad (el centro se queda atrás de los bordes),
   se estira a lo largo del scroll y pellizca un poco sus esquinas. */
const VERTEX = `#version 300 es
in vec2 aPos;
uniform vec4 uRect;
uniform vec2 uView;
uniform float uVel;
uniform float uBend;
uniform float uStretch;
out vec2 vUv;
void main() {
  vec2 p = aPos;
  float bow = sin(p.x * 3.14159265);
  float s = 1.0 + abs(uVel) * uStretch * 0.2;
  p.y = (p.y - 0.5) * s + 0.5;
  vec2 px = uRect.xy + p * uRect.zw;
  px.y += uVel * uBend * bow * min(uRect.z, uRect.w) * 0.16;
  px.x += (aPos.x - 0.5) * -abs(uVel) * uBend * abs(aPos.y - 0.5) * uRect.z * 0.08;
  vec2 ndc = px / uView * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  vUv = aPos;
}`;

/* El cuadro va 12 % más grande que su marco y se corre dentro de él al cruzar
   la pantalla; con velocidad, el rojo y el azul se separan. Esquinas redondas
   como las del marco. */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uImage;
uniform vec4 uRect;
uniform vec2 uImageSize;
uniform float uVel;
uniform float uSplit;
uniform float uDrift;
uniform float uRadius;
out vec4 outColor;
vec2 cover(vec2 uv, vec2 box, vec2 img) {
  float rb = box.x / box.y;
  float ri = img.x / img.y;
  vec2 s = rb > ri ? vec2(1.0, ri / rb) : vec2(rb / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}
void main() {
  vec2 uv = (vUv - 0.5) / 1.12 + 0.5;
  uv.y += uDrift * 0.05;
  uv = cover(uv, uRect.zw, uImageSize);
  float shift = uSplit * uVel * 0.008;
  float r = texture(uImage, uv + vec2(0.0, shift)).r;
  vec2 ga = texture(uImage, uv).ga;
  float b = texture(uImage, uv - vec2(0.0, shift)).b;
  vec2 q = abs(vUv - 0.5) * uRect.zw - uRect.zw * 0.5 + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float a = clamp(0.5 - d, 0.0, 1.0);
  outColor = vec4(vec3(r, ga.x, b) * a, a);
}`;

function compile(gl: GL): WebGLProgram | null {
	const program = gl.createProgram();
	const vertex = gl.createShader(gl.VERTEX_SHADER);
	const fragment = gl.createShader(gl.FRAGMENT_SHADER);
	if (!program || !vertex || !fragment) return null;

	gl.shaderSource(vertex, VERTEX);
	gl.compileShader(vertex);
	gl.shaderSource(fragment, FRAGMENT);
	gl.compileShader(fragment);
	gl.attachShader(program, vertex);
	gl.attachShader(program, fragment);
	gl.linkProgram(program);
	gl.deleteShader(vertex);
	gl.deleteShader(fragment);

	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
		gl.deleteProgram(program);
		return null;
	}
	return program;
}

/** Un plano de 0 a 1 en ambos ejes, cortado en triángulos para poder doblarlo. */
function planeVertices(segments: number): Float32Array {
	const out: number[] = [];
	for (let y = 0; y < segments; y++) {
		for (let x = 0; x < segments; x++) {
			const x0 = x / segments;
			const y0 = y / segments;
			const x1 = (x + 1) / segments;
			const y1 = (y + 1) / segments;
			out.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
		}
	}
	return new Float32Array(out);
}

function upload(gl: GL, tile: Tile, source: HTMLImageElement | HTMLVideoElement) {
	gl.bindTexture(gl.TEXTURE_2D, tile.texture);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
}

export const velocityBend: Action<HTMLElement, VelocityBendOptions | undefined> = (
	node,
	options
) => {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const canvas = document.createElement('canvas');
	const context = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true });
	if (!context) return;
	// Con tipo propio, para que las funciones de abajo no lo vean como posible null.
	const gl: GL = context;

	const program = compile(gl);
	if (!program) return;

	const bend = options?.bend ?? 0.5;
	const stretch = options?.stretch ?? 0.3;
	const split = options?.colorSplit === false ? 0 : 1;

	// Encima del bloque y con margen arriba y abajo para el arco.
	canvas.setAttribute('aria-hidden', 'true');
	Object.assign(canvas.style, {
		position: 'absolute',
		left: '0',
		right: '0',
		top: '-15%',
		// Un lienzo no se estira con left/right: necesita su tamaño explícito.
		width: '100%',
		height: '130%',
		pointerEvents: 'none',
		zIndex: '1'
	});
	const position = getComputedStyle(node).position;
	if (position === 'static') node.style.position = 'relative';
	node.append(canvas);

	const plane = planeVertices(SEGMENTS);
	const vao = gl.createVertexArray();
	const buffer = gl.createBuffer();
	gl.bindVertexArray(vao);
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.bufferData(gl.ARRAY_BUFFER, plane, gl.STATIC_DRAW);
	const aPos = gl.getAttribLocation(program, 'aPos');
	gl.enableVertexAttribArray(aPos);
	gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const u = {
		rect: uniform('uRect'),
		view: uniform('uView'),
		vel: uniform('uVel'),
		bend: uniform('uBend'),
		stretch: uniform('uStretch'),
		split: uniform('uSplit'),
		image: uniform('uImage'),
		imageSize: uniform('uImageSize'),
		drift: uniform('uDrift'),
		radius: uniform('uRadius')
	};

	// Cada video arranca con su póster como textura; cuando ya hay cuadros,
	// se sube el cuadro. Solo se esconde el `<video>` cuando el lienzo ya
	// tiene algo que pintar en su lugar.
	const tiles: Tile[] = [];
	for (const video of node.querySelectorAll('video')) {
		const texture = gl.createTexture();
		if (!texture) continue;
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texImage2D(
			gl.TEXTURE_2D,
			0,
			gl.RGBA,
			1,
			1,
			0,
			gl.RGBA,
			gl.UNSIGNED_BYTE,
			new Uint8Array([0, 0, 0, 0])
		);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

		const tile: Tile = {
			video,
			texture,
			width: video.width || 1,
			height: video.height || 1,
			ready: false,
			time: -1,
			poster: new Image()
		};
		tile.poster.decoding = 'async';
		tile.poster.onload = () => {
			if (gl.isContextLost() || tile.ready) return;
			upload(gl, tile, tile.poster);
			tile.width = tile.poster.naturalWidth;
			tile.height = tile.poster.naturalHeight;
			tile.ready = true;
			video.style.opacity = '0';
			wake();
		};
		if (video.poster) tile.poster.src = video.poster;
		tiles.push(tile);
	}

	// Velocidad en pantallas por segundo, medida por cuánto se movió el bloque
	// en pantalla, suavizada para que los pasos de la rueda sean un solo gesto.
	let lastTop = node.getBoundingClientRect().top;
	let velocity = 0;
	let raf = 0;
	let last = 0;
	let onScreen = false;
	let dirty = true;

	function fit() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
		const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
		if (canvas.width === width && canvas.height === height) return;
		canvas.width = width;
		canvas.height = height;
		dirty = true;
	}

	function frame(now: number): boolean {
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
		last = now;

		const top = node.getBoundingClientRect().top;
		const raw = (lastTop - top) / dt / Math.max(1, window.innerHeight);
		const moved = top !== lastTop;
		lastTop = top;
		velocity += (Math.max(-3, Math.min(3, raw)) - velocity) * (1 - Math.exp(-dt * 7));
		if (Math.abs(velocity) < 0.002) velocity = 0;
		const v = Math.tanh(velocity * 0.9);

		// Un cuadro nuevo en algún video también obliga a redibujar.
		let playing = false;
		for (const tile of tiles) {
			const { video } = tile;
			if (video.readyState < 2 || video.videoWidth === 0) continue;
			if (!video.paused) playing = true;
			if (video.currentTime === tile.time) continue;
			upload(gl, tile, video);
			tile.time = video.currentTime;
			tile.width = video.videoWidth;
			tile.height = video.videoHeight;
			if (!tile.ready) {
				tile.ready = true;
				video.style.opacity = '0';
			}
			dirty = true;
		}

		if (!(dirty || moved || velocity !== 0)) return playing;
		dirty = false;

		fit();
		const box = canvas.getBoundingClientRect();
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.useProgram(program);
		gl.bindVertexArray(vao);
		gl.uniform2f(u.view, box.width, box.height);
		gl.uniform1f(u.vel, v);
		gl.uniform1f(u.bend, bend);
		gl.uniform1f(u.stretch, stretch);
		gl.uniform1f(u.split, split);
		gl.uniform1i(u.image, 0);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.activeTexture(gl.TEXTURE0);

		for (const tile of tiles) {
			if (!tile.ready) continue;
			const rect = tile.video.getBoundingClientRect();
			if (rect.width === 0 || rect.right < box.left || rect.left > box.right) continue;
			const radius = parseFloat(getComputedStyle(tile.video).borderTopLeftRadius) || 0;
			gl.uniform4f(u.rect, rect.left - box.left, rect.top - box.top, rect.width, rect.height);
			gl.uniform2f(u.imageSize, tile.width, tile.height);
			// -1 al entrar por abajo, 1 al salir por arriba.
			gl.uniform1f(u.drift, ((rect.top + rect.height / 2) / window.innerHeight) * 2 - 1);
			gl.uniform1f(u.radius, radius);
			gl.bindTexture(gl.TEXTURE_2D, tile.texture);
			gl.drawArrays(gl.TRIANGLES, 0, plane.length / 2);
		}

		return playing || moved || velocity !== 0;
	}

	function tick(now: number) {
		raf = frame(now) && onScreen && !document.hidden ? requestAnimationFrame(tick) : 0;
		if (!raf) last = 0;
	}

	function wake() {
		if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
	}

	function redraw() {
		dirty = true;
		wake();
	}

	const io = new IntersectionObserver(([entry]) => {
		onScreen = entry.isIntersecting;
		wake();
	});
	io.observe(canvas);

	const ro = new ResizeObserver(redraw);
	ro.observe(node);

	// Los videos avisan cuando arrancan; el scroll despierta el ciclo dormido.
	for (const tile of tiles) tile.video.addEventListener('play', wake);
	window.addEventListener('scroll', wake, { passive: true });
	document.addEventListener('visibilitychange', wake);
	node.addEventListener('scroll', wake, { passive: true, capture: true });

	// Si el navegador se lleva el contexto, se vuelve a los videos tal cual.
	function onLost(event: Event) {
		event.preventDefault();
		destroy();
	}
	canvas.addEventListener('webglcontextlost', onLost);

	function destroy() {
		cancelAnimationFrame(raf);
		raf = 0;
		io.disconnect();
		ro.disconnect();
		window.removeEventListener('scroll', wake);
		document.removeEventListener('visibilitychange', wake);
		node.removeEventListener('scroll', wake, { capture: true });
		canvas.removeEventListener('webglcontextlost', onLost);
		for (const tile of tiles) {
			tile.poster.onload = null;
			tile.video.removeEventListener('play', wake);
			tile.video.style.opacity = '';
			if (!gl.isContextLost()) gl.deleteTexture(tile.texture);
		}
		if (!gl.isContextLost()) {
			gl.deleteBuffer(buffer);
			gl.deleteVertexArray(vao);
			gl.deleteProgram(program);
		}
		canvas.remove();
	}

	return { destroy };
};
