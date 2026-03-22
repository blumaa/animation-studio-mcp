declare module "gif-encoder-2" {
  export default class GIFEncoder {
    constructor(width: number, height: number);
    out: { getData(): Buffer };
    setDelay(ms: number): void;
    setRepeat(count: number): void;
    setQuality(quality: number): void;
    start(): void;
    addFrame(data: unknown): void;
    finish(): void;
  }
}
