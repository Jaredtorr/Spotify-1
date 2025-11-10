import { Injectable } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { SpotifyService } from '../spotify/spotify.service';
import { ArtistFullInfo } from '../../models/ArtistFullInfo';

@Injectable({
  providedIn: 'root'
})
export class ArtistService {

  constructor(private spotifyService: SpotifyService) {}

  /**
   * Obtiene toda la información del artista en una sola llamada
   */
  getArtistCompleteInfo(artistId: string): Observable<ArtistFullInfo> {
    return forkJoin({
      artist: this.spotifyService.getArtist(artistId),
      topTracks: this.spotifyService.getArtistTopTracks(artistId),
      albums: this.spotifyService.getArtistAlbums(artistId),
      relatedArtists: this.spotifyService.getRelatedArtists(artistId)
    }).pipe(
      map(result => ({
        artist: result.artist as any, // ← Forzar el tipo
        topTracks: result.topTracks.tracks || [],
        albums: result.albums.items || [],
        relatedArtists: result.relatedArtists.artists || []
      }))
    );
  }

  /**
   * Extrae el ID del artista desde un objeto SpotifyTrack
   */
  getArtistIdFromTrack(track: any): string {
    return track.artists && track.artists.length > 0 
      ? track.artists[0].id 
      : '';
  }
}