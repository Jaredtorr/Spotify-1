import { SpotifyTrack } from "./SpotifyTrack";
import { SpotifyDevice } from "./SpotifyDevice";

export interface SpotifyPlaybackState {
  is_playing: boolean;
  progress_ms: number;
  item: SpotifyTrack | null; 
  device: SpotifyDevice;
  shuffle_state: boolean;
  repeat_state: 'off' | 'track' | 'context';
  timestamp: number;
  context: {
    type: string;
    href: string;
    uri: string;
  } | null;
}