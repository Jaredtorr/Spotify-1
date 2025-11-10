import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SpotifyService } from '../../services/spotify/spotify.service';
import { PlayerService } from '../../services/player/player.service';
import { ArtistService } from '../../services/artist/artist.service';
import { SpotifyTrack } from '../../models/SpotifyTrack';

@Component({
  selector: 'app-main-content',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './main-content.component.html',
})
export class MainContentComponent implements OnInit {
  searchQuery = '';
  tracks: SpotifyTrack[] = [];
  isLoading = false;
  isAuthenticated = false;

  constructor(
    private spotifyService: SpotifyService,
    private playerService: PlayerService,
    private artistService: ArtistService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isAuthenticated = this.spotifyService.isAuthenticated();
    
    if (this.isAuthenticated) {
      this.searchTracks('taylor swift');
      this.checkDevices();
    }
  }

  async checkDevices(): Promise<void> {
    const hasDevice = await this.playerService.checkDevices();
    if (!hasDevice) {
      console.warn('💡 Tip: Abre la app de Spotify para controlar la reproducción');
    }
  }

  onSearch(): void {
    if (!this.searchQuery.trim() || !this.isAuthenticated) return;
    this.searchTracks(this.searchQuery);
  }

  searchTracks(query: string): void {
    this.isLoading = true;
    this.spotifyService.search(query, ['track']).subscribe({
      next: (response) => {
        this.tracks = response.tracks?.items || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error searching:', err);
        this.isLoading = false;
      }
    });
  }

  playTrack(track: SpotifyTrack): void {
    if (!this.isAuthenticated) return;
    this.playerService.playTrack(track);
    console.log('🎵 Seleccionada:', track.name);
  }

  /**
   * Navega a la página de información del artista
   */
  viewArtistInfo(track: SpotifyTrack): void {
    if (!track.artists || track.artists.length === 0) {
      console.warn('No hay información del artista');
      return;
    }

    const artistId = track.artists[0].id;
    console.log('📊 Navegando a artista:', track.artists[0].name);
    
    // Navegar a la ruta de información con el ID del artista
    this.router.navigate(['/information', artistId]);
  }

  formatDuration(ms: number): string {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }

  getArtistNames(track: SpotifyTrack): string {
    return track.artists.map(a => a.name).join(', ');
  }
}