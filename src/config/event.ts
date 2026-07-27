export interface DateOption {
  readonly id: string;
  readonly label: string;
  readonly dateText: string;
  readonly image: string;
}

/** 開催中（live）か終了後（archived）か */
export type EventPhase = "live" | "archived";

/**
 * フェーズごとに切り替わる文言。
 * 投稿テキストのプレースホルダは formatEventText() で置換する。
 * - {title} … イベント名
 * - {date1} … 選択された日程（単一選択時）／1 日目
 * - {date2} … 2 日目
 */
export interface EventCopy {
  readonly heroSubtitle: string;
  readonly dateFieldLabel: string;
  readonly postTextNoDate: string;
  readonly postTextSingleDate: string;
  readonly postTextBothDates: string;
}

export interface ArchiveNotice {
  readonly title: string;
  readonly body: string;
}

export const EVENT_CONFIG = {
  title: "VketReal 2026 Summer",
  /**
   * イベント終了後に true にする。UI の文言が過去形に切り替わり、
   * ページ上部に終了バナーが表示される。次回イベントでは false に戻す。
   */
  archived: true,
  dates: [
    {
      id: "day1",
      label: "7月25日 (SAT)",
      dateText: "7月25日",
      image: "/VketReal26S_25.webp",
    },
    {
      id: "day2",
      label: "7月26日 (SUN)",
      dateText: "7月26日",
      image: "/VketReal26S_26.webp",
    },
  ] as const satisfies readonly DateOption[],
  bothDatesImage: "/VketReal26S_25_26.webp",
  postHashtags: "VketReal参加",
  postUrl: "https://vketreal-imagecreator.pages.dev",
  /** archived が true のときだけ表示される終了バナー */
  archiveNotice: {
    title: "このイベントは終了しました",
    body: "VketReal 2026 Summer は 7月25日・26日 の開催をもって終了しました。参加の記念カードとして引き続きご利用いただけます。",
  } as const satisfies ArchiveNotice,
  copy: {
    live: {
      heroSubtitle:
        "必要な情報を入力してカードを作成しましょう。生成された画像はそのままSNSで共有できます。",
      dateFieldLabel: "参加日程",
      postTextNoDate: "{title}に行きます!",
      postTextSingleDate: "{title}に{date1}に参加します!",
      postTextBothDates: "{title}に{date1}と{date2}で参加します!",
    },
    archived: {
      heroSubtitle:
        "イベントは終了しました。参加の思い出をカードにして、引き続きSNSで共有できます。",
      dateFieldLabel: "参加した日程",
      postTextNoDate: "{title}に行きました!",
      postTextSingleDate: "{title}に{date1}に参加しました!",
      postTextBothDates: "{title}に{date1}と{date2}で参加しました!",
    },
  } as const satisfies Record<EventPhase, EventCopy>,
} as const;

/** 現在のフェーズに対応する文言セットを返す */
export function getEventCopy(): EventCopy {
  return EVENT_CONFIG.archived
    ? EVENT_CONFIG.copy.archived
    : EVENT_CONFIG.copy.live;
}

/** テンプレート中の {key} を values の値に置き換える。未定義のキーはそのまま残す */
export function formatEventText(
  template: string,
  values: Readonly<Record<string, string>>,
): string {
  return template.replace(
    /\{(\w+)\}/g,
    (match, key: string) => values[key] ?? match,
  );
}
