import { gsap } from './libraries.js';

const HOVER_QUERY = '(hover: hover) and (pointer: fine)';
const TWO_PI = Math.PI * 2;

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function createSmoothPath(points) {
  if (points.length < 2) return '';

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[Math.max(0, index - 1)];
    const current = points[index];
    const next = points[index + 1];
    const following = points[Math.min(points.length - 1, index + 2)];
    const controlOneX = current.x + (next.x - previous.x) / 6;
    const controlOneY = current.y + (next.y - previous.y) / 6;
    const controlTwoX = next.x - (following.x - current.x) / 6;
    const controlTwoY = next.y - (following.y - current.y) / 6;
    path += ` C ${controlOneX.toFixed(2)} ${controlOneY.toFixed(2)}, ${controlTwoX.toFixed(2)} ${controlTwoY.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
  }
  return path;
}

function createLineState(path, index, lineCount, width, height) {
  const durations = [5.1, 7.6, 4.7, 8.8, 6.4];
  const amplitudeFactors = [0.115, 0.085, 0.13, 0.1, 0.072];
  const frequencyFactors = [1.35, 1.7, 1.48, 1.92, 1.58];
  const verticalStep = lineCount > 1 ? height * 0.22 / (lineCount - 1) : 0;

  return {
    path,
    baseY: height * 0.57 + (index - (lineCount - 1) / 2) * verticalStep,
    amplitude: height * amplitudeFactors[index % amplitudeFactors.length],
    duration: durations[index % durations.length],
    frequency: frequencyFactors[index % frequencyFactors.length],
    phase: index * 1.17,
    direction: index % 2 === 0 ? 1 : -1,
    pointerStrength: 0.62 + index * 0.09,
    width,
  };
}

function drawLine(line, time, pointer) {
  const points = [];
  const segmentCount = 12;
  const phase = line.phase + time * TWO_PI / line.duration * line.direction;
  const breathing = 0.9 + Math.sin(time * 0.72 + line.phase) * 0.1;

  for (let index = 0; index <= segmentCount; index += 1) {
    const progress = index / segmentCount;
    const x = -40 + progress * (line.width + 80);
    const primary = Math.sin(progress * TWO_PI * line.frequency + phase);
    const secondary = Math.sin(progress * TWO_PI * (line.frequency * 0.54) - phase * 0.7 + line.phase) * 0.28;
    const distance = (x - pointer.x) / (line.width * 0.17);
    const localInfluence = Math.exp(-(distance * distance) / 2);
    const pointerOffset = pointer.pull * line.pointerStrength * localInfluence;
    const y = line.baseY + line.amplitude * breathing * (primary + secondary) + pointerOffset;
    points.push({ x, y });
  }

  line.path.setAttribute('d', createSmoothPath(points));
}

function initialiseWaveGroup(svg, reducedMotion, finePointer) {
  const paths = Array.from(svg.querySelectorAll('[data-wave-motion]'));
  const viewBox = svg.viewBox.baseVal;
  if (!paths.length || !viewBox?.width || !viewBox?.height) return null;

  const group = {
    svg,
    visible: true,
    lines: paths.map((path, index) => createLineState(path, index, paths.length, viewBox.width, viewBox.height)),
    pointer: {
      x: viewBox.width / 2,
      pull: 0,
      targetPull: 0,
    },
  };

  svg.dataset.waveState = reducedMotion ? 'static' : 'animated';
  if (reducedMotion) return group;

  if (finePointer) {
    const host = svg.parentElement;
    const updatePointer = (event) => {
      const bounds = svg.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
        group.pointer.targetPull = 0;
        return;
      }

      const localX = (event.clientX - bounds.left) / bounds.width * viewBox.width;
      const localY = (event.clientY - bounds.top) / bounds.height * viewBox.height;
      group.pointer.x = clamp(localX, 0, viewBox.width);
      group.pointer.targetPull = clamp((localY - viewBox.height * 0.57) * 0.42, -20, 20);
    };
    const releasePointer = () => {
      group.pointer.targetPull = 0;
    };

    host?.addEventListener('pointermove', updatePointer, { passive: true });
    host?.addEventListener('pointerleave', releasePointer, { passive: true });
  }

  return group;
}

export function initialiseWaves({ reducedMotion = false } = {}) {
  const svgs = Array.from(document.querySelectorAll('.ambient-wave'));
  if (!svgs.length) return null;

  const finePointer = !reducedMotion && window.matchMedia(HOVER_QUERY).matches;
  const groups = svgs
    .map((svg) => initialiseWaveGroup(svg, reducedMotion, finePointer))
    .filter(Boolean);

  if (reducedMotion || !groups.length || !gsap?.ticker) return groups;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const group = groups.find(({ svg }) => svg === entry.target);
        if (group) group.visible = entry.isIntersecting;
      });
    }, { rootMargin: '180px 0px' });
    groups.forEach(({ svg }) => observer.observe(svg));
  }

  const render = (time) => {
    if (document.hidden) return;
    groups.forEach((group) => {
      if (!group.visible) return;
      group.pointer.pull += (group.pointer.targetPull - group.pointer.pull) * 0.11;
      group.lines.forEach((line) => drawLine(line, time, group.pointer));
    });
  };

  gsap.ticker.add(render);
  render(gsap.ticker.time || 0);
  return groups;
}
