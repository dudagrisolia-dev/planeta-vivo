// ---------- estilos ----------
const css = document.createElement('style');
css.textContent = `
#abertura{position:absolute;inset:0;z-index:100;background:#000;display:flex;flex-direction:column}
#abertura canvas{flex:1;width:100%;height:100%;display:block}
#abertura .c3d{position:absolute;inset:0}
#abertura .kbs{position:absolute;inset:0;overflow:hidden;background:#0d1a33}
#abertura .kb{position:absolute;inset:0;opacity:0;transition:opacity 1.1s ease}
#abertura .kb.on{opacity:1}
#abertura .kbi{position:absolute;inset:0;will-change:transform;transform-origin:50% 40%}
#abertura .kb img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
#abertura .kb img.gif{position:absolute;left:0;top:12%;width:100%;height:auto;object-fit:contain;-webkit-mask-image:linear-gradient(transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(transparent,#000 10%,#000 90%,transparent)}
#abertura.toque{align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#123844,#02050c)}
#abertura .tq{text-align:center;color:#fff;display:flex;flex-direction:column;gap:12px;align-items:center}
#abertura .tq-tit{font-size:26px;font-weight:700;letter-spacing:.04em}
#abertura .tq-sub{font-size:13px;opacity:.7}
.vib{top:auto!important;bottom:150px;left:10px!important;font-size:14px!important}.vib.off{opacity:.45}
@keyframes gjErro{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.som{position:absolute;top:12px;left:12px;z-index:5;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;width:38px;height:32px;font-size:16px;cursor:pointer}
#conversa .palco .r3d{width:100%;height:100%;min-height:240px}
#abertura .dlg{position:absolute;z-index:3;left:12px;right:12px;bottom:13%;display:flex;align-items:flex-end;gap:10px;animation:entra-dlg .8s ease-out .6s both}
@keyframes entra-dlg{from{opacity:0;transform:translateX(-30px)}}
#abertura .cmd{flex:0 0 92px;position:relative}
#abertura .cmd-rosto{width:92px;height:92px;border-radius:14px;overflow:hidden;border:3px solid #3fb8a8;box-shadow:0 0 0 2px rgba(0,0,0,.4),0 0 18px rgba(63,184,168,.45)}
#abertura .cmd-svg{width:100%;height:100%;display:block}
#abertura .cmd-rosto{background:radial-gradient(circle at 50% 40%,#2a6170,#0d2329)}
#abertura .cmd-rosto img{width:100%;height:100%;object-fit:cover;display:block;transform-origin:50% 80%}
#abertura.falando .cmd-rosto img{animation:fala-img 1.6s ease-in-out infinite}
@keyframes fala-img{50%{transform:scale(1.03) translateY(-1px)}}
#abertura .cmd-nome{position:absolute;left:50%;bottom:-10px;transform:translateX(-50%);background:#3fb8a8;color:#0d2329;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px 8px;border-radius:999px;white-space:nowrap}
#abertura .leg{flex:1;min-height:60px;background:rgba(8,20,24,.78);border:1px solid rgba(127,224,210,.35);border-radius:14px;padding:10px 12px;color:#fff;font-size:15px;line-height:1.4;font-weight:500;opacity:0;transition:opacity .4s}
#abertura .cmd-boca .aberta{display:none}
#abertura.falando .cmd-boca .aberta{display:block;animation:fala .32s steps(2) infinite}
#abertura.falando .cmd-boca .fechada{animation:fala .32s steps(2) infinite reverse}
@keyframes fala{0%{opacity:1}50%{opacity:0}}
#abertura .cmd-olhos{transform-origin:60px 53px;animation:pisca-cmd 4.5s infinite}
@keyframes pisca-cmd{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
#abertura.falando .cmd-rosto{animation:pulsa-cmd 1.2s ease-in-out infinite}
@keyframes pulsa-cmd{50%{box-shadow:0 0 0 2px rgba(0,0,0,.4),0 0 26px rgba(63,184,168,.8)}}
#abertura .leg.on{opacity:1}
#abertura .aceitar{bottom:3%!important}
#abertura .leg small{display:block;font-size:14px;font-weight:400;opacity:.85;margin-top:6px}
#abertura .pular{position:absolute;z-index:5;top:12px;right:12px;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;padding:7px 14px;font-size:13px;cursor:pointer}
#abertura .aceitar{position:absolute;z-index:5;left:50%;bottom:7%;transform:translateX(-50%);display:none}
#conversa{position:absolute;inset:0;z-index:90;background:linear-gradient(#0f2a33,#163d47);display:flex;flex-direction:column;justify-content:flex-end;color:#fff}
#conversa .palco{flex:1;display:flex;align-items:center;justify-content:center}
#conversa .palco svg{width:62%;max-width:260px;height:auto}
#conversa .caixa{background:rgba(255,255,255,.08);border-top:1px solid rgba(255,255,255,.12);padding:16px 16px 22px;min-height:42%}
#conversa .quem{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#7fd0c5;margin-bottom:6px}
#conversa .fala{font-size:17px;line-height:1.45;min-height:3em}
#conversa .ops{display:flex;flex-direction:column;gap:8px;margin-top:14px}
#conversa .ops button{background:#fff;color:#1f2d33;border:0;border-radius:14px;padding:12px 14px;font-size:15px;text-align:left;cursor:pointer}
#conversa .ops button:active{transform:scale(.98)}
#conversa input{width:100%;padding:12px 14px;border-radius:12px;border:0;font-size:16px;margin-top:12px}
#conversa .cores{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
#conversa .cores i{width:36px;height:36px;border-radius:50%;cursor:pointer;border:3px solid transparent}
#conversa .cores i.on{border-color:#fff}
.robo-olho{animation:pisca-olho 4s infinite}
@keyframes pisca-olho{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.robo-rabo{transform-origin:150px 118px;animation:abana .6s ease-in-out infinite alternate}
@keyframes abana{to{transform:rotate(18deg)}}
.robo-pula{animation:pula 1.6s ease-in-out infinite}
@keyframes pula{50%{transform:translateY(-6px)}}
#conversa .caixa{overflow-y:auto;max-height:62%}
#conversa.editando .palco{flex:0 0 18%}
#conversa.editando .caixa{max-height:82%}
.av-ed{background:rgba(255,255,255,.06);border-radius:16px;padding:10px}
.av-prev{display:flex;justify-content:center;margin-bottom:6px}
.av-l{display:flex;align-items:center;gap:8px;margin:6px 0}
.av-l span{flex:0 0 92px;font-size:12px;color:#9fc7c1}
.av-o{display:flex;flex-wrap:wrap;gap:6px}
.av-o i{width:26px;height:26px;border-radius:50%;cursor:pointer;border:2px solid transparent}
.av-o i.on{border-color:#fff}
.av-o b{font-weight:500;font-size:12px;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.12);cursor:pointer}
.av-o b.on{background:#7fd0c5;color:#0f2a33}
#fotoAv{width:44px;height:48px;flex:0 0 44px;margin-right:8px}
#carta-conv,#grupo{position:absolute;inset:0;z-index:92;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 30%,#163d47,#071318);padding:18px;overflow-y:auto}
#carta-conv .papel{position:relative;background:#f7f1e1;color:#2a2520;border-radius:6px;padding:26px 22px 22px;max-width:360px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.5);font-family:Georgia,serif;font-size:15px;line-height:1.5;animation:desdobra .8s ease-out}
@keyframes desdobra{from{transform:scaleY(.1) translateY(40px);opacity:0}}
#carta-conv .cab{font-family:system-ui;font-size:11px;letter-spacing:.12em;color:#2f8f83;font-weight:700;margin-bottom:12px}
#carta-conv .ass{font-style:italic;text-align:right;margin-top:16px}
#carta-conv .selo{position:absolute;right:16px;top:-18px;width:52px;height:52px;border-radius:50%;background:#b03a2e;color:#f7e2c0;display:flex;align-items:center;justify-content:center;font-weight:700;font-family:system-ui;box-shadow:0 4px 10px rgba(0,0,0,.3)}
#carta-conv .btn{margin-top:14px;width:100%;font-family:system-ui}
#grupo{justify-content:flex-start;color:#fff}
#grupo .g-foto{width:100%;max-width:420px;margin-top:34px;filter:drop-shadow(0 10px 20px rgba(0,0,0,.5))}
#grupo .g-tit{font-size:21px;font-weight:700;margin-top:6px}
#grupo .g-sub{font-size:13px;opacity:.8;margin:4px 0 14px}
#grupo .g-lista{display:flex;flex-direction:column;gap:10px;width:100%;max-width:400px}
#grupo .g-card{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border-radius:14px;padding:10px}
#grupo .g-card.zero{background:rgba(208,87,77,.18)}
#grupo .g-ic{font-size:26px;width:46px;flex:0 0 46px;text-align:center}#grupo .g-ic img{height:64px;display:block;margin:-6px auto}
#grupo .g-inf{flex:1;min-width:0}
#grupo .g-inf b{display:block;font-size:15px}
#grupo .g-inf span{display:block;font-size:12px;opacity:.75}
#grupo .g-gente{display:flex;gap:3px;margin-top:5px;flex-wrap:wrap}
#grupo .g-gente i{width:8px;height:13px;border-radius:4px 4px 2px 2px;background:#7fd0c5}
#posto.lab-entra{background:url(img/postos/laboratorio.webp) center/cover!important}
#grupo .g-pass{display:flex;align-items:center;gap:6px}
#grupo .g-pass button{width:32px;height:32px;border-radius:50%;border:0;background:#fff;color:#1f2d33;font-size:18px;cursor:pointer}
#grupo .g-pass em{font-style:normal;font-weight:700;width:18px;text-align:center}
#grupo .g-ok{margin-top:16px;width:100%;max-width:400px;padding:12px}
#grupo .g-ok[disabled]{opacity:.5}
#sobrev:before{content:"👥 ";}
#sobrev{font-size:12px;font-weight:700;color:#1f2d33;margin-left:6px}
#setor{position:absolute;inset:0;z-index:80;background:#050b14;overflow:hidden}
#setor .s-3d{position:absolute;inset:0}
#setor .s-hud{position:absolute;left:8px;right:8px;top:8px;z-index:3;pointer-events:none}
#setor .s-top{display:flex;align-items:center;gap:8px;background:rgba(8,20,24,.75);border:1px solid rgba(127,224,210,.3);border-radius:14px;padding:6px 10px 6px 6px;color:#fff;margin-left:44px}
#setor .s-av{width:40px;height:43px;pointer-events:auto;cursor:pointer}
#setor .s-inf{flex:1}#setor .s-inf b{display:block;font-size:14px}#setor .s-inf span{font-size:12px;opacity:.8}
#setor .s-anos{font-size:13px;font-weight:700;color:#ff9a7a;text-align:right;cursor:pointer;line-height:1.25;pointer-events:auto}#setor .s-anos small{display:block;font-size:11px;font-weight:600;color:#ffd76a}
#setor .s-necs{display:flex;gap:6px;margin-top:6px}
#setor .nb{flex:1;display:flex;align-items:center;gap:4px;background:rgba(8,20,24,.75);border-radius:999px;padding:4px 8px}
#setor .nb span{font-size:13px}
#setor .nb-b{flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden}
#setor .nb-b i{display:block;height:100%;transition:width 1s}
#setor .s-lab{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:4;padding:12px 22px}
#mao{position:absolute;z-index:6;pointer-events:none;transform:translate(-50%,-10%);animation:toca 1s ease-in-out infinite;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
@keyframes toca{50%{transform:translate(-50%,2%) scale(.9)}}
#dlg-wos{position:absolute;left:0;right:0;bottom:0;z-index:8;display:none;cursor:pointer}
#dlg-wos .dw-pers{position:absolute;left:6px;bottom:96px;width:150px;height:150px;animation:entra-p .45s ease-out}
#dlg-wos.cmd .dw-pers{left:-6px;bottom:70px;width:auto;height:min(48vh,380px);z-index:-1}
#dlg-wos.cmd .dw-pers img{height:100%;width:auto;display:block;filter:drop-shadow(0 8px 18px rgba(0,0,0,.5));animation:respira 3.2s ease-in-out infinite;transform-origin:50% 100%}
@keyframes respira{50%{transform:scale(1.012)}}
#dlg-wos.robo .dw-pers{left:auto;right:6px}
#dlg-wos .dw-pers svg{width:100%;height:100%;border-radius:18px}
#dlg-wos{isolation:isolate}
@keyframes entra-p{from{opacity:0;transform:translateX(-40px)}}
#dlg-wos .dw-caixa{position:relative;margin:0 8px 10px;background:linear-gradient(#21485a,#14303c);border:2px solid #7fd0c5;border-radius:16px;padding:22px 14px 14px;color:#fff;min-height:84px}
#dlg-wos .dw-nome{position:absolute;top:-14px;left:16px;background:#7fd0c5;color:#0d2329;font-weight:700;font-size:13px;padding:3px 14px;border-radius:999px}
#dlg-wos.robo .dw-nome{left:auto;right:16px}
#dlg-wos .dw-txt{font-size:15px;line-height:1.4}
#dlg-wos .dw-seta{position:absolute;right:12px;bottom:6px;font-size:11px;opacity:.7;animation:toca 1s infinite}
#revela{position:absolute;inset:0;z-index:20;background:radial-gradient(circle at 50% 40%,rgba(255,215,106,.35),rgba(5,11,20,.94) 60%);display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
#revela .rv-raios{position:absolute;width:160vmax;height:160vmax;background:repeating-conic-gradient(rgba(255,230,150,.16) 0 8deg,transparent 8deg 20deg);animation:gira 18s linear infinite}
@keyframes gira{to{transform:rotate(360deg)}}
#revela .rv-tag{position:relative;color:#ffd76a;font-weight:800;letter-spacing:.14em;font-size:20px;text-shadow:0 2px 10px rgba(0,0,0,.6);animation:pop .5s ease-out}
#revela .rv-img{position:relative;height:min(46vh,360px);margin-top:8px;filter:drop-shadow(0 10px 30px rgba(255,200,90,.5));animation:sobe-h .7s cubic-bezier(.2,1.4,.4,1)}
@keyframes sobe-h{from{transform:translateY(60px) scale(.8);opacity:0}}
#revela .rv-card{position:relative;margin-top:-20px;background:linear-gradient(#21485a,#14303c);border:2px solid #ffd76a;border-radius:16px;padding:14px 18px;color:#fff;text-align:center;width:min(86%,340px)}
#revela .rv-card b{display:block;font-size:20px}#revela .rv-card span{font-size:13px;opacity:.8}
#revela .rv-hab{margin:10px 0 12px;font-size:14px;color:#ffd76a}
#setor .s-menu{position:absolute;left:0;right:0;bottom:0;z-index:5;display:flex;justify-content:space-around;background:linear-gradient(rgba(14,32,40,.92),#0b1a20);border-top:2px solid rgba(127,224,210,.45);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
#setor .s-menu button{border:0;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;flex:1;cursor:pointer}
#setor .s-menu i{font-style:normal;font-size:22px;width:42px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(#2a5868,#183844);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
#setor .s-menu i img{width:44px;height:44px;object-fit:contain;margin-top:-10px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
#setor .s-menu i{background:none!important;box-shadow:none!important}
img.ic.moeda{width:1.2em;height:1.2em;margin-top:-.2em}
img.ic{width:1.4em;height:1.4em;object-fit:contain;vertical-align:middle}
#reat-liga{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:6;background:#000;border-radius:24px;padding:10px 10px 14px;text-align:center;color:#9ff3e6;box-shadow:0 0 40px rgba(80,200,255,.5);transition:opacity .5s;pointer-events:none}
#reat-liga img{width:220px;display:block}#reat-liga b{font-size:18px}
#setor .s-menu span{font-size:10px;font-weight:600;opacity:.9}
#setor .s-lab{bottom:84px!important}
#painel-herois .ph-txt{max-width:360px;text-align:center;font-size:15px;line-height:1.5;opacity:.9}
.mo-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;max-width:380px}
.mo-i{background:linear-gradient(#21485a,#14303c);border:1px solid rgba(127,224,210,.35);border-radius:12px;padding:10px 6px;text-align:center}
.mo-i i{font-style:normal;font-size:26px;display:block}.mo-i b{display:block;font-size:15px}.mo-i span{font-size:11px;opacity:.75}
.lj{display:flex;flex-direction:column;gap:8px;width:100%;max-width:400px}
.lj-i{display:flex;align-items:center;gap:10px;background:linear-gradient(#21485a,#14303c);border:1px solid rgba(127,224,210,.35);border-radius:12px;padding:10px}
.lj-i i{font-style:normal;font-size:26px}.lj-i div{flex:1}.lj-i b{display:block;font-size:14px}.lj-i span{font-size:12px;opacity:.75}
.lj-i button{border:0;border-radius:999px;background:#ffd76a;color:#1f2d33;font-weight:700;padding:7px 12px;cursor:pointer;white-space:nowrap}
#setor .s-her{position:absolute;right:10px;top:104px;z-index:4;border:0;border-radius:14px;background:rgba(8,20,24,.8);color:#fff;padding:6px 8px;font-size:20px;display:flex;flex-direction:column;align-items:center;border:1px solid rgba(127,224,210,.35)}
#setor .s-her span{font-size:10px;font-weight:600}
#painel-herois{position:absolute;inset:0;z-index:18;background:rgba(5,11,20,.94);color:#fff;display:flex;flex-direction:column;align-items:center;padding:20px 12px;overflow-y:auto}
#painel-herois .ph-tit{font-size:20px;font-weight:700;margin:24px 0 12px}
#painel-herois .ph-grade{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:420px}
#painel-herois .ph-c{position:relative}#painel-herois .ph-r,#dossie .ph-r{position:absolute;top:6px;left:6px;font-style:normal;font-size:11px;font-weight:800;padding:1px 7px;border-radius:8px;color:#fff;z-index:2}
.r-R{background:#3b8fd8}.r-SR{background:linear-gradient(#b46cff,#7a3fd0)}.r-SSR{background:linear-gradient(#ffd34d,#e08a1a);color:#3a2200!important}
#painel-herois .ph-bar,#dossie .ds-bar{height:7px;background:rgba(0,0,0,.35);border-radius:9px;margin-top:5px;overflow:hidden;position:relative}#painel-herois .ph-bar i,#dossie .ds-bar i{display:block;height:100%;background:#ffd76a}
#dossie{position:absolute;inset:0;z-index:25;background:rgba(5,12,16,.7);display:flex;align-items:center;justify-content:center}
#dossie .ds-c{position:relative;width:min(340px,90%);background:linear-gradient(#f3e6c8,#e2cfa3);color:#3a2a14;border-radius:14px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:14px}
#dossie .ds-t{font-weight:800;font-size:16px;margin-bottom:8px}#dossie .ph-r{position:static;margin-left:4px}#dossie .ds-bar{height:18px}#dossie .ds-bar span{position:absolute;inset:0;text-align:center;font-size:12px;font-weight:700;line-height:18px}
#dossie p{margin:8px 0}#dossie p.tr{opacity:.5}#dossie .ds-d{font-size:12px;font-style:italic}
#painel-herois .ph-c{background:linear-gradient(#21485a,#14303c);border:1px solid rgba(127,224,210,.4);border-radius:14px;padding:8px;text-align:center;overflow:hidden}
#painel-herois .ph-c img{width:100%;height:150px;object-fit:cover;object-position:top}
#painel-herois .ph-c.bloq img{filter:brightness(0) opacity(.55)}
#painel-herois .ph-c b{display:block;font-size:14px;margin-top:4px}
#painel-herois .ph-c span{display:block;font-size:11px;opacity:.8}
#painel-herois .btn{margin-top:16px}
#momento{position:absolute;inset:0;z-index:97;background:rgba(5,12,15,.6);display:flex;align-items:flex-end;justify-content:center;padding:12px}
#momento .mm-card{display:flex;gap:10px;align-items:flex-end;width:100%;max-width:440px;animation:pop .35s ease-out}
#momento .mm-card.col{align-items:stretch}
#momento .mm-robo{flex:0 0 96px}
#momento .mm-robo svg{width:96px;height:auto}
#momento .mm-corpo{flex:1;background:linear-gradient(#21485a,#14303c);border:2px solid #7fd0c5;border-radius:16px;padding:14px;color:#fff;max-height:80vh;overflow-y:auto}
#momento p{margin:0 0 10px;font-size:15px;line-height:1.4}
#momento .mm-ops{display:flex;flex-direction:column;gap:6px}
#momento .mm-ops button{background:#fff;color:#1f2d33;border:0;border-radius:12px;padding:10px;text-align:left;font-size:14px;cursor:pointer}
#momento input{width:100%;padding:10px 12px;border-radius:10px;border:0;font-size:15px;margin-bottom:10px}
#momento .mm-cores{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
#momento .mm-cores i{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer}
#momento .mm-cores i.on{border-color:#fff}
#momento .btn{width:100%;margin-top:4px}
#guia{position:absolute;left:8px;right:8px;bottom:8px;max-height:calc(100% - 4px);z-index:35;display:none;align-items:flex-end;gap:8px;pointer-events:none}
#guia .av{width:56px;flex:0 0 56px}
#guia .bal{flex:1;background:#fff;color:#1f2d33;border-radius:16px 16px 16px 4px;padding:10px 12px;font-size:14px;line-height:1.4;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:auto}
#guia .bal b{color:var(--acento)}
.brilha{animation:brilha-item 1s ease-in-out infinite}
@keyframes brilha-item{50%{filter:drop-shadow(0 0 10px #ffd76a) drop-shadow(0 0 4px #ffd76a)}}
#entrada{position:absolute;inset:0;z-index:90;background:#000;display:flex;align-items:flex-end;justify-content:center;transition:opacity .6s}
#entrada img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:entZoom 2.4s ease-out forwards}
#entrada b{position:relative;margin-bottom:18%;color:#fff;font-size:24px;background:rgba(8,20,24,.6);padding:8px 20px;border-radius:12px}
@keyframes entZoom{from{transform:scale(1.12)}to{transform:scale(1)}}
#conversa .mm-mods{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:4px 0 8px}#conversa .mm-mods img{width:100%;border-radius:12px;background:rgba(127,224,210,.12);border:2px solid transparent;cursor:pointer}#conversa .mm-mods img.on{border-color:#ffd76a;background:rgba(255,215,106,.2)}
#momento .mm-mods{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}
#momento .mm-mods img{width:100%;border-radius:12px;background:rgba(127,224,210,.12);border:2px solid transparent;cursor:pointer}
#momento .mm-mods img.on{border-color:#ffd76a;background:rgba(255,215,106,.2)}
#momento .mm-p{margin:8px 0 2px;font-size:13px;opacity:.85}
#setor .nb em{font-style:normal;font-size:10px;font-weight:700;color:#9ff3e6;min-width:34px;text-align:right}
#setor .nb em.neg{color:#ffb4a8}
#ficha{position:absolute;inset:0;z-index:19;display:flex;flex-direction:column;color:#fff;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--fc) 55%,#4a7fb0),#14304a 70%)}
#ficha .fh-top{display:flex;align-items:center;justify-content:space-between;padding:12px;background:rgba(8,20,30,.55)}
#ficha .fh-top div{text-align:center}#ficha .fh-top b{display:block;font-size:19px}
#ficha .fh-tag{display:inline-block;margin-top:3px;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;background:var(--fc);padding:2px 10px;border-radius:999px}
#ficha .fh-x{background:#fff;color:#1f2d33;border:0;border-radius:999px;width:38px;height:38px;font-size:18px}
#ficha .fh-palco{flex:1;min-height:0;position:relative;display:flex;align-items:flex-end;justify-content:center}
#ficha .fh-palco img{max-width:92%;max-height:96%;margin-bottom:6px;animation:fhResp 3.2s ease-in-out infinite;transform-origin:50% 100%;object-fit:contain;filter:drop-shadow(0 14px 18px rgba(0,0,0,.45))}
#ficha .fh-palco:after{content:"";position:absolute;bottom:0;left:15%;right:15%;height:24px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.35),transparent 70%);z-index:-1}
#ficha .fh-palco img.fh-anim{animation:none;max-width:100%;max-height:100%;margin:0;filter:none;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%)}
#ficha.azul{background:radial-gradient(circle at 50% 38%,#4a90e0,#1f5aa8 55%,#14304a 90%)}
@keyframes fhResp{50%{transform:scale(1.015,1.025)}}
#ficha .fh-s{position:absolute;top:45%;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:30px;width:40px;height:56px;border-radius:12px;z-index:2}
#ficha .fh-s.e{left:8px}#ficha .fh-s.d{right:8px}
#ficha .fh-af{text-align:center;font-size:18px;padding:8px 0 4px}#ficha .fh-af span{display:block;font-size:11px;opacity:.75}
#ficha .fh-st{display:flex;justify-content:space-around;padding:6px 10px;background:rgba(8,20,30,.45)}
#ficha .fh-st div{text-align:center}#ficha .fh-st span{display:block;font-size:11px;opacity:.75}#ficha .fh-st b{font-size:15px}
#ficha .fh-abas{display:flex;gap:6px;padding:10px 10px 0}
#ficha .fh-abas button{flex:1;border:0;border-radius:12px 12px 0 0;padding:10px 4px;font-weight:700;background:#2a4f6e;color:#cfe3ef}
#ficha .fh-abas button.on{background:#f4f7f8;color:#1f2d33}
#ficha .fh-corpo{background:#f4f7f8;color:#1f2d33;padding:12px 14px 20px;min-height:150px;font-size:14px;line-height:1.45}
#ficha .fh-corpo p{margin:0 0 8px}#ficha .fh-o{color:#5d6f76;font-size:13px}
#ficha .fh-hist{display:flex;flex-direction:column;gap:6px}#ficha .fh-hist div{display:flex;gap:8px;background:#fff;border-radius:10px;padding:8px 10px;box-shadow:0 2px 6px rgba(0,0,0,.06)}
#ficha .fh-hist b{flex:0 0 auto;font-size:12px}#ficha .fh-hist span{font-size:13px}#ficha .fh-hist .tr{opacity:.55}
#ficha .fh-falar{width:100%;margin-top:6px;padding:11px}#ficha .fh-falar[disabled]{background:#b9c6ca}
#ficha .fh-hab{background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px rgba(0,0,0,.08)}#ficha .fh-hab b{display:block}#ficha .fh-hab span{font-size:12px;color:#5d6f76}
#ficha .fh-eq{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#ficha .fh-eq div{background:#fff;border-radius:12px;padding:8px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.08)}
#ficha .fh-eq img{width:54px;height:54px;object-fit:contain}#ficha .fh-eq span{display:block;font-size:11px;font-weight:600}
#setor .s-ev{position:absolute;right:8px;top:118px;z-index:6;border:0;background:linear-gradient(#2a5868,#183844);border:2px solid rgba(255,215,106,.7);border-radius:14px;padding:4px 6px 3px;display:flex;flex-direction:column;align-items:center;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.4)}
#setor .s-ev img{width:34px;height:34px;object-fit:contain}#setor .s-ev span{font-size:10px;font-weight:700}
#setor .s-ev.tem:after{content:"";position:absolute;right:-4px;top:-4px;width:14px;height:14px;border-radius:50%;background:#ff3b30;border:2px solid #fff;animation:s2pisca 1s steps(2) infinite}
#painel-herois.ev .ev-abas{display:flex;gap:6px;width:100%;max-width:420px;margin-bottom:8px}
#painel-herois.ev .ev-abas button{flex:1;border:0;border-radius:12px;padding:10px 4px;font-weight:700;background:#21485a;color:#cfe3ef}#painel-herois.ev .ev-abas button.on{background:#ffd76a;color:#1f2d33}
#painel-herois.ev .ev-l{width:100%;max-width:420px;display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
#painel-herois.ev .ev-i,#painel-herois.ev .ev-bau{display:flex;align-items:center;gap:10px;background:linear-gradient(#21485a,#14303c);border:1px solid rgba(127,224,210,.4);border-radius:12px;padding:10px}
#painel-herois.ev .ev-t{flex:1}#painel-herois.ev .ev-t b{display:block;font-size:14px}#painel-herois.ev .ev-t span,#painel-herois.ev .ev-bau span{font-size:12px;opacity:.8;display:block}
#painel-herois.ev .ev-b{height:7px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;margin:5px 0}#painel-herois.ev .ev-b i{display:block;height:100%;background:#3fb8a8}
#painel-herois.ev .ev-i .btn,#painel-herois.ev .ev-bau .btn{padding:8px 12px}#painel-herois.ev .btn[disabled]{background:#4b5a63;color:#9fb3b8}
#painel-herois.ev .ok{opacity:.6}#painel-herois.ev em{font-style:normal;font-size:20px;color:#6ee07f}
#painel-herois.ev .ev-bau{font-size:30px;border-color:#ffd76a}#painel-herois.ev .ev-bau div{flex:1}#painel-herois.ev .ev-bau b{font-size:14px}
#painel-herois .saldo{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:-4px 0 10px}#painel-herois .saldo span{display:inline-flex;align-items:center;gap:4px;background:rgba(0,0,0,.3);border:1px solid rgba(255,215,106,.5);border-radius:999px;padding:4px 10px;font-weight:700;font-size:14px}#painel-herois .saldo img{width:20px;height:20px;object-fit:contain}
#painel-herois .saldo .cr{border-color:#b48cff;color:#e3d4ff}
#painel-herois .lj-cr{width:100%;max-width:420px;margin-bottom:8px;background:linear-gradient(90deg,#6b3fd0,#9b6bff);font-weight:800}
#painel-herois.lcr{background:radial-gradient(circle at 50% 0%,#3b2470,#14203a 70%)}#painel-herois.lcr .lj-i{border-color:rgba(180,140,255,.5)}
#painel-herois.lcr .lj-i button{background:linear-gradient(#9b6bff,#6b3fd0);color:#fff}#painel-herois.lcr .lj-i button[disabled]{background:#4b5a63;color:#9fb3b8}
#painel-herois .lcr-at{display:block;color:#9ff3e6;font-size:12px;margin-bottom:4px}#painel-herois .lcr-em{opacity:.6;font-size:12px}
#painel-herois.ev .ev-abas button{position:relative}#painel-herois.ev .ev-abas button.dot:after{content:"";position:absolute;right:6px;top:6px;width:11px;height:11px;border-radius:50%;background:#ff3b30;border:2px solid #fff}
#painel-herois.ev .ev-i.pronto{border-color:#ffd76a;box-shadow:0 0 0 1px #ffd76a inset}#painel-herois.ev .btn.ir{background:#2f6f8f}
#acel{position:absolute;inset:0;z-index:110;background:rgba(5,11,20,.55);display:flex;align-items:center;justify-content:center;padding:16px}
#acel .ac-cx{width:100%;max-width:380px;background:#f4f7f8;color:#1f2d33;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px;box-shadow:0 10px 30px rgba(0,0,0,.4)}
#acel b{font-size:18px}#acel span{font-size:13px;color:#5d6f76;margin-bottom:4px}#acel .btn{padding:11px}#acel .btn.claro{border:1px solid #cfdadd}#acel .btn[disabled]{opacity:.45}
#acel small{font-size:11px;color:#5d6f76;text-align:center}#predio .pr-acel{width:100%;padding:11px;margin-bottom:6px}
#predio{position:absolute;inset:0;z-index:17;background:rgba(5,11,20,.35);display:flex;align-items:flex-end}
#predio .pr-cx{position:relative;width:100%;background:#f4f7f8;color:#1f2d33;border-radius:20px 20px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.35)}
#predio .pr-x{position:absolute;right:12px;top:8px;border:0;background:none;font-size:26px;color:#5d6f76}
#predio .pr-cab{display:flex;gap:10px;align-items:center;margin-bottom:10px}#predio .pr-cab img{width:54px;height:54px;object-fit:cover;object-position:top;border-radius:12px;background:#d9e6e8}
#predio .pr-cab b{display:block;font-size:18px}#predio .pr-cab span{font-size:12px;color:#5d6f76}
#predio .pr-ef{display:flex;gap:8px;margin-bottom:10px}#predio .pr-ef div{flex:1;background:#fff;border-radius:12px;padding:8px 10px;font-size:13px;line-height:1.35;box-shadow:0 2px 6px rgba(0,0,0,.06)}
#predio .pr-ef small{display:block;font-size:11px;font-weight:700;color:#5d6f76;text-transform:uppercase}#predio .pr-nx{border:2px solid #3fb8a8}
#predio .pr-custo{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}#predio .pr-c{display:inline-flex;align-items:center;gap:4px;background:#fff;border-radius:999px;padding:4px 10px;font-size:13px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.06)}
#predio .pr-c img{width:20px;height:20px;object-fit:contain}#predio .pr-c.falta{color:#d0574d}
#predio .pr-bel{background:#f3efe6;border-radius:14px;padding:10px;margin:6px 0 10px}#predio .pr-bel>b{display:block}#predio .pr-bel>span{font-size:12px;color:#5b6b66}#predio .pr-mob{display:flex;flex-direction:column;gap:6px;margin-top:8px;max-height:260px;overflow:auto}#predio .pr-mi{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border-radius:10px;padding:6px 8px;font-size:13px}#predio .pr-mi small{opacity:.7;font-size:11px}#predio .pr-mi .btn{padding:5px 10px;font-size:12px;display:flex;flex-direction:column;align-items:center;min-width:86px}#predio .pr-mi i{font-style:normal}
#predio .pr-bel-l{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:8px 0}#predio .pr-bel-l i{font-style:normal;text-align:center;font-size:20px;background:#fff;border-radius:10px;padding:4px 0;line-height:1.1}#predio .pr-bel-l u{display:block;text-decoration:none;font-size:8px;color:#e0a020;letter-spacing:-1px}#predio .pr-bel-l img{width:100%;height:42px;object-fit:contain;display:block}#predio .pr-dentro{float:right;margin-top:-30px;padding:6px 10px;font-size:12px}#aloj-in{position:absolute;inset:0;z-index:9000;background:rgba(8,16,24,.8);display:flex;align-items:center;justify-content:center}#aloj-in .ai-cx{background:#fbf7ee;border-radius:22px;padding:14px;width:min(94vw,520px);position:relative;text-align:center}#aloj-in .ai-cx>b{display:block;font-size:18px}#aloj-in .ai-cx>span{font-size:12px;color:#5b6b66}#aloj-in .ai-x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:26px}#aloj-in .ai-cena{position:relative;aspect-ratio:1;margin-top:6px}#aloj-in .ai-f{width:100%;height:100%}#aloj-in .ai-b{position:absolute;width:9.5%;transform:translate(-50%,-92%);filter:drop-shadow(0 4px 4px rgba(0,0,0,.3))}#predio .pr-trava{font-size:13px;color:#8a5a10;margin:4px 0 8px}#predio .pr-obra{background:#dff4f1;border-radius:12px;padding:10px;font-size:14px;margin-bottom:8px}
#predio .pr-sobe{width:100%;padding:12px}#predio .pr-sobe[disabled]{background:#b9c6ca}
#predio .pr-acoes{display:flex;gap:8px;margin-top:8px}#predio .pr-acoes .btn{flex:1;padding:11px;border:1px solid #cfdadd}
.aviso{position:absolute;left:50%;top:18%;transform:translateX(-50%);z-index:120;background:rgba(8,20,24,.92);color:#fff;padding:10px 16px;border-radius:14px;font-size:14px;font-weight:600;max-width:86%;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35);animation:avisoIn .3s ease-out}
@keyframes avisoIn{from{opacity:0;transform:translate(-50%,-10px)}}
#carta-conv.cv{position:absolute;inset:0;z-index:80;overflow:hidden;background:radial-gradient(circle at 50% 35%,#2a4f6e,#0b1726 75%);transition:opacity .5s}
#carta-conv.cv.sai{opacity:0}
.cv .cv-cmd{position:absolute;left:50%;bottom:-2%;height:84%;transform:translate(-50%,8%);opacity:0;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .8s}
.cv .cv-cmd img{height:100%;filter:drop-shadow(0 16px 22px rgba(0,0,0,.5))}
.cv.e1 .cv-cmd{opacity:1;transform:translate(-50%,0)}
.cv.e2 .cv-cmd{opacity:0;transform:translate(-50%,6%) scale(.96)}
.cv .cv-env{position:absolute;left:50%;top:42%;width:78%;max-width:420px;transform:translate(-50%,-50%) scale(.3) rotate(-14deg);opacity:0;transition:transform .8s cubic-bezier(.2,.9,.3,1.3),opacity .5s}
.cv .cv-env img{width:100%;filter:drop-shadow(0 14px 18px rgba(0,0,0,.45))}
.cv.e2 .cv-env{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-4deg);animation:cvTreme .5s .8s ease-in-out}
.cv.e3 .cv-env{opacity:0;transform:translate(-50%,-50%) scale(1.25) rotate(0)}
@keyframes cvTreme{25%{margin-left:-6px}50%{margin-left:6px}75%{margin-left:-4px}}
.cv .cv-papel{position:absolute;left:50%;top:46%;width:94%;max-width:470px;transform:translate(-50%,-50%) translateY(18%) scale(.85);opacity:0;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .6s}
.cv.e3 .cv-papel{opacity:1;transform:translate(-50%,-50%)}
.cv .cv-papel>img{width:100%;display:block;filter:drop-shadow(0 16px 24px rgba(0,0,0,.5))}
.cv .cv-txt{position:absolute;left:12%;right:12%;top:12%;bottom:24%;color:#24324a;text-align:center;display:flex;flex-direction:column;justify-content:center;gap:2px;font-size:clamp(11px,3.3vw,15px);line-height:1.35}
.cv .cv-txt h3{margin:0;font-size:1.25em;letter-spacing:.06em;color:#1d3557}.cv .cv-txt small{color:#a07c2a;font-weight:700;margin-bottom:6px}
.cv .cv-txt p{margin:3px 0}.cv .cv-frase{font-style:italic;color:#2f8f5a;font-weight:700}.cv .cv-txt .ass{font-family:cursive;color:#1d3557;margin-top:6px}
.cv .cv-btn{position:absolute;left:50%;bottom:6%;width:78%;max-width:380px;border:0;background:none;padding:0;transform:translateX(-50%) scale(.6);opacity:0;pointer-events:none;transition:opacity .5s,transform .5s}
.cv .cv-btn img{width:100%;display:block;filter:drop-shadow(0 8px 12px rgba(0,0,0,.45))}
.cv.e1:not(.e2) .abrir{opacity:1;pointer-events:auto;transform:translateX(-50%);animation:cvPulsa 1.4s 1s ease-in-out infinite}
.cv.e4 .aceitar{opacity:1;pointer-events:auto;transform:translateX(-50%);animation:cvPulsa 1.4s .6s ease-in-out infinite;bottom:3%}
@keyframes cvPulsa{50%{transform:translateX(-50%) scale(1.06);filter:brightness(1.15)}}
#momento .av-abas{display:flex;gap:4px;margin:8px 0}#momento .av-abas button{flex:1;border:0;border-radius:10px;padding:8px 2px;font-size:12px;font-weight:700;background:#21485a;color:#cfe3ef}#momento .av-abas button.on{background:#ffd76a;color:#1f2d33}
#momento .av-artes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#momento .av-artes img{width:100%;aspect-ratio:1;object-fit:cover;object-position:50% 12%;border-radius:50%;background:#d9e6e8;border:3px solid transparent;cursor:pointer}#momento .av-artes img.on{border-color:#ffd76a}
#momento .av-up{display:block;text-align:center;margin:6px 0}.av-foto{flex:0 0 auto}
#abertura .ab-video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:top;background:#1e2028}
#mapa{position:absolute;inset:0;z-index:88;background:#020611}
#mapa .po-cena{position:absolute;inset:0;overflow:hidden}
#mapa .po-img{position:absolute;left:0;top:0;width:941px;height:1672px;transform-origin:0 0}
#mapa .po-img>img{width:100%;height:100%;display:block}
#mapa .po-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:12px;background:rgba(8,20,24,.75);color:#fff;z-index:2}
#mapa .po-top b{flex:1;font-size:18px}#mapa .hg-st,#posto .hg-st{font-size:12px;opacity:.9}
#mapa .po-volta{background:#fff;border:0;border-radius:999px;padding:8px 12px;font-weight:600}
.mp-pin{position:absolute;width:92px;height:92px;margin:-92px 0 0 -46px;border:0;background:none;padding:0;cursor:pointer}
.mp-pin i{display:flex;align-items:center;justify-content:center;width:92px;height:92px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#fff;box-shadow:0 0 0 6px #ffd76a,0 8px 24px rgba(0,0,0,.5);font-style:normal;font-size:44px}
.mp-pin i{line-height:1}.mp-pin i b{display:block;transform:rotate(45deg);font-weight:400}.mp-pin.livre i{animation:mpPulso 1.6s ease-in-out infinite}
.mp-pin.indo i{box-shadow:0 0 0 6px #7fe0d2,0 8px 24px rgba(0,0,0,.5)}
.mp-pin.pronto i{box-shadow:0 0 0 8px #6ee07f,0 0 40px 14px rgba(110,224,127,.7)}
.mp-pin.feito{opacity:.55}.mp-pin.feito i{background:#cfd8da;font-size:40px}
.mp-pin u{position:absolute;left:50%;top:100%;transform:translate(-50%,10px);text-decoration:none;background:rgba(8,20,24,.85);color:#fff;font-size:28px;font-weight:700;padding:4px 14px;border-radius:14px;white-space:nowrap}
.mp-drone{position:absolute;z-index:2;width:170px;left:50px;top:-120px;animation:mpVoa 1.4s ease-in-out infinite alternate;filter:drop-shadow(0 8px 6px rgba(0,0,0,.5))}
@keyframes mpPulso{50%{box-shadow:0 0 0 12px #ffd76a,0 8px 24px rgba(0,0,0,.5)}}
@keyframes mpVoa{to{transform:translateY(-14px) rotate(4deg)}}
.mp-card{position:absolute;left:10px;right:10px;bottom:14px;z-index:3;background:#fff;color:#1f2d33;border-radius:18px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.mp-card .mp-x{position:absolute;right:10px;top:6px;border:0;background:none;font-size:24px;color:#5d6f76}
.mp-card .mp-t{display:flex;gap:10px;align-items:center}.mp-card .mp-t i{font-style:normal;font-size:34px}
.mp-card .mp-t b{display:block;font-size:16px}.mp-card .mp-t span{font-size:12px;color:#5d6f76}
.mp-card p{font-size:14px;line-height:1.4;margin:8px 0}.mp-card .mp-p{color:#2f8f83;font-weight:600}
.mp-card .btn{width:100%;padding:12px}.mp-card .btn[disabled]{background:#b9c6ca}
#posto .hg-tag{position:absolute;transform:translate(-50%,-100%);background:rgba(8,20,24,.85);color:#fff;font-size:26px;font-weight:700;padding:6px 14px;border-radius:14px;white-space:nowrap;pointer-events:none}
#painel-herois .fz{width:100%;max-width:420px;display:flex;flex-direction:column;gap:8px;margin:10px 0}
#painel-herois .fz-i{display:flex;gap:10px;align-items:center;background:linear-gradient(#21485a,#14303c);border:1px solid rgba(127,224,210,.4);border-radius:12px;padding:10px}
#painel-herois .fz-i i{font-style:normal;font-size:26px}#painel-herois .fz-i b{display:block;font-size:14px}#painel-herois .fz-i span{font-size:12px;opacity:.75}
#posto{position:absolute;inset:0;z-index:85;background:#1a1410}
#posto .po-cena{position:absolute;inset:0;overflow:hidden}
#posto .po-img{position:absolute;left:0;top:0;width:941px;height:1672px;transform-origin:0 0}
#posto .po-img img{width:100%;height:100%;display:block}
#posto .po-h{position:absolute;border:0;background:transparent;border-radius:50%;cursor:pointer;padding:0}
#posto .po-h.brilha{box-shadow:0 0 0 6px #ffd76a,0 0 40px 16px rgba(255,215,106,.75);animation:poPulsa 1.2s ease-in-out infinite}
#posto .po-h.feito{animation:poFeito .6s ease-out}
@keyframes poPulsa{50%{transform:scale(1.08)}}
@keyframes poFeito{0%{background:rgba(255,255,255,.7)}100%{background:transparent;transform:scale(1.3)}}
#posto .po-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:12px;background:rgba(8,20,24,.75);color:#fff;z-index:2}
#posto .po-top b{flex:1;font-size:18px}#posto .po-top span{font-size:12px;opacity:.8}
#posto .po-volta{background:#fff;border:0;border-radius:999px;padding:8px 12px;font-weight:600}
#posto .po-guia{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:8px;padding:10px 10px 18px;background:linear-gradient(transparent,rgba(8,20,24,.8));z-index:2}
#posto .po-guia .av{width:64px;flex:0 0 64px}
#posto .po-guia .bal{flex:1;background:#fff;color:#1f2d33;border-radius:16px 16px 16px 4px;padding:10px 12px;font-size:14px;line-height:1.4;box-shadow:0 6px 20px rgba(0,0,0,.25)}
#posto .po-guia .bal b{color:var(--acento)}
#micro{position:absolute;inset:0;z-index:95;background:rgba(5,12,15,.92);display:none;flex-direction:column;align-items:center;justify-content:center;color:#fff;gap:14px}
#micro canvas{width:78vw;max-width:340px;aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 10px #263a40,0 0 0 14px #111}
#micro .foco{width:70%;max-width:280px}
#micro p{margin:0;font-size:14px;opacity:.85;text-align:center;padding:0 20px}
#carta{position:absolute;inset:0;z-index:96;background:rgba(5,12,15,.75);display:none;align-items:center;justify-content:center}
#carta .card{background:#fff;border-radius:20px;width:78%;max-width:320px;padding:18px;text-align:center;animation:pop .45s ease-out}
#carta .card .tag{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--acento);font-weight:700}
#carta .card h2{margin:6px 0 2px;font-size:20px}
#carta .card i{color:var(--suave);font-size:13px}
#carta .card canvas{width:100%;aspect-ratio:1.4;border-radius:14px;background:#f6efc9;margin:12px 0}
#carta .card details{text-align:left;font-size:13px;line-height:1.45;color:var(--suave);margin-bottom:12px}
#carta .card summary{cursor:pointer;color:var(--acento);font-weight:600}
.ganho{position:absolute;z-index:99;left:50%;top:40%;transform:translateX(-50%);background:#1f2d33;color:#ffd76a;font-weight:700;border-radius:999px;padding:8px 14px;font-size:14px;animation:sobe 1.4s ease-out forwards;pointer-events:none}
@keyframes sobe{0%{opacity:0;transform:translate(-50%,10px)}20%{opacity:1}100%{opacity:0;transform:translate(-50%,-50px)}}
`;
document.head.appendChild(css);

