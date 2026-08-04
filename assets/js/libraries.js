import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Swiper from 'swiper';
import { A11y, Autoplay, Keyboard, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import {
  CheckCircle2,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  CircuitBoard,
  Cog,
  Focus,
  Layers3,
  MessageSquareText,
  Pause,
  Play,
  ScanSearch,
  ShieldCheck,
  TrendingUp,
  UsersRound,
} from 'lucide';

gsap.registerPlugin(ScrollTrigger);

const siteIcons = {
  business: ChartNoAxesCombined,
  check: CheckCircle2,
  circuit: CircuitBoard,
  focus: Focus,
  growth: TrendingUp,
  innovation: Cog,
  layers: Layers3,
  message: MessageSquareText,
  market: ChartNoAxesCombined,
  next: ChevronRight,
  organisation: UsersRound,
  pause: Pause,
  people: UsersRound,
  play: Play,
  previous: ChevronLeft,
  scan: ScanSearch,
  shield: ShieldCheck,
};

export { gsap, ScrollTrigger };

export function createSiteSwiper(element, options = {}) {
  return new Swiper(element, {
    ...options,
    modules: [Navigation, Pagination, Autoplay, A11y, Keyboard],
  });
}

export async function mountLottieAnimation(container, animationData, options = {}) {
  if (!container || !animationData) {
    throw new TypeError('Lottie benötigt einen Container und vorhandene Animationsdaten.');
  }

  const { default: lottie } = await import('lottie-web/build/player/lottie_light');

  return lottie.loadAnimation({
    container,
    animationData,
    renderer: 'svg',
    loop: false,
    autoplay: false,
    ...options,
  });
}

export function createSiteIcon(iconName, attributes = {}) {
  const iconNode = siteIcons[iconName];

  if (!iconNode) {
    throw new TypeError(`Unbekanntes Site-Icon: ${iconName}`);
  }

  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const iconAttributes = {
    xmlns: namespace,
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    ...attributes,
  };

  Object.entries(iconAttributes).forEach(([name, value]) => svg.setAttribute(name, String(value)));
  svg.classList.add('lucide', `lucide-${iconName}`);

  iconNode.forEach(([tagName, nodeAttributes]) => {
    const child = document.createElementNS(namespace, tagName);
    Object.entries(nodeAttributes).forEach(([name, value]) => child.setAttribute(name, String(value)));
    svg.append(child);
  });

  return svg;
}
