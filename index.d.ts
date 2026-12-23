export interface SnowOptions {
  /** CSS selector of elements that may collect snow. null = detect automatically. */
  selector?: string | null;
  /** Probability that an element gets a drift, 0..1. Default 0.5 */
  chance?: number;
  /** Maximum number of drifts on the page. Default 40 */
  maxDrifts?: number;
  /** Maximum drift height, px. Default 32 */
  maxHeight?: number;
  /** Seconds until a drift is fully grown. Default 25 */
  growTime?: number;
  /** Flakes on a 1440x900 screen, scaled to the real screen size. Default 90 */
  flakes?: number;
  /** Wind strength, px/s. Default 14 */
  wind?: number;
  /** Flake color. null = pick by page background. */
  flakeColor?: string | null;
  /** Clicking an element shakes its snow off. Default true */
  shake?: boolean;
  /** Shaking the phone or the browser window knocks the snow off. Default true */
  jolt?: boolean;
  /** Snow can be brushed away with the cursor or a finger. Default true */
  swipe?: boolean;
  /** Brush radius, px. Default 13 */
  brush?: number;
  /** Drift along the bottom edge of the screen. Default true */
  floor?: boolean;
  /** Default 9990 */
  zIndex?: number;
  /** ['MM-DD', 'MM-DD'], inclusive, may span New Year. null = always. */
  season?: [string, string] | null;
}

export interface Snow {
  readonly options: Required<SnowOptions>;
  readonly running: boolean;
  start(): void;
  /** Stops the effect and removes everything it added to the page. */
  stop(): void;
  /** Restarts with a new random layout. */
  reroll(): void;
}

export declare const defaults: Required<SnowOptions>;
export declare function createSnow(options?: SnowOptions): Snow;
export default createSnow;
