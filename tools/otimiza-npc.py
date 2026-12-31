#!/usr/bin/env python3
"""Otimiza personagens para o celular (memória de imagem do iPhone).

Modo 1 — atlas já usados no jogo (células 128x160): reduz para 96x120.
    python3 tools/otimiza-npc.py jogo planta/v3/px/npc/f1-walk.webp ...
Modo 2 — kit de caminhada V2 do GPT (9 direções, células 256x320, 12 quadros):
    python3 tools/otimiza-npc.py kit <pasta-do-personagem> <saida.webp>
    gera UM atlas: 5 linhas (0°, 45°, 90°, 135°, 180° na tela; os outros lados são espelhados no jogo)
    x 8 colunas (quadros), células 96x120. ~35 MB de memória viram ~1,1 MB.
"""
import sys, json, glob, os
from PIL import Image

CEL = (96, 120)

def jogo(arqs):
    for f in arqs:
        im = Image.open(f); w, h = im.size
        if w % 128 or h % 160: print('pulei (não é 128x160):', f); continue
        im.resize((w * 3 // 4, h * 3 // 4), Image.LANCZOS).save(f, 'WEBP', quality=90, method=6)
        print('ok', f, (w, h), '->', (w * 3 // 4, h * 3 // 4))

def kit(pasta, saida):
    js = json.load(open(glob.glob(os.path.join(pasta, '*.json'))[0]))
    cw, ch, cols = js['cell']['width'], js['cell']['height'], js['atlas']['columns']
    n = js['framesPerCycle']; pegar = [round(i * n / 8) for i in range(8)]
    out = Image.new('RGBA', (CEL[0] * 8, CEL[1] * 5), (0, 0, 0, 0))
    for r, ang in enumerate([0, 45, 90, 135, 180]):
        d = min(js['directions'], key=lambda x: abs(x['angle'] - ang))
        im = Image.open(os.path.join(pasta, d['file']))
        for c, q in enumerate(pegar):
            cel = im.crop(((q % cols) * cw, (q // cols) * ch, (q % cols + 1) * cw, (q // cols + 1) * ch)).resize(CEL, Image.LANCZOS)
            out.paste(cel, (c * CEL[0], r * CEL[1]))
    out.save(saida, 'WEBP', quality=90, method=6)
    json.dump({'cell': CEL, 'cols': 8, 'rows': [0, 45, 90, 135, 180], 'pivot': [js['pivot']['x'] * CEL[0] / cw, js['pivot']['y'] * CEL[1] / ch], 'fps': js.get('fpsInitial', 12) * 8 / n}, open(saida.replace('.webp', '.json'), 'w'))
    print('ok', saida)

if __name__ == '__main__':
    if sys.argv[1] == 'jogo': jogo(sys.argv[2:])
    else: kit(sys.argv[2], sys.argv[3])
