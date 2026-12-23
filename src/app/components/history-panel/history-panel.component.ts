import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, Output, ViewChild } from '@angular/core';

interface PortfolioVersion {
  id: string;
  period: string; // chave de tradução
  url?: string;
  code?: string;
}

const REPO = 'https://github.com/eaiigor/portifolio-igor-lima/tree';

// Easter egg: histórico das versões do portfólio (abre com 5 cliques no cartão "Sinais vitais")
@Component({
  selector: 'app-history-panel',
  templateUrl: './history-panel.component.html',
  styleUrls: ['./history-panel.component.scss']
})
export class HistoryPanelComponent implements OnChanges {
  @Input() open = false;
  @Output() closed = new EventEmitter<void>();
  @ViewChild('closeBtn') private closeBtn?: ElementRef<HTMLButtonElement>;

  readonly versions: PortfolioVersion[] = [
    { id: 'v1', period: 'history.v1Period', url: '/v1/', code: `${REPO}/v1` },
    { id: 'v2', period: 'history.v2Period', url: '/v2/', code: `${REPO}/v2` },
    { id: 'v3', period: 'history.v3Period' },
  ];

  // Leva o foco para o painel ao abrir (teclado e leitor de tela)
  ngOnChanges(): void {
    if (this.open) setTimeout(() => this.closeBtn?.nativeElement.focus());
  }

  @HostListener('document:keydown.escape')
  close(): void {
    if (this.open) this.closed.emit();
  }
}
