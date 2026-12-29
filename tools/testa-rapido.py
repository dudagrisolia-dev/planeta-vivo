# Teste rápido: abre o distrito com um save avançado e passa pelas telas principais, procurando erros.
import json, sys
from playwright.sync_api import sync_playwright
J = {"fase":"fim1","robo":"Faísca","cor":"#2f8f83","perfil":{"nat":0,"apl":0,"int":0,"comp":0},"xp":900,"cred":400,"cristais":40,"polen":180,
     "mochila":{"madeira":60,"metal":20},"passo":0,"nivel":4,"profissao":"agr","grupo":{"pesq":3,"med":3,"eng":3,"agr":3},
     "mods":["alojamento","laboratorio","estufa","enfermaria","refeitorio","hangar"],"pred":{"reator":3,"laboratorio":5,"alojamento":2,"estufa":3},
     "nec":{"o2":80,"comida":70,"saude":80},"herois":[],"setorPasso":5,"salvoEm":0,"mobOk":1,"mobRefOk":1}
passos = [("Mercador", "#setor .s-mer"), ("Correio", "#setor .s-cor"), ("Eventos", "#setor .s-ev"), ("Capítulo", "#setor .s-mis i"),
          ("Heróis", "#setor [data-m=herois]"), ("Loja", "#setor [data-m=loja]"), ("Perfil", "#setor .s-av")]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 390, 'height': 780}); erros = []
    pg.on('pageerror', lambda e: erros.append(str(e)))
    pg.goto('http://localhost:8765/bancada.html'); pg.evaluate(f"localStorage.setItem('pv-jogador', JSON.stringify({json.dumps(J)}))")
    pg.goto('http://localhost:8765/bancada.html?hora=13'); pg.wait_for_timeout(5000)
    if not pg.evaluate("!!document.getElementById('setor')"): pg.click('#bSetor')
    pg.wait_for_timeout(9000)
    pg.evaluate("document.querySelectorAll('#dlg-wos').forEach(d=>d.style.display='none')")
    for nome, sel in passos:
        try:
            pg.click(sel, timeout=3000); pg.wait_for_timeout(700)
            print('ok  ', nome)
        except Exception as e:
            print('FALHOU', nome, str(e).split('\n')[0])
        pg.evaluate("document.querySelectorAll('#painel-herois,#momento').forEach(x=>x.remove())")
    print('erros na página:', erros or 'nenhum')
    sys.exit(1 if erros else 0)
