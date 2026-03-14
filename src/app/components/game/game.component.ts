import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SocketService } from '../../services/socket.service';
import { GameService, PlayerData, CardData, ScoreData } from '../../services/game.service';
import { CardComponent } from '../card/card.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './game.component.html',
  styleUrl: './game.component.scss'
})
export class GameComponent implements OnInit, OnDestroy {
  private subs: Subscription[] = [];
  matchFeedback: { name: string; color: string; emoji: string } | null = null;

  constructor(
    public socketService: SocketService,
    public game: GameService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // If no game started, go back to lobby
    if (this.game.gameState() !== 'countdown' && this.game.gameState() !== 'playing' && this.game.gameState() !== 'finished') {
      this.router.navigate(['/']);
      return;
    }

    // Listen for countdown
    this.subs.push(
      this.socketService.on<{ countdown: number }>('game-countdown')
        .subscribe(data => {
          this.game.countdown.set(data.countdown);
          this.game.gameState.set('countdown');
        })
    );

    // Listen for game start
    this.subs.push(
      this.socketService.on<{
        yourCard: CardData;
        centralCard: CardData;
        players: PlayerData[];
        cardsRemaining: number;
      }>('game-started')
        .subscribe(data => {
          this.game.myCard.set(data.yourCard);
          this.game.centralCard.set(data.centralCard);
          this.game.players.set(data.players);
          this.game.cardsRemaining.set(data.cardsRemaining);
          this.game.gameState.set('playing');
        })
    );

    // Listen for round results
    this.subs.push(
      this.socketService.on<{
        matchedBy: { id: string; name: string; color: string };
        symbolId: number;
        yourCard: CardData;
        centralCard: CardData;
        players: PlayerData[];
        cardsRemaining: number;
      }>('round-result')
        .subscribe(data => {
          // Show match feedback
          const matchingSymbol = data.centralCard.symbols.find(s => s.id === data.symbolId);
          this.matchFeedback = {
            name: data.matchedBy.name,
            color: data.matchedBy.color,
            emoji: matchingSymbol?.emoji || '✓'
          };

          // Check if this player was the one who matched
          const isMe = data.players.find(p => p.isYou);
          if (isMe && data.matchedBy.id === isMe.id) {
            this.game.correctMatch.set(true);
            setTimeout(() => this.game.correctMatch.set(false), 800);
          }

          // Update state after a brief delay for feedback
          setTimeout(() => {
            this.game.myCard.set(data.yourCard);
            this.game.centralCard.set(data.centralCard);
            this.game.players.set(data.players);
            this.game.cardsRemaining.set(data.cardsRemaining);
            this.matchFeedback = null;
          }, 600);
        })
    );

    // Listen for wrong match
    this.subs.push(
      this.socketService.on<{ message: string }>('wrong-match')
        .subscribe(() => {
          this.game.wrongMatch.set(true);
          setTimeout(() => this.game.wrongMatch.set(false), 500);
        })
    );

    // Listen for game over
    this.subs.push(
      this.socketService.on<{
        scores: ScoreData[];
        winner: ScoreData;
        lastMatch?: any;
        reason?: string;
      }>('game-over')
        .subscribe(data => {
          this.game.scores.set(data.scores);
          this.game.winner.set(data.winner);
          this.game.gameState.set('finished');
        })
    );

    // Listen for back to lobby
    this.subs.push(
      this.socketService.on<{ players: PlayerData[] }>('back-to-lobby')
        .subscribe(data => {
          this.game.players.set(data.players);
          this.game.gameState.set('lobby');
          this.game.myCard.set(null);
          this.game.centralCard.set(null);
          this.router.navigate(['/']);
        })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  onSymbolSelected(symbolId: number): void {
    if (this.game.gameState() !== 'playing') return;
    this.socketService.emit('select-symbol', { symbolId });
  }

  playAgain(): void {
    this.socketService.emit('play-again');
  }

  backToLobby(): void {
    this.game.reset();
    this.router.navigate(['/']);
  }
}
