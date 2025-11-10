import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AlbumService } from '../../services/album/album.service';
import { PlayerService } from '../../services/player/player.service';
import { FooterComponent } from "../../components/layout/footer/footer.component";

@Component({
  selector: 'app-album',
  standalone: true,
  imports: [CommonModule, FooterComponent],
  templateUrl: './album.component.html',
  styleUrls: ['./album.component.css']
})
export class AlbumComponent implements OnInit {

  album: any = null;
  tracks: any[] = [];
  artist: any = null;
  artistTopTracks: any[] = [];
  relatedArtists: any[] = [];
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private albumService: AlbumService,
    private playerService: PlayerService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const albumId = params['albumId'];
      
      console.log('💿 Album ID recibido:', albumId);
      
      if (albumId) {
        this.loadAlbumInfo(albumId);
      } else {
        console.error('❌ No se proporcionó ID de álbum');
        this.router.navigate(['/']);
      }
    });
  }

  loadAlbumInfo(albumId: string): void {
    this.isLoading = true;
    
    this.albumService.getAlbumInfo(albumId).subscribe({
      next: (data) => {
        this.album = data.album;
        this.tracks = data.tracks;
        this.artist = data.artist;
        this.artistTopTracks = data.artistTopTracks;
        this.relatedArtists = data.relatedArtists;
        this.isLoading = false;
        
        console.log('✅ Información del álbum cargada:');
        console.log('  💿 Álbum:', this.album.name);
        console.log('  🎵 Tracks:', this.tracks.length);
        console.log('  🎤 Artista:', this.artist?.name);
      },
      error: (err) => {
        console.error('❌ Error al cargar álbum:', err);
        this.isLoading = false;
        this.router.navigate(['/']);
      }
    });
  }

  playTrack(track: any): void {
    this.playerService.playTrack(track);
    console.log('🎵 Reproduciendo:', track.name);
  }

  playAlbum(): void {
    if (this.tracks.length > 0) {
      this.playTrack(this.tracks[0]);
      console.log('▶️ Reproduciendo álbum completo');
    }
  }

  shuffleAlbum(): void {
    if (this.tracks.length > 0) {
      const randomIndex = Math.floor(Math.random() * this.tracks.length);
      this.playTrack(this.tracks[randomIndex]);
      console.log('🔀 Reproduciendo en aleatorio');
    }
  }

  viewArtist(): void {
    if (this.artist?.id) {
      console.log('🎤 Navegando a artista:', this.artist.name);
      this.router.navigate(['/information', this.artist.id]);
    }
  }

  viewRelatedArtist(artist: any): void {
    console.log('🔄 Navegando a:', artist.name);
    this.router.navigate(['/information', artist.id]);
  }

  goBack(): void {
    this.router.navigate(['']);
  }

  getAlbumCover(): string {
    if (!this.album || !this.album.images || this.album.images.length === 0) {
      return 'https://via.placeholder.com/300x300.png?text=Album+Cover';
    }
    return this.album.images[0]?.url || 'https://via.placeholder.com/300x300.png?text=Album+Cover';
  }

  getTrackCover(track: any): string {
    return this.getAlbumCover();
  }

  getArtistName(): string {
    if (!this.album || !this.album.artists || this.album.artists.length === 0) {
      return 'Unknown Artist';
    }
    return this.album.artists.map((a: any) => a.name).join(', ');
  }

  formatDuration(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }

  getRelatedArtistImage(artist: any): string {
    if (!artist.images || artist.images.length === 0) {
      return 'https://via.placeholder.com/120x120.png?text=Artist';
    }
    return artist.images[0]?.url;
  }

  getTopTrackCover(track: any): string {
    if (!track.album || !track.album.images || track.album.images.length === 0) {
      return 'https://via.placeholder.com/100x100.png?text=Track';
    }
    return track.album.images[0]?.url;
  }

  getReleaseYear(): string {
    if (!this.album || !this.album.release_date) {
      return '';
    }
    return this.album.release_date.split('-')[0];
  }

  getTotalTracks(): number {
    return this.tracks.length;
  }

  getTotalDuration(): string {
    const totalMs = this.tracks.reduce((sum, track) => sum + (track.duration_ms || 0), 0);
    const totalMinutes = Math.floor(totalMs / 60000);
    return `${totalMinutes} min`;
  }
}