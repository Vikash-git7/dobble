import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardData, SymbolData } from '../../services/game.service';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {
  @Input() card: CardData | null = null;
  @Input() clickable = false;
  @Input() label = '';
  @Input() highlighted = false;
  @Output() symbolClicked = new EventEmitter<number>();

  // Positions for 8 symbols on a circular card
  // Center one, ring of 7 around it, with randomized offsets
  readonly positions = [
    { x: 50, y: 50 },   // center
    { x: 50, y: 18 },   // top
    { x: 77, y: 28 },   // top-right
    { x: 82, y: 58 },   // right
    { x: 68, y: 80 },   // bottom-right
    { x: 38, y: 82 },   // bottom-left
    { x: 20, y: 62 },   // left
    { x: 25, y: 32 },   // top-left
  ];

  onSymbolClick(symbolId: number): void {
    if (this.clickable) {
      this.symbolClicked.emit(symbolId);
    }
  }

  getSymbolStyle(symbol: SymbolData, index: number): { [key: string]: string } {
    const pos = this.positions[index] || { x: 50, y: 50 };
    return {
      'left': `${pos.x}%`,
      'top': `${pos.y}%`,
      'font-size': `${symbol.size}px`,
      'transform': `translate(-50%, -50%) rotate(${symbol.rotation}deg)`
    };
  }
}
