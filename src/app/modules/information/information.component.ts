import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ArtistService } from '../../services/artist/artist.service';
import { PlayerService } from '../../services/player/player.service';
import { SpotifyService } from '../../services/spotify/spotify.service';
import { FooterComponent } from "../../components/layout/footer/footer.component";

@Component({
  selector: 'app-information',
  standalone: true,
  imports: [CommonModule, FooterComponent],
  templateUrl: './information.component.html',
  styleUrls: ['./information.component.css']
})
export class InformationComponent implements OnInit {

  artist: any = null;
  topTracks: any[] = [];
  albums: any[] = [];
  relatedArtists: any[] = [];
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private artistService: ArtistService,
    private playerService: PlayerService,
    private spotifyService: SpotifyService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const artistId = params['artistId'];
      
      console.log('🔍 Artist ID recibido:', artistId);
      console.log('🔍 Tipo:', typeof artistId);
      console.log('🔍 Longitud:', artistId?.length);
      
      if (artistId) {
        this.loadArtistInfo(artistId);
      } else {
        console.error('❌ No se proporcionó ID de artista');
        this.router.navigate(['/']);
      }
    });
  }

  loadArtistInfo(artistId: string): void {
    this.isLoading = true;
    
    console.log('🚀 Iniciando carga de información para:', artistId);
    
    console.log('📊 Probando endpoint de artista...');
    this.spotifyService.getArtist(artistId).subscribe({
      next: (artist) => {
        console.log('✅ Artista obtenido:', artist.name);
        this.artist = artist;
      },
      error: (err) => console.error('❌ Error en getArtist:', err.status, err.url)
    });

    console.log('🎵 Probando endpoint de top tracks...');
    this.spotifyService.getArtistTopTracks(artistId).subscribe({
      next: (tracks) => {
        console.log('✅ Top tracks obtenidos:', tracks.tracks?.length);
        this.topTracks = tracks.tracks?.slice(0, 5) || [];
      },
      error: (err) => console.error('❌ Error en getArtistTopTracks:', err.status, err.url)
    });

    console.log('💿 Probando endpoint de álbumes...');
    this.spotifyService.getArtistAlbums(artistId).subscribe({
      next: (albums) => {
        console.log('✅ Álbumes obtenidos:', albums.items?.length);
        this.albums = albums.items?.slice(0, 10) || [];
      },
      error: (err) => console.error('❌ Error en getArtistAlbums:', err.status, err.url)
    });

    console.log('👥 Probando endpoint de artistas relacionados...');
    this.spotifyService.getRelatedArtists(artistId).subscribe({
      next: (related) => {
        console.log('✅ Artistas relacionados obtenidos:', related.artists?.length);
        this.relatedArtists = related.artists?.slice(0, 6) || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Error en getRelatedArtists:', err.status, err.url);
        console.error('❌ Error completo:', err);
        this.isLoading = false;
      }
    });
  }

  playTrack(track: any): void {
    this.playerService.playTrack(track);
    console.log('🎵 Reproduciendo:', track.name);
  }

  viewRelatedArtist(artist: any): void {
    console.log('🔄 Navegando a:', artist.name, '- ID:', artist.id);
    this.router.navigate(['/information', artist.id]);
  }

  viewAlbum(album: any): void {
    console.log('💿 Navegando a álbum:', album.name, '- ID:', album.id);
    this.router.navigate(['/album', album.id]);
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getArtistImage(): string {
    if (!this.artist || !this.artist.images || this.artist.images.length === 0) {
      return 'https://via.placeholder.com/300x300.png?text=No+Image';
    }
    return this.artist.images[0]?.url || 'https://via.placeholder.com/300x300.png?text=No+Image';
  }

  getAlbumImage(album: any): string {
    if (!album.images || album.images.length === 0) {
      return 'https://via.placeholder.com/180x180.png?text=No+Image';
    }
    return album.images[0]?.url;
  }

  getTrackImage(track: any): string {
    if (!track.album || !track.album.images || track.album.images.length === 0) {
      return 'https://via.placeholder.com/200x200.png?text=No+Image';
    }
    return track.album.images[0]?.url;
  }

  getRelatedArtistImage(artist: any): string {
    if (!artist.images || artist.images.length === 0) {
      return 'https://via.placeholder.com/120x120.png?text=No+Image';
    }
    return artist.images[0]?.url;
  }

  formatFollowers(count: number): string {
    if (!count) return '0';
    
    if (count >= 1000000) {
      return (count / 1000000).toFixed(1) + 'M';
    } else if (count >= 1000) {
      return (count / 1000).toFixed(1) + 'K';
    }
    return count.toString();
  }
}