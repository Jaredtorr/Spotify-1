import { SpotifyImage } from "./SpotifyImage";

export interface SpotifyArtistFull {
  id: string;
  name: string;
  images: SpotifyImage[];
  followers: {
    total: number;
  };
  genres: string[];
  popularity?: number; 
  external_urls: {
    spotify: string;
  };
}