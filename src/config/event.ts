/** 写真を貼る枠（テンプレート画像上のピクセル座標） */
export interface PhotoSlot {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

/** 文字を書く欄。x は中央、y はベースライン。maxWidth を超える場合は縮小する */
export interface TextSlot {
  readonly x: number;
  readonly y: number;
  readonly maxWidth: number;
  readonly fontSize: number;
  readonly minFontSize: number;
}

/** テンプレート画像と、その画像上の配置 */
export interface CardTemplate {
  readonly image: string;
  readonly photo: PhotoSlot;
  readonly name: TextSlot;
  readonly comment: TextSlot;
}

export interface DateOption {
  readonly id: string;
  readonly label: string;
  readonly dateText: string;
  readonly template: CardTemplate;
}

const NAME_FONT_SIZE = 56;
const COMMENT_FONT_SIZE = 44;

function textSlots(
  centerX: number,
  nameLineY: number,
  commentLineY: number,
  maxWidth: number,
): Pick<CardTemplate, "name" | "comment"> {
  return {
    name: {
      x: centerX,
      y: nameLineY - 20,
      maxWidth,
      fontSize: NAME_FONT_SIZE,
      minFontSize: 24,
    },
    comment: {
      x: centerX,
      y: commentLineY - 20,
      maxWidth,
      fontSize: COMMENT_FONT_SIZE,
      minFontSize: 20,
    },
  };
}

export const EVENT_CONFIG = {
  title: "VketReal 2026 Winter",
  /** テンプレート画像と出力画像の一辺（正方形） */
  canvasSize: 1200,
  textColor: "#05103a",
  fontFamily: '"Noto Sans JP", sans-serif',
  fontWeight: 700,
  dates: [
    {
      id: "day1",
      label: "12月19日 (土)",
      dateText: "12/19（土）",
      template: {
        image: "/VketReal26W_19.webp",
        photo: { x: 46, y: 356, width: 590, height: 593, radius: 18 },
        ...textSlots(910, 672, 901, 470),
      },
    },
    {
      id: "day2",
      label: "12月20日 (日)",
      dateText: "12/20（日）",
      template: {
        image: "/VketReal26W_20.webp",
        photo: { x: 45, y: 367, width: 599, height: 598, radius: 18 },
        ...textSlots(915, 689, 943, 465),
      },
    },
  ] as const satisfies readonly DateOption[],
  bothDatesTemplate: {
    image: "/VketReal26W_19_20.webp",
    photo: { x: 38, y: 383, width: 598, height: 599, radius: 18 },
    ...textSlots(915, 727, 928, 475),
  } satisfies CardTemplate,
  postHashtags: "VketReal",
  postUrl: "https://vketreal-imagecreator.pages.dev",
  postBaseText: "VketReal 2026 Winterに行きます!",
} as const;
