import { SpotifyImage } from "./SpotifyImage";

export interface SpotifyRelatedArtist {
  id: string;
  name: string;
  images: SpotifyImage[];
}