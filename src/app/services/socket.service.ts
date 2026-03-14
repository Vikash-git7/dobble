import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket;

  constructor() {
    this.socket = io('http://192.168.1.5:3001', {
      autoConnect: false
    });
  }

  connect(): void {
    if (!this.socket.connected) {
      this.socket.connect();
    }
  }

  disconnect(): void {
    this.socket.disconnect();
  }

  get id(): string | undefined {
    return this.socket.id;
  }

  emit(event: string, data?: any): void {
    this.socket.emit(event, data);
  }

  on<T>(event: string): Observable<T> {
    return new Observable<T>(observer => {
      this.socket.on(event, (data: T) => {
        observer.next(data);
      });
      return () => this.socket.off(event);
    });
  }

  once<T>(event: string): Observable<T> {
    return new Observable<T>(observer => {
      this.socket.once(event, (data: T) => {
        observer.next(data);
        observer.complete();
      });
    });
  }
}
