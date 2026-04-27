export interface MangaPage {
  imageUrl: string;
  translations?: {
    text: string;
    translated_text_vi: string;
    box_2d: [number, number, number, number];
  }[];
}

export interface Manga {
  id: string;
  title: string;
  uploadDate: string;
  coverUrl: string;
  pages: MangaPage[];
}
