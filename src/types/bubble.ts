export interface BubbleData {
  readonly mediaFile: string;
  readonly thumbnailFile?: string;
  readonly title?: string;
  readonly subtitle?: string;
  readonly year?: string;
}

export interface Section {
  readonly title: string;
  readonly coverMediaFile?: string;
  readonly coverThumbnailFile?: string;
  readonly bubbles: readonly BubbleData[];
}
