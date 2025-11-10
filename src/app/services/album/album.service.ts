import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { SpotifyService } from '../spotify/spotify.service';
import { catchError } from 'rxjs/operators';

export interface AlbumFullInfo {
  album: any;
  tracks: any[];
  artist: any;
  artistTopTracks: any[];
  relatedArtists: any[];
}

@Injectable({
  providedIn: 'root'
})
export class AlbumService {

  constructor(private spotifyService: SpotifyService) {}

  getAlbumInfo(albumId: string): Observable<AlbumFullInfo> {
    return new Observable(observer => {
      this.spotifyService.getAlbum(albumId).subscribe({
        next: (album) => {
          const artistId = album.artists?.[0]?.id;
          
          if (!artistId) {
            observer.error('No se encontró el artista');
            return;
          }

          forkJoin({
            album: of(album),
            tracks: this.spotifyService.getAlbumTracks(albumId).pipe(
              catchError(() => of({ items: [] }))
            ),
            artist: this.spotifyService.getArtist(artistId).pipe(
              catchError(() => of(null))
            ),
            artistTopTracks: this.spotifyService.getArtistTopTracks(artistId).pipe(
              catchError(() => of({ tracks: [] }))
            ),
            relatedArtists: this.spotifyService.getRelatedArtists(artistId).pipe(
              catchError(() => of({ artists: [] }))
            )
          }).subscribe({
            next: (result) => {
              observer.next({
                album: result.album,
                tracks: result.tracks.items || [],
                artist: result.artist,
                artistTopTracks: result.artistTopTracks.tracks?.slice(0, 5) || [],
                relatedArtists: result.relatedArtists.artists?.slice(0, 6) || []
              });
              observer.complete();
            },
            error: (err) => observer.error(err)
          });
        },
        error: (err) => observer.error(err)
      });
    });
  }
}