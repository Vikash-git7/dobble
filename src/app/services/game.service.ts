import { Injectable, signal, computed } from '@angular/core';

export interface SymbolData {
  id: number;
  emoji: string;
  size: number;
  rotation: number;
}

export interface CardData {
  id: number;
  symbols: SymbolData[];
}

export interface PlayerData {
  id: string;
  name: string;
  color: string;
  score: number;
  isHost: boolean;
  isYou?: boolean;
}

export interface ScoreData {
  rank: number;
  name: string;
  score: number;
  color: string;
  isWinner: boolean;
}

export type GameState = 'home' | 'lobby' | 'countdown' | 'playing' | 'finished';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  readonly gameState = signal<GameState>('home');
  readonly roomCode = signal<string>('');
  readonly players = signal<PlayerData[]>([]);
  readonly playerName = signal<string>('');
  readonly isHost = signal<boolean>(false);

  readonly myCard = signal<CardData | null>(null);
  readonly centralCard = signal<CardData | null>(null);
  readonly cardsRemaining = signal<number>(0);
  readonly countdown = signal<number>(5);

  readonly scores = signal<ScoreData[]>([]);
  readonly winner = signal<ScoreData | null>(null);

  readonly lastMatchBy = signal<{ name: string; color: string } | null>(null);
  readonly wrongMatch = signal<boolean>(false);
  readonly correctMatch = signal<boolean>(false);

  reset(): void {
    this.gameState.set('home');
    this.roomCode.set('');
    this.players.set([]);
    this.isHost.set(false);
    this.myCard.set(null);
    this.centralCard.set(null);
    this.cardsRemaining.set(0);
    this.countdown.set(5);
    this.scores.set([]);
    this.winner.set(null);
    this.lastMatchBy.set(null);
    this.wrongMatch.set(false);
    this.correctMatch.set(false);
  }
}
