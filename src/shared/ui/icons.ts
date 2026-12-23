import {
  faBell, faChartColumn, faClockRotateLeft, faStore,
  faArrowDown, faArrowRight, faArrowUp, faBars, faBoxesStacked, faCartShopping, faCheck, faChevronDown, faChevronRight, faChevronUp,
  faCircleCheck, faCircleExclamation, faCircleInfo, faDroplet, faFan, faFont, faGears, faGrip, faHeadset, faHouse, faLayerGroup, faList,
  faMagnifyingGlass, faMicrochip, faMinus, faPaperPlane, faPlus, faRing, faRobot, faRotateLeft, faScrewdriverWrench, faSliders,
  faSpinner, faTableCells, faTriangleExclamation, faUser, faUserGear, faWarehouse, faXmark,
} from '@fortawesome/free-solid-svg-icons'

export const ICONS = {
  'bell': faBell, 'chart': faChartColumn, 'history': faClockRotateLeft, 'store': faStore,
  'arrow-down': faArrowDown, 'arrow-right': faArrowRight, 'arrow-up': faArrowUp, 'bars': faBars, 'boxes': faBoxesStacked,
  'cart': faCartShopping, 'check': faCheck, 'chevron-down': faChevronDown, 'chevron-right': faChevronRight, 'chevron-up': faChevronUp,
  'circle-check': faCircleCheck, 'circle-exclamation': faCircleExclamation, 'circle-info': faCircleInfo, 'droplet': faDroplet,
  'fan': faFan, 'font': faFont, 'gears': faGears, 'grip': faGrip, 'headset': faHeadset, 'house': faHouse, 'layers': faLayerGroup, 'list': faList,
  'magnifying-glass': faMagnifyingGlass, 'microchip': faMicrochip, 'minus': faMinus, 'send': faPaperPlane, 'plus': faPlus,
  'ring': faRing, 'robot': faRobot, 'undo': faRotateLeft, 'wrench': faScrewdriverWrench, 'sliders': faSliders, 'spinner': faSpinner,
  'grid': faTableCells, 'triangle-exclamation': faTriangleExclamation, 'user': faUser, 'user-gear': faUserGear, 'warehouse': faWarehouse, 'xmark': faXmark,
} as const

export type IconName = keyof typeof ICONS
