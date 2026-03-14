import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SocketService } from '../../services/socket.service';
import { GameService, PlayerData } from '../../services/game.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lobby.component.html',
  styleUrl: './lobby.component.scss'
})
export class LobbyComponent implements OnInit, OnDestroy {
  playerName = '';
  roomCodeInput = '';
  showJoinForm = false;
  showCreateForm = false;
  copied = false;
  private subs: Subscription[] = [];

  constructor(
    public socketService: SocketService,
    public game: GameService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.socketService.connect();

    this.subs.push(
      this.socketService.on<{ roomCode: string; players: PlayerData[] }>('room-created')
        .subscribe(data => {
          this.game.roomCode.set(data.roomCode);
          this.game.players.set(data.players);
          this.game.isHost.set(true);
          this.game.gameState.set('lobby');
        })
    );

    this.subs.push(
      this.socketService.on<{ roomCode: string; players: PlayerData[] }>('room-joined')
        .subscribe(data => {
          this.game.roomCode.set(data.roomCode);
          this.game.players.set(data.players);
          this.game.isHost.set(false);
          this.game.gameState.set('lobby');
        })
    );

    this.subs.push(
      this.socketService.on<{ players: PlayerData[] }>('room-updated')
        .subscribe(data => {
          this.game.players.set(data.players);
        })
    );

    this.subs.push(
      this.socketService.on<{ countdown: number }>('game-countdown')
        .subscribe(data => {
          this.game.countdown.set(data.countdown);
          this.game.gameState.set('countdown');
          this.router.navigate(['/game']);
        })
    );

    this.subs.push(
      this.socketService.on<{ message: string }>('error')
        .subscribe(data => {
          alert(data.message);
        })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  showCreate(): void {
    this.showCreateForm = true;
    this.showJoinForm = false;
  }

  showJoin(): void {
    this.showJoinForm = true;
    this.showCreateForm = false;
  }

  createRoom(): void {
    if (!this.playerName.trim()) return;
    this.game.playerName.set(this.playerName.trim());
    this.socketService.emit('create-room', { playerName: this.playerName.trim() });
  }

  joinRoom(): void {
    if (!this.playerName.trim() || !this.roomCodeInput.trim()) return;
    this.game.playerName.set(this.playerName.trim());
    this.socketService.emit('join-room', {
      roomCode: this.roomCodeInput.trim().toUpperCase(),
      playerName: this.playerName.trim()
    });
  }

  startGame(): void {
    this.socketService.emit('start-game');
  }

  copyRoomCode(): void {
    navigator.clipboard.writeText(this.game.roomCode());
    this.copied = true;
    setTimeout(() => this.copied = false, 2000);
  }

  goBack(): void {
    this.game.gameState.set('home');
    this.showCreateForm = false;
    this.showJoinForm = false;
  }
}
