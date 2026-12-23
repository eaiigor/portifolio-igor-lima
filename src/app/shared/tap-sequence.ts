/**
 * Conta cliques seguidos: `tap()` devolve true no clique que completa a sequência
 * (ex.: 5 cliques com no máximo 1,5 s entre eles). Pausa maior recomeça a contagem.
 * Usado no easter egg do cartão "Sinais vitais".
 */
export class TapSequence {
  private count = 0;
  private last = -Infinity;

  constructor(private readonly required = 5, private readonly maxGapMs = 1500) {}

  tap(now: number): boolean {
    this.count = now - this.last > this.maxGapMs ? 1 : this.count + 1;
    this.last = now;

    if (this.count >= this.required) {
      this.count = 0;
      this.last = -Infinity;
      return true;
    }
    return false;
  }
}
