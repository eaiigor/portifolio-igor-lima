import { Component } from '@angular/core';
import { DurationPipe } from '../../shared/duration.pipe';
import { JOBS } from '../../shared/jobs';
import { TapSequence } from '../../shared/tap-sequence';

@Component({
  selector: 'app-hello',
  templateUrl: './hello.component.html',
  styleUrls: ['./hello.component.scss']
})
export class HelloComponent {
  readonly companies = JOBS.length;

  // Easter egg: 5 cliques seguidos no cartão "Sinais vitais" abrem o histórico de versões
  historyOpen = false;
  beating = false;
  private readonly taps = new TapSequence(5, 1500);
  private beatTimer?: ReturnType<typeof setTimeout>;

  onMonitorTap(): void {
    this.beating = false;
    clearTimeout(this.beatTimer);
    setTimeout(() => (this.beating = true)); // reinicia a animação a cada clique
    this.beatTimer = setTimeout(() => (this.beating = false), 320);

    if (this.taps.tap(Date.now())) this.historyOpen = true;
  }

  // Soma só os meses trabalhados (sem os intervalos entre empregos e sem contar duas vezes o mês de troca).
  get monthsWorked(): number {
    const months = new Set<number>();
    for (const job of JOBS) {
      const [y, m] = job.start.split('-').map(Number);
      const first = y * 12 + m;
      const count = DurationPipe.months(job.start, job.end);
      for (let i = 0; i < count; i++) months.add(first + i);
    }
    return months.size;
  }
}
