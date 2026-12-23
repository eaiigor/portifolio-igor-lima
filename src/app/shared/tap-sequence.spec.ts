import { TapSequence } from './tap-sequence';

describe('TapSequence', () => {
  it('abre no 5º clique rápido', () => {
    const seq = new TapSequence();
    expect([0, 300, 600, 900].map(t => seq.tap(t))).toEqual([false, false, false, false]);
    expect(seq.tap(1200)).toBeTrue();
  });

  it('pausa longa recomeça a contagem', () => {
    const seq = new TapSequence();
    [0, 300, 600, 900].forEach(t => seq.tap(t));
    expect(seq.tap(2500)).toBeFalse(); // 1600 ms de pausa: vira o 1º clique de novo
    expect([2800, 3100, 3400].map(t => seq.tap(t))).toEqual([false, false, false]);
    expect(seq.tap(3700)).toBeTrue();
  });

  it('zera depois de abrir', () => {
    const seq = new TapSequence();
    [0, 300, 600, 900, 1200].forEach(t => seq.tap(t));
    expect(seq.tap(1500)).toBeFalse();
  });
});
