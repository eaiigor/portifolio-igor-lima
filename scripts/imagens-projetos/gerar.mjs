// Monta as imagens dos cards de projeto (1000x625, 16:10, fundo transparente, WebP).
// - Notebook: print 1280x800 da demo dentro de uma moldura de notebook desenhada aqui.
// - Celular (ex.: Figurinhas): imagem pronta com fundo transparente, só centralizada.
//
// Uso (precisa do sharp instalado à parte, ex.: numa pasta temporária: npm i sharp):
//   node gerar.mjs notebook <print-1280x800.png> <saida.webp>
//   node gerar.mjs encaixar <imagem-transparente.png> <saida.webp>
import sharp from 'sharp';

const W = 1000, H = 625;
const [modo, entrada, saida] = process.argv.slice(2);

async function notebook() {
  // tela 768x480 (16:10) dentro da tampa; base prateada embaixo
  const lid = { x: 100, y: 34, w: 800, h: 516, r: 26 };
  const screen = { x: 116, y: 52, w: 768, h: 480 };
  const base = { x: 40, y: lid.y + lid.h, w: 920, h: 20 };
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="prata" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f4f5f7"/><stop offset=".55" stop-color="#d9dce1"/><stop offset="1" stop-color="#b9bdc4"/>
      </linearGradient>
      <radialGradient id="sombra" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="${W / 2}" cy="${base.y + base.h + 6}" rx="470" ry="14" fill="url(#sombra)"/>
    <rect x="${lid.x}" y="${lid.y}" width="${lid.w}" height="${lid.h}" rx="${lid.r}" fill="#0d0f12"/>
    <rect x="${lid.x + 2}" y="${lid.y + 2}" width="${lid.w - 4}" height="${lid.h - 4}" rx="${lid.r - 2}" fill="none" stroke="#2a2e35" stroke-width="2"/>
    <circle cx="${W / 2}" cy="${lid.y + 10}" r="3" fill="#2f343c"/>
    <path d="M${base.x} ${base.y} H${base.x + base.w} V${base.y + base.h - 8} Q${base.x + base.w} ${base.y + base.h} ${base.x + base.w - 40} ${base.y + base.h} H${base.x + 40} Q${base.x} ${base.y + base.h} ${base.x} ${base.y + base.h - 8} Z" fill="url(#prata)"/>
    <rect x="${W / 2 - 70}" y="${base.y}" width="140" height="7" rx="3.5" fill="#a9adb4"/>
  </svg>`;

  const tela = await sharp(entrada).resize(screen.w, screen.h, { fit: 'cover', position: 'top' }).toBuffer();
  await sharp(Buffer.from(svg))
    .composite([{ input: tela, left: screen.x, top: screen.y }])
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(saida);
}

async function encaixar() {
  // Some a "névoa" quase transparente que algumas imagens têm no quadro todo:
  // sem isso aparece um retângulo claro em volta do conteúdo ao mudar o tamanho do quadro.
  const { data, info } = await sharp(entrada).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) if (data[i] < 24) data[i] = 0;
  const limpa = await sharp(data, { raw: info }).png().toBuffer();
  const recorte = await sharp(limpa).trim().toBuffer();
  const img = await sharp(recorte).resize(W - 60, H - 40, { fit: 'inside' }).toBuffer();
  const { width, height } = await sharp(img).metadata();
  await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: img, left: Math.round((W - width) / 2), top: Math.round((H - height) / 2) }])
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(saida);
}

await (modo === 'notebook' ? notebook() : encaixar());
const m = await sharp(saida).metadata();
console.log(`${saida}: ${m.width}x${m.height}, ${m.size ?? ''}`);
