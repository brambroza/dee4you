/**
 * Designs of the public landing page (/stay). Staff pick one in the back
 * office; "classic" is the design the site had before the others were added
 * and stays the default. Pure helpers, no database here.
 */

/** Keys of the landing page designs, as stored in site_settings.landing_template. */
export const LANDING_TEMPLATE_KEYS = ['classic', 'route', 'ticket', 'sunrise', 'bento'] as const;

/** One landing page design. */
export type LandingTemplate = (typeof LANDING_TEMPLATE_KEYS)[number];

/** The design used when nothing is saved or the saved value is unknown. */
export const DEFAULT_LANDING_TEMPLATE: LandingTemplate = 'classic';

/** A design as shown to staff: name, short description and three colours for a small sample. */
export interface LandingTemplateOption {
  key: LandingTemplate;
  label: string;
  description: string;
  /** Page ground, main colour and accent, as CSS colours. */
  swatch: [string, string, string];
}

/** The designs in the order staff see them. */
export const LANDING_TEMPLATES: LandingTemplateOption[] = [
  { key: 'classic', label: 'แบบเดิม', description: 'หัวฟ้าอ่อน รูปโรงแรมซ้อนกันข้างหัวข้อ แบบที่ใช้อยู่เดิม', swatch: ['#cfe4f7', '#1d5fa8', '#ffffff'] },
  { key: 'route', label: 'Route', description: 'เส้นทางทริปขายลากผ่านจังหวัดยอดนิยม สีส้มบนพื้นขาวอมฟ้า', swatch: ['#f5f8fb', '#16202e', '#c2410c'] },
  { key: 'ticket', label: 'Ticket', description: 'ช่องค้นหาเป็นตั๋วเข้าพักบนพื้นเขียวเข้ม ปุ่มสีเหลืองอำพัน', swatch: ['#0f3d3a', '#ffffff', '#f2b33d'] },
  { key: 'sunrise', label: 'Sunrise', description: 'พระอาทิตย์ขึ้นหลังเส้นขอบฟ้า พื้นม่วงอ่อน สีส้มและครามเข้ม', swatch: ['#f4f1ff', '#1d1640', '#ff6a3d'] },
  { key: 'bento', label: 'Bento', description: 'ทุกส่วนเป็นกล่องมุมโค้งบนพื้นเทา ใช้สีน้ำเงินของแบรนด์', swatch: ['#eceff3', '#101826', '#1d5fa8'] },
];

/**
 * Whether a value names one of the designs.
 * @param value anything, for example text from the database or the address bar
 * @returns true when it is a design key
 */
export function isLandingTemplate(value: unknown): value is LandingTemplate {
  return typeof value === 'string' && (LANDING_TEMPLATE_KEYS as readonly string[]).includes(value);
}

/**
 * Turn a stored value into a design, falling back to the default.
 * @param value value read from the database; may be missing when the table could not be read
 * @returns a design key, never anything else
 */
export function parseLandingTemplate(value: unknown): LandingTemplate {
  return isLandingTemplate(value) ? value : DEFAULT_LANDING_TEMPLATE;
}

/**
 * The design to render for a request. Staff may look at another design with
 * "?preview=<key>" before choosing it; everybody else always gets the saved one.
 * @param saved value saved in the back office
 * @param preview value of the "preview" search parameter
 * @param isStaff whether the request comes from signed-in staff
 * @returns the design to render
 */
export function resolveLandingTemplate(saved: unknown, preview: unknown, isStaff: boolean): LandingTemplate {
  if (isStaff && isLandingTemplate(preview)) return preview;
  return parseLandingTemplate(saved);
}

/**
 * Address of the public landing page showing one design, for the "look first" links in the back office.
 * @param key design
 * @returns path with the preview parameter
 */
export function landingPreviewHref(key: LandingTemplate): string {
  return `/stay?preview=${key}`;
}
