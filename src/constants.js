const VERSION = '1.5.1';

const CARD_TYPE = 'room-climate-card';

const LEGACY_CARD_TYPE = 'klima-card';

const EDITOR_TYPE = 'room-climate-card-editor';

const LEGACY_EDITOR_TYPE = 'klima-card-editor';

const DEFAULT_LEVELS = Object.freeze([
	{ from: 50, color: '#228b22' },
	{ from: 60, color: '#ffa500' },
	{ from: 65, color: '#ff4500' },
	{ from: 70, color: '#ff0000' },
	{ from: 75, color: '#8a2be2' },
]);

const DEFAULTS = Object.freeze({
	type: `custom:${CARD_TYPE}`,
	name: 'Klima',
	language: 'auto',
	temperature_entity: '',
	humidity_entity: '',
	outdoor_temperature_entity: '',
	outdoor_humidity_entity: '',
	show_ventilation: true,
	show_absolute_humidity: false,
	minimum_difference: 0,
	minimum_indoor_humidity: 60,
	humidity_base_color: '#006400',
	humidity_levels: DEFAULT_LEVELS,
	humidity_color_mode: 'steps',
	humidity_gradient_start: 60,
	humidity_gradient_middle: 70,
	humidity_gradient_end: 80,
	humidity_gradient_start_color: '#228b22',
	humidity_gradient_middle_color: '#ffa500',
	humidity_gradient_end_color: '#ff0000',
	text_color: '#ffffff',
	room_icon: 'mdi:thermometer',
	room_icon_color: '#ffa500',
	humidity_icon: 'mdi:water-percent',
	humidity_icon_color: '#00bfff',
	background_color: '#000000',
	background_opacity: 0,
	border_color: '#ffffff',
	border_opacity: 100,
	border_width: 0,
	border_radius: 12,
	show_shadow: true,
	ventilation_yes_color: '#ff0000',
	ventilation_no_color: '#008000',
	ventilation_unknown_color: '#808080',
	ventilation_yes_text: 'Lüften empfohlen',
	ventilation_no_text: 'Lüften nicht notwendig',
	ventilation_unknown_text: 'Status unbekannt',
});

// All card-owned strings are embedded; no external locale files or network requests.
const LANGUAGES = ['de', 'en', 'fr', 'es', 'it', 'nl', 'pl'];

const VENT_TEXT_KEYS = ['ventilation_yes_text', 'ventilation_no_text', 'ventilation_unknown_text'];

// Appearance colors are six-digit RGB; opacity is independently stored as 0–100 percent.
const APPEARANCE_NUMBERS = { background_opacity: [0, 100], border_opacity: [0, 100], border_width: [0, 8], border_radius: [0, 40] };

const APPEARANCE_KEYS = ['background_color', 'background_opacity', 'border_color', 'border_opacity', 'border_width', 'border_radius', 'show_shadow', 'text_color'];

const GRADIENT_POINTS = ['start', 'middle', 'end'];

const ICON_PRESETS = {
	room_icon: [['mdi:thermometer', 'Temperatur'], ['mdi:sofa', 'Wohnen'], ['mdi:bed', 'Schlafen'], ['mdi:shower', 'Bad'], ['mdi:stove', 'Küche'], ['mdi:desk', 'Büro'], ['mdi:door', 'Flur'], ['mdi:home-floor-negative-1', 'Keller'], ['mdi:tree', 'Außen'], ['mdi:garage', 'Garage'], ['mdi:baby-face-outline', 'Kinderzimmer']],
	humidity_icon: [['mdi:water-percent', 'Feuchte'], ['mdi:water', 'Tropfen'], ['mdi:water-outline', 'Kontur'], ['mdi:water-thermometer', 'Wasser / Temperatur']]
};
