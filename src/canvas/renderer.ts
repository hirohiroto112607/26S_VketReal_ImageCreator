import {
  type CardTemplate,
  EVENT_CONFIG,
  type TextSlot,
} from "../config/event";

const CANVAS_SIZE = EVENT_CONFIG.canvasSize;

export class CanvasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly baseImages = new Map<string, HTMLImageElement>();
  private template: CardTemplate | null = null;
  private baseImage: HTMLImageElement | null = null;
  private userImage: HTMLImageElement | null = null;
  private name = "";
  private comment = "";

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Failed to get 2D context");
    this.ctx = ctx;
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
  }

  async preload(): Promise<void> {
    const primaryUrl = EVENT_CONFIG.bothDatesTemplate.image;
    try {
      const img = await this.loadImg(primaryUrl);
      this.baseImages.set(primaryUrl, img);
    } catch (error) {
      console.error("Failed to preload primary image:", error);
    }

    for (const { template } of EVENT_CONFIG.dates) {
      this.loadImg(template.image)
        .then((img) => {
          this.baseImages.set(template.image, img);
          if (this.template?.image === template.image) {
            this.setTemplate(template);
          }
        })
        .catch((err) => {
          console.error(
            `Failed to load secondary image in background: ${template.image}`,
            err,
          );
        });
    }

    // 日本語Webフォントの読み込みを待ってから描き直す
    this.loadFontFor("おなまえひとこと").then(() => this.redraw());
  }

  setTemplate(template: CardTemplate): void {
    this.template = template;
    const img = this.baseImages.get(template.image);
    this.baseImage = img ?? null;
    this.redraw();
    if (img) return;

    this.loadImg(template.image)
      .then((loadedImg) => {
        this.baseImages.set(template.image, loadedImg);
        if (this.template?.image === template.image) {
          this.baseImage = loadedImg;
          this.redraw();
        }
      })
      .catch((err) => {
        console.error(`Failed to load image on demand: ${template.image}`, err);
      });
  }

  setName(name: string): void {
    this.name = name;
    this.redraw();
    this.loadFontFor(name).then(() => this.redraw());
  }

  setComment(comment: string): void {
    this.comment = comment;
    this.redraw();
    this.loadFontFor(comment).then(() => this.redraw());
  }

  async setUserImageFile(file: File): Promise<void> {
    const dataUrl = await readFileAsDataUrl(file);
    this.userImage = await this.loadImg(dataUrl);
    this.redraw();
  }

  clearUserImage(): void {
    this.userImage = null;
    this.redraw();
  }

  redraw(): void {
    const { ctx, template, baseImage } = this;
    if (!template || !baseImage) {
      this.drawLoading();
      return;
    }

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.drawImage(baseImage, 0, 0, CANVAS_SIZE, CANVAS_SIZE);

    if (this.userImage) this.drawUserImage(template);

    this.drawText(this.name, template.name);
    this.drawText(this.comment, template.comment);
  }

  exportWebP(filename: string): void {
    if (!this.baseImage) {
      alert("ベース画像を読み込んでからダウンロードしてください。");
      return;
    }
    const url = this.canvas.toDataURL("image/webp", 0.95);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  private font(size: number): string {
    return `${EVENT_CONFIG.fontWeight} ${size}px ${EVENT_CONFIG.fontFamily}`;
  }

  private loadFontFor(text: string): Promise<void> {
    if (!text || !document.fonts) return Promise.resolve();
    return document.fonts
      .load(this.font(EVENT_CONFIG.dates[0].template.name.fontSize), text)
      .then(() => undefined)
      .catch(() => undefined);
  }

  /** 欄の幅に収まるまで文字を縮小して中央揃えで描く */
  private drawText(text: string, slot: TextSlot): void {
    const value = text.trim();
    if (!value) return;
    const { ctx } = this;

    let size = slot.fontSize;
    ctx.font = this.font(size);
    while (
      size > slot.minFontSize &&
      ctx.measureText(value).width > slot.maxWidth
    ) {
      size -= 1;
      ctx.font = this.font(size);
    }

    ctx.fillStyle = EVENT_CONFIG.textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    // 最小サイズでも収まらない場合は横方向に圧縮する
    ctx.fillText(value, slot.x, slot.y, slot.maxWidth);
  }

  private drawLoading(): void {
    const { ctx } = this;
    ctx.fillStyle = "#e0e0e0";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.fillStyle = "black";
    ctx.font = "36px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(
      "ベース画像を読み込んでいます...",
      CANVAS_SIZE / 2,
      CANVAS_SIZE / 2,
    );
  }

  private drawUserImage(template: CardTemplate): void {
    if (!this.userImage) return;
    const { ctx, userImage } = this;
    const { x, y, width, height, radius } = template.photo;

    const boxRatio = width / height;
    const imgRatio = userImage.width / userImage.height;

    let sx = 0;
    let sy = 0;
    let sWidth = userImage.width;
    let sHeight = userImage.height;

    if (imgRatio > boxRatio) {
      sWidth = sHeight * boxRatio;
      sx = (userImage.width - sWidth) / 2;
    } else {
      sHeight = sWidth / boxRatio;
      sy = (userImage.height - sHeight) / 2;
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.clip();
    ctx.drawImage(userImage, sx, sy, sWidth, sHeight, x, y, width, height);
    ctx.restore();
  }

  private loadImg(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error(`画像の読み込みに失敗しました: ${src}`));
      img.src = src;
    });
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") resolve(result);
      else reject(new Error("ファイルの読み込みに失敗しました"));
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
