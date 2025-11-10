import { Injectable } from '@angular/core';
import { BehaviorSubject, interval, firstValueFrom } from 'rxjs';
import { SpotifyTrack } from '../../models/SpotifyTrack';
import { SpotifyService } from '../spotify/spotify.service';

@Injectable({
  providedIn: 'root'
})
export class PlayerService {
  private currentTrack$ = new BehaviorSubject<SpotifyTrack | null>(null);
  private isPlaying$ = new BehaviorSubject<boolean>(false);
  private progress$ = new BehaviorSubject<number>(0);
  private currentTime$ = new BehaviorSubject<number>(0);
  private hasActiveDevice$ = new BehaviorSubject<boolean>(false);
  private deviceCheckInProgress = false;

  currentTrack = this.currentTrack$.asObservable();
  isPlaying = this.isPlaying$.asObservable();
  progress = this.progress$.asObservable();
  currentTime = this.currentTime$.asObservable();
  hasActiveDevice = this.hasActiveDevice$.asObservable();

  private progressInterval: any;

  constructor(private spotifyService: SpotifyService) {
    this.isPlaying.subscribe(playing => {
      if (playing) {
        this.startProgressTracking();
      } else {
        this.stopProgressTracking();
      }
    });

    // Verificar dispositivos cada 30 segundos
    interval(30000).subscribe(() => this.checkDevices());
  }

  /**
   * Verifica si hay dispositivos activos disponibles
   */
  async checkDevices(): Promise<boolean> {
    if (this.deviceCheckInProgress) return this.hasActiveDevice$.value;
    
    this.deviceCheckInProgress = true;
    
    try {
      const devices = await firstValueFrom(this.spotifyService.getDevices());
      const hasActive = devices?.devices?.some((d: any) => d.is_active) || false;
      this.hasActiveDevice$.next(hasActive);
      this.deviceCheckInProgress = false;
      
      console.log(`📱 Dispositivos activos: ${hasActive ? 'Sí' : 'No'}`);
      if (devices?.devices?.length > 0) {
        console.log('Dispositivos disponibles:', devices.devices.map((d: any) => d.name));
      }
      
      return hasActive;
    } catch (error) {
      console.error('Error al verificar dispositivos:', error);
      this.hasActiveDevice$.next(false);
      this.deviceCheckInProgress = false;
      return false;
    }
  }

  /**
   * Reproduce una canción (verifica dispositivos primero)
   */
  async playTrack(track: SpotifyTrack): Promise<void> {
    this.currentTrack$.next(track);
    this.currentTime$.next(0);
    this.progress$.next(0);

    // Verificar dispositivos antes de intentar reproducir
    const hasDevice = await this.checkDevices();
    
    if (!hasDevice) {
      console.warn('⚠️ No hay dispositivos de Spotify activos. Reproducción simulada.');
      // Simular reproducción local
      this.isPlaying$.next(true);
      return;
    }

    this.spotifyService.play(track.uri).subscribe({
      next: () => {
        this.isPlaying$.next(true);
        console.log('✅ Reproduciendo en Spotify:', track.name);
      },
      error: (err) => {
        if (err.status === 404) {
          console.warn('⚠️ Error 404: No hay dispositivos activos');
          this.hasActiveDevice$.next(false);
        } else {
          console.error('❌ Error al reproducir:', err);
        }
        // Simular reproducción local de todas formas
        this.isPlaying$.next(true);
      }
    });
  }

  /**
   * Toggle play/pause - MANTIENE EL PROGRESO
   */
  togglePlay(): void {
    const playing = this.isPlaying$.value;
    const track = this.currentTrack$.value;
    
    if (!track) {
      console.warn('⚠️ No hay canción seleccionada');
      return;
    }
    
    if (playing) {
      // PAUSAR - guardar el tiempo actual
      this.spotifyService.pause().subscribe({
        next: () => {
          this.isPlaying$.next(false);
          console.log('⏸️ Pausado en:', this.currentTime$.value, 'ms');
        },
        error: (err) => {
          console.error('Error al pausar:', err);
          this.isPlaying$.next(false);
        }
      });
    } else {
      // REANUDAR - continuar desde donde se pausó
      const currentTimeMs = this.currentTime$.value;
      
      this.spotifyService.play(track.uri, currentTimeMs).subscribe({
        next: () => {
          this.isPlaying$.next(true);
          console.log('▶️ Reanudando desde:', currentTimeMs, 'ms');
        },
        error: (err) => {
          console.error('Error al reanudar:', err);
          // Simular reproducción local
          this.isPlaying$.next(true);
        }
      });
    }
  }

  /**
   * Siguiente canción
   */
  async nextTrack(): Promise<void> {
    const hasDevice = await this.checkDevices();
    
    if (!hasDevice) {
      console.warn('⚠️ No hay dispositivos activos para cambiar de canción');
      this.simulateNext();
      return;
    }

    this.spotifyService.next().subscribe({
      next: () => {
        console.log('⏭️ Siguiente canción');
        // Esperar un momento y sincronizar con Spotify
        setTimeout(() => this.syncWithSpotify(), 800);
      },
      error: (err) => {
        console.error('❌ Error al cambiar a siguiente:', err);
        this.simulateNext();
      }
    });
  }

  /**
   * Canción anterior
   */
  async previousTrack(): Promise<void> {
    const hasDevice = await this.checkDevices();
    
    if (!hasDevice) {
      console.warn('⚠️ No hay dispositivos activos para cambiar de canción');
      this.simulatePrevious();
      return;
    }

    this.spotifyService.previous().subscribe({
      next: () => {
        console.log('⏮️ Canción anterior');
        // Esperar un momento y sincronizar con Spotify
        setTimeout(() => this.syncWithSpotify(), 800);
      },
      error: (err) => {
        console.error('❌ Error al cambiar a anterior:', err);
        this.simulatePrevious();
      }
    });
  }

  /**
   * Sincronizar con el estado actual de Spotify
   */
  private async syncWithSpotify(): Promise<void> {
    try {
      const playback = await firstValueFrom(this.spotifyService.getCurrentPlayback());
      
      if (playback && playback.item) {
        this.currentTrack$.next(playback.item);
        this.currentTime$.next(playback.progress_ms || 0);
        this.progress$.next(((playback.progress_ms || 0) / playback.item.duration_ms) * 100);
        this.isPlaying$.next(playback.is_playing);
        console.log('🔄 Sincronizado con Spotify');
      }
    } catch (error) {
      console.error('Error al sincronizar:', error);
    }
  }

  /**
   * Simulación local de siguiente (cuando no hay dispositivo activo)
   */
  private simulateNext(): void {
    console.log('🎵 Simulando siguiente canción (sin dispositivo activo)');
    this.currentTime$.next(0);
    this.progress$.next(0);
    // Aquí podrías implementar lógica para cargar la siguiente canción de una playlist
  }

  /**
   * Simulación local de anterior (cuando no hay dispositivo activo)
   */
  private simulatePrevious(): void {
    console.log('🎵 Simulando canción anterior (sin dispositivo activo)');
    this.currentTime$.next(0);
    this.progress$.next(0);
    // Aquí podrías implementar lógica para cargar la canción anterior de una playlist
  }

  /**
   * Seguimiento del progreso de reproducción
   */
  private startProgressTracking(): void {
    this.stopProgressTracking();
    
    this.progressInterval = setInterval(() => {
      const track = this.currentTrack$.value;
      if (!track) return;

      const current = this.currentTime$.value;
      const newTime = current + 1000;

      if (newTime >= track.duration_ms) {
        this.isPlaying$.next(false);
        this.currentTime$.next(track.duration_ms); 
        this.progress$.next(100);
        console.log('⏹️ Canción terminada');
      } else {
        this.currentTime$.next(newTime);
        this.progress$.next((newTime / track.duration_ms) * 100);
      }
    }, 1000);
  }

  private stopProgressTracking(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
  }

  getCurrentTrack(): SpotifyTrack | null {
    return this.currentTrack$.value;
  }

  getIsPlaying(): boolean {
    return this.isPlaying$.value;
  }

  getHasActiveDevice(): boolean {
    return this.hasActiveDevice$.value;
  }

  getCurrentTime(): number {
    return this.currentTime$.value;
  }
}