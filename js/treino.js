const CRISTAL = '<img class="ic moeda" src="img/ic/cristal.webp" alt="cristais">';
const POLEN = '<img class="ic moeda" src="img/ic/polen.webp" alt="pólen estelar">';
const MOEDA = '<img class="ic moeda" src="img/ic/moeda.webp" alt="créditos">';
// Abertura (cena animada), conversa com o robozinho e missão do nível 1.
(() => {
'use strict';
const B = window.Bancada;
const app = document.getElementById('app');
const CHAVE = 'pv-jogador';

let J;
try { J = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { J = null; }
if (J && J.mods) J.mods = J.mods.filter(m => m !== 'gerador');   // gerador de gravidade saiu do jogo
if (!J) J = { fase: 'abertura', robo: 'Faísca', cor: '#2f8f83', perfil: { nat: 0, apl: 0, int: 0, comp: 0 }, xp: 0, cred: 0, passo: 0, nivel: 1 };
const salvaJ = () => { try { J.salvoEm = Date.now(); localStorage.setItem(CHAVE, JSON.stringify(J)); } catch (e) {} if (window.PVNuvem) window.PVNuvem.agenda(); };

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

// ---------- robozinho ----------
// Faísca V2: quatro formas robóticas (cobre, cerâmica e teal), com expressões normal / feliz / preocupada
const MODELOS = ['cachorro', 'capivara', 'arara', 'gato'];
const formaFaisca = () => MODELOS.includes(J.modelo) ? J.modelo : 'cachorro';   // modelos antigos (cores) viram o cachorro
const EXPR_F = { feliz: 'feliz', orgulhosa: 'feliz', animada: 'feliz', preocupada: 'preocupada', triste: 'preocupada', alerta: 'preocupada', brava: 'preocupada' };
function robo(cor, cls = '', expr = 'normal') {
  return `<img class="faisca ${cls}" src="img/faisca2/${formaFaisca()}-${EXPR_F[expr] || 'normal'}.webp" alt="Faísca" style="width:100%;height:auto;display:block">`;
}

// ---------- retrato da Comandante ----------
function comandante() {
  return `<svg viewBox="0 0 120 120" class="cmd-svg">
    <defs><linearGradient id="cmdFundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4a55"/><stop offset="1" stop-color="#0d2329"/></linearGradient></defs>
    <rect width="120" height="120" fill="url(#cmdFundo)"/>
    <g stroke="rgba(127,224,210,.12)" stroke-width="1">${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 16}" x2="120" y2="${i * 16}"/>`).join('')}</g>
    <path d="M30 34 Q32 10 60 10 Q88 10 90 34 L92 60 Q86 46 80 40 L40 40 Q34 46 28 60 Z" fill="#2b1d16"/>
    <circle cx="60" cy="10" r="9" fill="#2b1d16"/>
    <path d="M60 12 Q74 14 82 26" stroke="#8a8f94" stroke-width="3" fill="none"/>
    <path d="M14 120 Q18 90 60 88 Q102 90 106 120 Z" fill="#1f2e4a"/>
    <path d="M44 90 L60 106 L76 90" fill="none" stroke="#3fb8a8" stroke-width="5"/>
    <rect x="80" y="100" width="14" height="9" rx="2" fill="#e0a93a"/><path d="M84 104.5 l3 -3 l3 3 l-3 3z" fill="#1f2e4a"/>
    <rect x="22" y="98" width="16" height="4" rx="2" fill="#3fb8a8"/><rect x="22" y="104" width="12" height="4" rx="2" fill="#3fb8a8"/>
    <rect x="52" y="74" width="16" height="18" rx="6" fill="#c98d63"/>
    <ellipse cx="60" cy="52" rx="25" ry="29" fill="#c98d63"/>
    <path d="M35 40 Q40 22 60 22 Q80 22 85 40 Q72 30 60 31 Q46 30 35 40 Z" fill="#2b1d16"/>
    <path d="M42 45 l12 2 M78 45 l-12 2" stroke="#2b1d16" stroke-width="3" stroke-linecap="round"/>
    <g class="cmd-olhos"><ellipse cx="49" cy="53" rx="3.2" ry="3.4" fill="#1f2d33"/><ellipse cx="71" cy="53" rx="3.2" ry="3.4" fill="#1f2d33"/></g>
    <path d="M57 58 Q60 64 63 58" stroke="#a46a43" stroke-width="1.8" fill="none"/>
    <g class="cmd-boca"><path class="fechada" d="M52 68 Q60 70 68 68" stroke="#6b2f24" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse class="aberta" cx="60" cy="69" rx="6" ry="3.6" fill="#6b2f24"/></g>
    <path d="M33 50 Q28 38 38 30" stroke="#26363c" stroke-width="3.5" fill="none"/>
    <rect x="28" y="46" width="8" height="14" rx="4" fill="#26363c"/>
    <path d="M32 60 Q34 72 48 72" stroke="#26363c" stroke-width="2.5" fill="none"/><circle cx="49" cy="72" r="2.6" fill="#3fb8a8"/>
  </svg>`;
}

// ---------- avatar do jogador ----------
const AV = {
  pele: ['#f6d2b8', '#e8b48f', '#c98d63', '#a46a43', '#7a4a2c', '#4f2f1c'],
  cabelo: ['curto', 'longo', 'cacheado', 'blackpower', 'coque', 'raspado'],
  corCab: ['#2b1d16', '#5a3a22', '#a5682a', '#e0b86a', '#c7c7c7', '#7a5fe0'],
  roupa: ['#2f8f83', '#4c9be0', '#d0574d', '#e0a93a', '#b05fd0', '#26363c']
};
const NOME_CAB = { curto: 'Curto', longo: 'Longo', cacheado: 'Cacheado', blackpower: 'Black power', coque: 'Coque', raspado: 'Raspado' };
if (!J.av) J.av = { pele: 2, cabelo: 0, corCab: 0, oculos: false, roupa: 0 };
// foto do jogador ou arte de um personagem; senão, o bonequinho desenhado
function avatar(a, tam = 120) {
  if (J.foto) return `<img class="av-foto" src="${J.foto}" alt="" style="width:${tam}px;height:${tam}px;border-radius:50%;object-fit:cover;object-position:${J.foto.startsWith('data:') ? 'center' : '50% 12%'};display:block;background:#d9e6e8">`;
  return avatarDesenho(a, tam);
}
function avatarDesenho(a, tam = 120) {
  const pele = AV.pele[a.pele], cc = AV.corCab[a.corCab], roupa = AV.roupa[a.roupa], estilo = AV.cabelo[a.cabelo];
  const atras = {
    longo: `<path d="M28 58 Q26 112 40 120 L80 120 Q94 112 92 58 Z" fill="${cc}"/>`,
    blackpower: `<circle cx="60" cy="48" r="38" fill="${cc}"/>`,
    cacheado: [[34,40],[44,28],[60,24],[76,28],[86,40],[30,56],[90,56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="${cc}"/>`).join(''),
    coque: `<circle cx="60" cy="16" r="13" fill="${cc}"/>`
  }[estilo] || '';
  const frente = {
    curto: `<path d="M32 50 Q34 22 60 22 Q86 22 88 50 Q78 36 60 36 Q42 36 32 50 Z" fill="${cc}"/>`,
    longo: `<path d="M32 54 Q32 22 60 22 Q88 22 88 54 Q80 34 60 34 Q40 34 32 54 Z" fill="${cc}"/>`,
    cacheado: `<path d="M34 48 Q40 30 60 30 Q80 30 86 48 Q74 40 60 40 Q46 40 34 48Z" fill="${cc}"/>`,
    blackpower: '',
    coque: `<path d="M33 50 Q35 24 60 24 Q85 24 87 50 Q76 36 60 36 Q44 36 33 50 Z" fill="${cc}"/>`,
    raspado: `<path d="M35 46 Q38 26 60 26 Q82 26 85 46 Q72 38 60 38 Q48 38 35 46 Z" fill="${cc}" opacity=".55"/>`
  }[estilo];
  const ocl = a.oculos ? `<g fill="none" stroke="#1f2d33" stroke-width="2.4"><circle cx="49" cy="56" r="8"/><circle cx="71" cy="56" r="8"/><path d="M57 56 h6"/></g>` : '';
  return `<svg viewBox="0 0 120 130" width="${tam}" height="${tam * 130 / 120}">
    <circle cx="60" cy="62" r="58" fill="#cfe6e3"/>
    ${atras}
    <path d="M22 130 Q24 96 60 94 Q96 96 98 130 Z" fill="#f4f7f8"/>
    <path d="M48 96 L60 116 L72 96 Z" fill="${roupa}"/>
    <path d="M48 96 L56 130 M72 96 L64 130" stroke="#c7d0d4" stroke-width="2"/>
    <rect x="52" y="78" width="16" height="18" rx="6" fill="${pele}"/>
    <ellipse cx="60" cy="56" rx="27" ry="30" fill="${pele}"/>
    <ellipse cx="33" cy="58" rx="5" ry="7" fill="${pele}"/><ellipse cx="87" cy="58" rx="5" ry="7" fill="${pele}"/>
    ${frente}
    <circle cx="49" cy="57" r="3.4" fill="#1f2d33"/><circle cx="71" cy="57" r="3.4" fill="#1f2d33"/>
    <circle cx="50" cy="56" r="1" fill="#fff"/><circle cx="72" cy="56" r="1" fill="#fff"/>
    <path d="M52 70 Q60 76 68 70" stroke="#7a3b2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="43" cy="66" rx="4" ry="2.4" fill="#ff8fb0" opacity=".5"/><ellipse cx="77" cy="66" rx="4" ry="2.4" fill="#ff8fb0" opacity=".5"/>
    ${ocl}
    <rect x="76" y="104" width="12" height="8" rx="2" fill="${roupa}"/>
  </svg>`;
}
function editorAvatar(cont, aoMudar) {
  const linha = (rot, html) => `<div class="av-l"><span>${rot}</span><div class="av-o">${html}</div></div>`;
  const bolas = (lista, chave) => lista.map((c, i) => `<i data-k="${chave}" data-i="${i}" style="background:${c}" class="${J.av[chave] === i ? 'on' : ''}"></i>`).join('');
  const ARTES = ['img/heroi-lia.webp?v=2', 'img/heroi-tome.webp?v=2', 'img/heroi-jaci.webp?v=2', 'img/heroi-damiao.webp?v=2', 'img/heroi-iara.webp', 'img/rosto-orgulhosa.webp', 'img/faisca-classico.webp', 'img/faisca-azul.webp'];
  let aba = J.foto ? (J.foto.startsWith('data:') ? 'foto' : 'arte') : 'desenho';
  const desenha = () => {
    const abas = `<div class="av-abas">${[['foto', '📷 Minha foto'], ['arte', '🎨 Personagem'], ['desenho', '✏️ Montar']].map(([k, n]) => `<button data-aba="${k}" class="${aba === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (aba !== 'desenho') {
      cont.innerHTML = `<div class="av-prev">${avatar(J.av, 110)}</div>` + abas + (aba === 'foto'
        ? `<label class="btn av-up">Escolher foto do celular<input type="file" accept="image/*" hidden></label><p class="mm-p">A foto fica só no seu perfil do jogo.</p>`
        : `<div class="av-artes">${ARTES.map(u => `<img src="${u}" data-u="${u}" class="${J.foto === u ? 'on' : ''}" alt="">`).join('')}</div>`);
      liga(); return;
    }
    cont.innerHTML = `<div class="av-prev">${avatarDesenho(J.av, 110)}</div>` + abas +
      linha('Pele', bolas(AV.pele, 'pele')) +
      linha('Cabelo', AV.cabelo.map((c, i) => `<b data-k="cabelo" data-i="${i}" class="${J.av.cabelo === i ? 'on' : ''}">${NOME_CAB[c]}</b>`).join('')) +
      linha('Cor do cabelo', bolas(AV.corCab, 'corCab')) +
      linha('Camiseta', bolas(AV.roupa, 'roupa')) +
      linha('Óculos', `<b data-k="oculos" data-i="0" class="${!J.av.oculos ? 'on' : ''}">Sem</b><b data-k="oculos" data-i="1" class="${J.av.oculos ? 'on' : ''}">Com</b>`);
    liga();
    cont.querySelectorAll('[data-k]').forEach(e => e.onclick = () => {
      const k = e.dataset.k, i = +e.dataset.i;
      J.av[k] = k === 'oculos' ? i === 1 : i; J.foto = null; salvaJ(); desenha(); aoMudar && aoMudar();
    });
  };
  function liga() {
    cont.querySelectorAll('.av-abas button').forEach(b => b.onclick = () => { aba = b.dataset.aba; if (aba === 'desenho') { J.foto = null; salvaJ(); aoMudar && aoMudar(); } desenha(); });
    cont.querySelectorAll('.av-artes img').forEach(im => im.onclick = () => { J.foto = im.dataset.u; salvaJ(); desenha(); aoMudar && aoMudar(); });
    const inp = cont.querySelector('.av-up input');
    if (inp) inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const img = new Image(); img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = 256; const l = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - l) / 2, (img.height - l) / 2, l, l, 0, 0, 256, 256);
        J.foto = c.toDataURL('image/jpeg', .82); URL.revokeObjectURL(img.src); salvaJ(); desenha(); aoMudar && aoMudar();
      }; img.src = URL.createObjectURL(f);
    };
  }
  desenha();
}

// ---------- recompensas ----------
function hud() {
  const lim = 100;
  document.getElementById('xpBar').style.width = Math.min(100, J.xp % lim) + '%';
  document.getElementById('cred').textContent = J.cred;
  const prof = J.profissao ? PROF[J.profissao].um.toLowerCase() : 'líder';
  document.getElementById('nomePesq').textContent = `${J.nome ? J.nome + ' · ' : ''}${prof} · nível ${J.nivel}`;
  const sv = document.getElementById('sobrev'); if (sv) sv.textContent = J.sobreviventes || 0;
  const fa = document.getElementById('fotoAv'); if (fa) fa.innerHTML = avatar(J.av, 44);
}
function ganha(xp, cred) {
  J.xp += xp; J.cred += cred;
  const nn = nivelJog(); if (J.fase === 'fim1' && nn > (J.nivel || 1)) { J.nivel = nn; setTimeout(atualizaO2, 50); try { B.est.nivel = Math.max(B.est.nivel || 1, nn); B.salva(); B.montaParedes && B.montaParedes(); } catch (e) {} J.cristais = (J.cristais || 0) + 10 * nn; J.polen = (J.polen || 0) + 20; correio('sistema', `Nível ${nn} alcançado!`, `A Comandante mandou um presente pelo seu avanço. Agora o reator pode ir até o nível ${nn}.`, { polen: 20, acel15: 1 }); setTimeout(() => { somConquista(true); aviso(`⭐ Nível ${nn}! +💎 ${10 * nn}. O reator agora pode ir até o nível ${nn}.`); }, 1200); }
  salvaJ(); hud();
  const g = document.createElement('div'); g.className = 'ganho';
  g.innerHTML = `+${xp} XP  ${MOEDA} +${cred}`;
  app.appendChild(g); setTimeout(() => g.remove(), 1500);
}

// ---------- abertura animada ----------
// ilustrações da abertura e o movimento lento de cada uma: [zoom inicial, zoom final, deslocamento x %, deslocamento y %]
const KB_CENA = [
  ['t-saudavel'],
  ['t-furacoes', 't-gelo', 't-gelo2'],
  ['q-floresta-fogo', 'q-desmate', 'q-rio-seco', 'q-calor'],
  ['cena4-7anos'],
  ['conselho', 'tv-conselho'],
  ['t-disco'],
  ['controle'],
  ['estacao'],
  ['tv-resgate'],
  ['tv-evacuacao'],
  ['tv-ignicao', 'tv-decolagem', 'tv-foguete', 'tv-subida', 'tv-nuvens', 'tv-separacao', 'tv-capsula'],
  ['tela-terra'],
  ['t-voltar'],
  ['sofa'],
  ['sofa2'],
  ['cena6-comandante']];
const KB = KB_CENA.flat();
// quadrados (com fundo desfocado); o da menina com calor é animado
const kbArq = k => k === 'q-calor' ? 'q-calor.gif' : k + '.webp';
const KB_MOV = { 'tv-decolagem': [1.0, 1.05, 0, -1, '50% 34%'], 'tv-nuvens': [1.0, 1.08, 0, -2, '55% 25%'], 'tv-separacao': [1.0, 1.08, 1, 0, '55% 30%'], 'tv-ignicao': [1.0, 1.06, 0, 0, '50% 34%'], 'tv-subida': [1.0, 1.1, 0, -2, '50% 30%'], 'tv-capsula': [1.0, 1.12, 0, 0, '70% 25%'], 'tv-conselho': [1.0, 1.06, 0, 0, '50% 36%'], 'tv-resgate': [1.0, 1.08, 0, 0, '50% 36%'], 'tv-evacuacao': [1.0, 1.08, 0, 0, '50% 36%'], 'tv-foguete': [1.0, 1.08, 0, 0, '50% 30%'], 'sofa': [2.3, 1.0, 0, 0, '60% 28%'], 'sofa2': [1.0, 1.3, 0, 0, '60% 28%'], 't-saudavel': [1.0, 1.1, 0, 2], 't-furacoes': [1.0, 1.1, 0, 0], 't-gelo': [1.1, 1.0, 0, 0], 't-gelo2': [1.0, 1.1, 0, 0], 'conselho': [1.0, 1.12, 0, 4], 't-disco': [1.05, 1.0, 0, 0], 'controle': [1.12, 1.0, 0, -3], 'estacao': [1.15, 1.0, 0, 0], 'tela-terra': [1.0, 1.1, 0, 0], 't-voltar': [1.0, 1.12, 0, 3], 'q-terra-noite': [1.0, 1.1, 0, 1], 'q-floresta': [1.06, 1.0, -1, 0], 'q-terra-fogo': [1.0, 1.1, 0, 0], 'q-cidade-fumaca': [1.08, 1.0, 0, 1], 'q-floresta-fogo': [1.0, 1.1, 1, 0], 'q-desmate': [1.08, 1.0, -1, 0], 'q-rio-seco': [1.0, 1.1, 0, 0], 'q-calor': [1.0, 1.06, 0, 0], 'cena4-7anos': [1.0, 1.12, 0, -3], 'cena5-foguetes': [1.1, 1.02, 0, 4], 'q-janela-terra': [1.0, 1.08, 0, 0], 'cena6-comandante': [1.0, 1.08, 1, 0] };
// narração: o que o narrador fala aparece como legenda
const CENAS = [
  { min: 4500, t: 'Ano 2087. Vista daqui, a Terra ainda parecia a mesma.', cara: 'neutra', aud: 1 },
  { min: 8000, t: 'Florestas viraram savana. Cidades viraram fornos.', cara: 'brava', aud: 3 },
  { min: 6500, t: 'Mas o clima passou do ponto sem volta.', cara: 'preocupada', aud: 2 },
  { min: 4800, t: 'Os cientistas fizeram as contas. Restam sete anos.', cara: 'surpresa', aud: 4 },
  { min: 7000, t: 'Pela primeira vez na história, todas as nações foram convocadas por uma única razão: a sobrevivência.', cara: 'determinada', aud: 7 },
  { min: 5000, t: 'Não bastava salvar a humanidade. Era necessário preservar a vida.', cara: 'neutra', aud: 8 },
  { min: 5500, t: 'Sementes, animais, microrganismos, conhecimento e a memória de nossas civilizações.', cara: 'neutra', aud: 9 },
  { min: 4000, t: 'Assim nasceu o Projeto Estação Semente.', cara: 'orgulhosa', aud: 10 },
  { min: 6000, t: 'Naquele dia, você acompanhava as notícias como tantas outras pessoas.', cara: 'neutra', aud: 15 },
  { min: 4000, t: 'As operações de resgate começaram.', cara: 'determinada', aud: 13 },
  { min: 5000, t: 'Milhares de pessoas deixaram suas casas, levando apenas o essencial.', cara: 'preocupada', aud: 14 },
  { min: 15000, t: 'Nossa única chance é levar a vida para outro lugar.', cara: 'determinada', aud: 5 },
  { min: 4500, t: 'Não para abandonar a Terra. O planeta natal da vida que conhecemos.', cara: 'preocupada', aud: 11 },
  { min: 4000, t: 'Mas para que, um dia, pudéssemos voltar.', cara: 'orgulhosa', aud: 12 },
  { min: 4500, t: 'Ainda não sabia que, em breve, faria parte da missão.', cara: 'surpresa', aud: 16 },
  { min: 99999, t: 'Aqui é a Comandante da Estação Semente. E você foi escolhido.', cara: 'orgulhosa', aud: 6 }
];
// cenas ainda sem gravação: só legenda (sem a voz robótica do aparelho)
const AUD_GRAVADOS = []; // narração gravada desligada: legendas com a vozinha (bips) da Comandante
// ---------- narrador (voz do próprio aparelho) ----------
const Narrador = window.Narrador = (() => {
  const sint = window.speechSynthesis;
  let voz = null;
  const escolhe = () => {
    if (!sint) return;
    const vs = sint.getVoices();
    voz = vs.find(v => /pt[-_]BR/i.test(v.lang) && /natural|enhanced|premium|google/i.test(v.name)) || vs.find(v => /pt[-_]BR/i.test(v.lang)) || vs.find(v => /^pt/i.test(v.lang)) || null;
  };
  if (sint) { escolhe(); sint.addEventListener && sint.addEventListener('voiceschanged', escolhe); }
  return {
    destrava() { try { if (sint) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; sint.speak(u); } } catch (e) {} },
    fala(txt, aoComecar, aoTerminar, arquivo, soLegenda) {
      let acabou = false;
      const fim = () => { if (!acabou) { acabou = true; aoTerminar(); } };
      if (soLegenda) { aoComecar(); setTimeout(fim, 1200 + txt.length * 60); return; }
      // narração gravada (audio/narracao/cenaN.mp3) tem prioridade sobre a voz do aparelho
      if (arquivo && !M().mudo) {
        const a = new Audio(arquivo); let ok = false;
        a.addEventListener('playing', () => { if (!ok) { ok = true; aoComecar(); } });
        a.addEventListener('ended', fim);
        a.addEventListener('error', () => { if (!ok) { ok = true; Narrador.fala(txt, aoComecar, aoTerminar); } });
        Narrador._audio = a;
        a.play().catch(() => { if (!ok) { ok = true; Narrador.fala(txt, aoComecar, aoTerminar); } });
        return;
      }
      const semVoz = () => { aoComecar(); setTimeout(fim, 900 + txt.length * 62); };
      if (!sint || M().mudo || !voz) return semVoz();
      try {
        sint.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.voice = voz; u.lang = voz.lang; u.rate = .92; u.pitch = .85; u.volume = 1;
        let comecou = false;
        u.onstart = () => { comecou = true; aoComecar(); };
        u.onend = fim; u.onerror = () => { if (!comecou) aoComecar(); fim(); };
        sint.speak(u);
        // se a voz não começar em 1,5 s, segue só com legenda
        setTimeout(() => { if (!comecou) { sint.cancel(); semVoz(); } }, 1500);
        setTimeout(fim, 2500 + txt.length * 110);
      } catch (e) { semVoz(); }
    },
    para() { try { sint && sint.cancel(); if (Narrador._audio) Narrador._audio.pause(); } catch (e) {} }
  };
})();
const M = () => window.PVMusica || { inicia() {}, cena() {}, para() {}, alternaMudo() { return true; }, mudo: true };
function botaoSom(pai) {
  const b = document.createElement('button'); b.className = 'som';
  const atualiza = () => { b.textContent = M().mudo ? '🔈' : '🔊'; b.setAttribute('aria-label', M().mudo ? 'Ligar som' : 'Desligar som'); };
  b.onclick = (e) => { e.stopPropagation(); M().alternaMudo(); atualiza(); }; atualiza(); pai.appendChild(b); return b;
}
function abertura(fim, pedirToque) {
  if (pedirToque) {
    const tq = document.createElement('div'); tq.id = 'abertura'; tq.classList.add('toque');
    tq.innerHTML = `<div class="tq"><div class="tq-tit">Estação Semente</div><div class="tq-sub">Use fones para a melhor experiência</div><button class="btn">Toque para começar</button></div>`;
    app.appendChild(tq);
    tq.querySelector('button').onclick = () => { Narrador.destrava(); tq.remove(); abertura(fim, false); };
    return;
  }
  const ov = document.createElement('div'); ov.id = 'abertura';
  ov.innerHTML = `<div class="kbs">${KB.map(k => `<div class="kb" data-k="${k}"><div class="kbi">${k.startsWith('q-') ? `<img src="img/abertura/${k}-bg.webp" alt=""><img class="gif" src="img/abertura/${kbArq(k)}" alt="">` : `<img src="img/abertura/${k}.webp" alt="">`}</div></div>`).join("")}</div><div class="c3d"></div><canvas class="c2d"></canvas><div class="dlg"><div class="cmd"><div class="cmd-rosto"><img src="img/rosto-neutra.webp" alt="Comandante"></div><div class="cmd-nome">Comandante</div></div><div class="leg"></div></div><button class="pular">Pular ›</button><button class="btn aceitar">Aceitar convite</button>`;
  app.appendChild(ov);
  botaoSom(ov);
  let ctl = null;
  // ilustrações pintadas: se carregarem, substituem a versão 3D
  const usaImgs = true;
  if (usaImgs) { ov.querySelector('.c3d').style.display = 'none'; ov.querySelector('canvas.c2d').style.display = 'none'; }
  else if (window.PV3D) { try { ctl = window.PV3D.criaAbertura(ov.querySelector('.c3d')); ov.querySelector('canvas.c2d').style.display = 'none'; } catch (e) { ctl = null; } }
  if (!ctl) ov.querySelector('.c3d').style.display = 'none';
  // animação única em vídeo: as legendas e a narração seguem o tempo do vídeo
  const VIDEO_LEG = [0, 8, 31, 47, 53.5, 61.8, 67.5, 74.3, 81.5, 92, 95.7, 102, 106.5, 112.6, 119, 125.6];
  const vid = document.createElement('video');
  Object.assign(vid, { src: 'video/abertura.mp4?v=11', muted: M().mudo, playsInline: true, autoplay: true, preload: 'auto' });
  vid.setAttribute('playsinline', ''); vid.className = 'ab-video'; vid.volume = .8;
  { const bs = ov.querySelector('.som'); if (bs) { const oc = bs.onclick; bs.onclick = (e) => { oc(e); vid.muted = M().mudo; }; } }
  ov.querySelector('.kbs').style.display = 'none'; ov.insertBefore(vid, ov.firstChild);
  vid.play().catch(() => { vid.muted = true; vid.play().catch(() => {}); });
  vid.addEventListener('ended', () => setTimeout(terminarV, 1800));
  const kbs = [...ov.querySelectorAll('.kb')];
  const kbMostra = (k) => kbs.forEach(d => d.classList.toggle('on', d.dataset.k === k));
  const cv = ov.querySelector('canvas.c2d'), ctx = cv.getContext('2d'), leg = ov.querySelector('.leg');
  let W, H, dpr = Math.min(2, window.devicePixelRatio || 1);
  const ajusta = () => { W = ov.clientWidth; H = ov.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  ajusta(); window.addEventListener('resize', ajusta);
  // números aleatórios fixos (sem sorte: a cena é sempre igual)
  let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const estrelas = Array.from({ length: 140 }, () => [rnd(), rnd(), rnd() * 1.4 + .3]);
  const cinzas = Array.from({ length: 70 }, () => [rnd(), rnd(), rnd() * 2 + 1, rnd()]);
  const predios = Array.from({ length: 14 }, (_, i) => [i / 14, .18 + rnd() * .3, rnd()]);
  const conts = Array.from({ length: 7 }, () => [rnd() * 6.28, (rnd() - .5) * 1.4, .25 + rnd() * .35]);
  let cena = 0, t0 = performance.now(), vivo = true, falaFim = 0;
  const mostraLeg = () => {
    leg.classList.remove('on'); falaFim = 0;
    const i = cena;
    setTimeout(() => {
      if (!vivo || i !== cena) return;
      Narrador.fala(CENAS[i].t,
        () => { if (i === cena) { const tx = CENAS[i].t; let q = 0; leg.textContent = ''; clearInterval(leg._dg); leg._dg = setInterval(() => { if (i !== cena) { clearInterval(leg._dg); return; } leg.textContent = tx.slice(0, ++q); blip('cmd', tx[q - 1] || ''); if (q >= tx.length) clearInterval(leg._dg); }, 38); leg.classList.add('on'); ov.classList.add('falando'); const fi = ov.querySelector('.cmd-rosto img'); if (fi && CENAS[i].cara) fi.src = `img/rosto-${CENAS[i].cara}.webp`; } },
        () => { ov.classList.remove('falando'); if (i === cena) { falaFim = performance.now(); if (i < CENAS.length - 1) setTimeout(() => { if (i === cena) leg.classList.remove('on'); }, 700); } },
        `audio/narracao/cena${CENAS[i].aud}.mp3`, !AUD_GRAVADOS.includes(CENAS[i].aud));
    }, 500);
  };
  mostraLeg();
  const terminarV = () => terminar();
  const terminar = () => { if (!vivo) return; vivo = false; Narrador.para(); try { vid.pause(); } catch (e) {} M().inicia(); M().cena('calmo'); ov.style.transition = 'opacity .7s'; ov.style.opacity = 0; setTimeout(() => { if (ctl) ctl.dispose(); ov.remove(); fim(); }, 700); };
  ov.querySelector('.pular').onclick = terminar;
  ov.querySelector('.aceitar').onclick = terminar;
  const ceuEstrelado = (a) => { ctx.fillStyle = '#02050c'; ctx.fillRect(0, 0, W, H); for (const [x, y, r] of estrelas) { ctx.globalAlpha = a * (.4 + .6 * Math.abs(Math.sin(x * 50 + performance.now() / 900))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x * W, y * H, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
  const terra = (cx, cy, R, quente, rot) => {
    const g = ctx.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R);
    const mar = quente > .5 ? ['#3b6f8a', '#1c3a4f'] : ['#3aa0e0', '#0d3f73'];
    g.addColorStop(0, mar[0]); g.addColorStop(1, mar[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    for (const [lon, lat, s] of conts) {
      const x = Math.sin(lon + rot); if (Math.cos(lon + rot) < -.2) continue;
      const px = cx + x * R * .85, py = cy + lat * R * .7;
      const verde = quente > .5 ? `rgb(${150 + quente * 60},${120 - quente * 30},70)` : '#3f9a55';
      ctx.fillStyle = verde; ctx.beginPath(); ctx.ellipse(px, py, s * R * .55 * (1 - Math.abs(x) * .5), s * R * .4, lon, 0, 7); ctx.fill();
    }
    // nuvens e tempestades
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    const n = quente > .5 ? 4 : 2;
    for (let i = 0; i < n; i++) { const a = rot * 3 + i * 1.7; ctx.beginPath(); ctx.arc(cx + Math.cos(i * 2.3) * R * .45, cy + Math.sin(i * 1.9) * R * .45, R * (.08 + quente * .06), a, a + 4.2); ctx.stroke(); }
    if (quente > 0) { const h = ctx.createRadialGradient(cx, cy, R * .2, cx, cy, R); h.addColorStop(0, 'rgba(255,90,30,0)'); h.addColorStop(1, `rgba(255,90,30,${quente * .45})`); ctx.fillStyle = h; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); }
    ctx.restore();
    const at = ctx.createRadialGradient(cx, cy, R * .95, cx, cy, R * 1.12);
    at.addColorStop(0, quente > .5 ? 'rgba(255,140,80,.5)' : 'rgba(120,190,255,.5)'); at.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, 7); ctx.fill();
  };
  function quadro(agora) {
    if (!vivo) return;
    if (vid) {
      let i = 0; VIDEO_LEG.forEach((t, k) => { if (vid.currentTime >= t) i = k; });
      if (i !== cena) { cena = i; mostraLeg(); }
      requestAnimationFrame(quadro); return;
    }
    const dur = Math.max(CENAS[cena].min, 1500 + CENAS[cena].t.length * 75);
    let u = (agora - t0) / dur;
    const pronta = falaFim && agora - falaFim > 900 && agora - t0 > CENAS[cena].min;
    if ((pronta || agora - t0 > Math.max(11000, CENAS[cena].min + 1500)) && cena < CENAS.length - 1) { cena++; t0 = agora; u = 0; mostraLeg(); M().cena(cena); if (cena === CENAS.length - 1) setTimeout(() => { ov.querySelector('.aceitar').style.display = 'block'; }, 2500); }
    const tt = agora / 1000;
    if (usaImgs) {
      const uu = Math.min(1, u), seq = KB_CENA[cena], n = seq.length, ix = Math.min(n - 1, Math.floor(uu * n)), k = seq[ix];
      kbMostra(k);
      const d = kbs.find(x => x.dataset.k === k), m = KB_MOV[k] || [1.05, 1.15, 0, 0];
      const lu = n > 1 ? Math.min(1, uu * n - ix) : (cena === CENAS.length - 1 ? Math.min(1, (agora - t0) / 9000) : uu);
      const sc = m[0] + (m[1] - m[0]) * lu, tx = m[2] * lu, ty = m[3] * lu;
      if (d) { d.firstChild.style.transformOrigin = m[4] || ''; d.firstChild.style.transform = `translate(${tx}%, ${ty}%) scale(${sc})`; }
      ov.querySelector('.cmd').style.opacity = cena === CENAS.length - 1 ? 0 : 1;
      requestAnimationFrame(quadro); return;
    }
    if (ctl) { ctl.quadro(cena, Math.min(1, u), tt); requestAnimationFrame(quadro); return; }
    const R = Math.min(W, H) * .3;
    if (cena === 0) { ceuEstrelado(1); terra(W / 2, H * .42, R * (1 + u * .08), 0, tt * .15); }
    else if (cena === 1) { ceuEstrelado(1); terra(W / 2, H * .42, R * 1.08, u, tt * .15); }
    else if (cena === 2) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a1a10'); g.addColorStop(.6, '#e0632a'); g.addColorStop(1, '#f2a65a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,220,150,.8)'; ctx.beginPath(); ctx.arc(W * .7, H * .38, R * .5 * (1 + Math.sin(tt * 2) * .02), 0, 7); ctx.fill();
      for (const [x, h, r] of predios) { ctx.fillStyle = '#2a0f0a'; const bw = W / 14 + 2; ctx.fillRect(x * W, H * (.78 - h), bw, H * h + 2); ctx.fillStyle = 'rgba(255,200,90,.6)'; if (r > .5) ctx.fillRect(x * W + bw * .3, H * (.8 - h), 3, 3); }
      ctx.fillStyle = '#1a0806'; ctx.fillRect(0, H * .78, W, H);
      for (const c of cinzas) { const y = (c[1] + tt * .05 * c[2]) % 1, x = c[0] + Math.sin(tt + c[3] * 6) * .02; ctx.fillStyle = 'rgba(60,40,35,.7)'; ctx.fillRect(x * W, y * H, c[2], c[2]); }
      ctx.fillStyle = `rgba(255,120,40,${.08 + .05 * Math.sin(tt * 3)})`; ctx.fillRect(0, 0, W, H);
    }
    else if (cena === 3) {
      ctx.fillStyle = '#05080c'; ctx.fillRect(0, 0, W, H);
      const anos = Math.max(7, Math.round(30 - u * 30));
      ctx.fillStyle = '#ff6b4a'; ctx.font = `700 ${Math.round(R * .9)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(anos, W / 2, H * .38);
      ctx.fillStyle = '#fff'; ctx.font = `500 ${Math.round(R * .16)}px system-ui`; ctx.fillText(anos === 7 ? 'anos para sair daqui' : 'anos...', W / 2, H * .38 + R * .62);
    }
    else if (cena === 4) {
      ceuEstrelado(1);
      ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 1.35, H * .62, 0, 7); const gt = ctx.createLinearGradient(0, H * .7, 0, H); gt.addColorStop(0, '#4f7f9a'); gt.addColorStop(1, '#203845'); ctx.fillStyle = gt; ctx.fill(); ctx.restore();
      // estação montando
      const sx = W / 2, sy = H * .32, k = Math.min(1, u * 1.4);
      ctx.strokeStyle = '#c7d0d4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(sx, sy, R * .55, tt * .3, tt * .3 + 6.28 * k); ctx.stroke();
      ctx.fillStyle = '#e9eef0'; ctx.fillRect(sx - 10, sy - R * .55, 20, R * 1.1 * k);
      ctx.fillStyle = '#4c9be0'; if (k > .5) { ctx.fillRect(sx - R * .9, sy - 8, R * .3, 16); ctx.fillRect(sx + R * .6, sy - 8, R * .3, 16); }
      ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, 7); ctx.fill();
      // foguetes
      for (let i = 0; i < 3; i++) { const fu = (u * 1.3 + i * .33) % 1; const fx = W * (.3 + i * .2), fy = H * (.85 - fu * .5);
        ctx.strokeStyle = 'rgba(255,200,120,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + 40); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(fx, fy - 10); ctx.lineTo(fx - 4, fy + 4); ctx.lineTo(fx + 4, fy + 4); ctx.fill(); }
    }
    else {
      ceuEstrelado(.6);
      const cw = Math.min(W * .8, 320), ch = cw * .62, x = (W - cw) / 2, y = H * .2;
      ctx.fillStyle = 'rgba(127,224,210,.12)'; ctx.strokeStyle = 'rgba(127,224,210,.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 16); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(127,224,210,${.06 + .04 * Math.sin(tt * 3 + i)})`; ctx.fillRect(x, y + ((tt * 40 + i * ch / 6) % ch), cw, 2); }
      ctx.fillStyle = '#7fe0d2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 13px system-ui'; ctx.fillText('ESTAÇÃO SEMENTE', W / 2, y + 26);
      ctx.font = '600 18px system-ui'; ctx.fillStyle = '#fff'; ctx.fillText('Convite de formação', W / 2, y + ch * .45);
      ctx.font = '13px system-ui'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText('Pesquisador(a) em treinamento', W / 2, y + ch * .65);
    }
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

// ---------- carta de convocação e montagem do grupo ----------
const PROF = {
  pesq: { nome: 'Pesquisadores', um: 'Pesquisador(a)', ic: '🔬', txt: 'Fazem descobertas e cuidam do laboratório.', falta: 'Sem pesquisadores, as descobertas andam devagar.' },
  med: { nome: 'Médicos', um: 'Médico(a)', ic: '🩺', txt: 'Cuidam da saúde de todos.', falta: 'Sem médicos, doenças se espalham rápido.' },
  eng: { nome: 'Engenheiros', um: 'Engenheiro(a)', ic: '🔧', txt: 'Mantêm o reator e os módulos funcionando.', falta: 'Sem engenheiros, os módulos quebram.' },
  agr: { nome: 'Agricultores', um: 'Agricultor(a)', ic: '🌱', txt: 'Plantam a comida na estufa.', falta: 'Sem agricultores, falta comida.' }
};
const VAGAS = 12;
// posto de trabalho de cada profissão (o líder trabalha no seu; os outros ficam com os heróis)
const POSTO = {
  pesq: { mod: 'laboratorio', nome: 'laboratório', no: 'no laboratório', heroi: 'lia' },
  med: { mod: 'enfermaria', nome: 'enfermaria', no: 'na enfermaria', heroi: 'tome' },
  eng: { mod: 'oficina', nome: 'oficina', no: 'na oficina', heroi: 'jaci' },
  agr: { mod: 'estufa', nome: 'estufa', no: 'na estufa', heroi: 'damiao' }
};
const meuPosto = () => POSTO[J.profissao] || POSTO.pesq;
const MOD2K = { laboratorio: 'pesq', enfermaria: 'med', oficina: 'eng', estufa: 'agr' };
const descansaAte = k => { const t = (J.turnos || {})[k] ?? (k === (J.profissao || 'pesq') ? J.turnoT : 0); return (t || 0) + TURNO; };
const ehCientista = () => !J.profissao || J.profissao === 'pesq';
function carta(fim) {
  const ov = document.createElement('div'); ov.id = 'carta-conv'; ov.className = 'cv';
  ov.innerHTML = `<div class="cv-cmd"><img src="img/carta/comandante.webp" alt="Comandante"></div>
    <div class="cv-env"><img src="img/carta/envelope.webp" alt=""></div>
    <div class="cv-papel"><img src="img/carta/aberta.webp" alt=""><div class="cv-txt">
      <h3>PROJETO ESTAÇÃO SEMENTE</h3><small>Convocação oficial · 2087</small>
      <p>A humanidade enfrenta seu maior desafio. Precisamos de pessoas dispostas a preservar a vida, proteger nossa biodiversidade e construir um futuro além da Terra.</p>
      <p><b>Você foi selecionado para integrar essa missão.</b> Escolha as ${VAGAS} pessoas que vão com você para o seu novo distrito.</p>
      <p>Não posso prometer que será fácil. Mas posso garantir que sua participação fará a diferença.</p>
      <p class="cv-frase">O futuro começa com uma semente.</p>
      <p class="ass">Comandante da Estação Semente</p></div></div>
    <button class="cv-btn abrir"><img src="img/carta/btn-abrir.webp" alt="Abrir carta"></button>
    <button class="cv-btn aceitar"><img src="img/carta/btn-aceitar.webp" alt="Aceitar convite"></button>`;
  app.appendChild(ov); botaoSom(ov);
  requestAnimationFrame(() => ov.classList.add('e1'));
  ov.querySelector('.abrir').onclick = () => {
    ov.classList.add('e2');
    setTimeout(() => ov.classList.add('e3'), 900);
    setTimeout(() => ov.classList.add('e4'), 1900);
    try { somConquista(); } catch (e) {}
  };
  ov.querySelector('.aceitar').onclick = () => { ov.classList.add('sai'); setTimeout(() => { ov.remove(); montaGrupo(fim); }, 500); };
}
function montaGrupo(fim) {
  if (!J.grupo) J.grupo = { pesq: 3, med: 3, eng: 3, agr: 3 };
  const ov = document.createElement('div'); ov.id = 'grupo';
  app.appendChild(ov); botaoSom(ov);
  const total = () => Object.values(J.grupo).reduce((a, b) => a + b, 0);
  const desenha = () => {
    const t = total();
    ov.innerHTML = `<img class="g-foto" src="img/grupo.webp" alt="Sua equipe"><div class="g-tit">Quem vai com você?</div><div class="g-sub">Vagas usadas: <b>${t}/${VAGAS}</b></div>
    <div class="g-lista">${Object.entries(PROF).map(([k, p]) => `<div class="g-card${J.grupo[k] === 0 ? ' zero' : ''}">
      <div class="g-ic"><img src="img/sobrev/${k}1.webp" alt=""></div><div class="g-inf"><b>${p.nome}</b><span>${J.grupo[k] === 0 ? p.falta : p.txt}</span>
      <div class="g-gente">${'<i></i>'.repeat(J.grupo[k])}</div></div>
      <div class="g-pass"><button data-k="${k}" data-d="-1">−</button><em>${J.grupo[k]}</em><button data-k="${k}" data-d="1">+</button></div></div>`).join('')}</div>
    <button class="btn g-ok"${t === VAGAS ? '' : ' disabled'}>${t === VAGAS ? 'Partir para a estação' : `Faltam ${VAGAS - t} vagas`}</button>`;
    ov.querySelectorAll('.g-pass button').forEach(b => b.onclick = () => {
      const k = b.dataset.k, d = +b.dataset.d;
      if (d > 0 && total() >= VAGAS) return;
      J.grupo[k] = Math.max(0, J.grupo[k] + d); salvaJ(); desenha();
    });
    const ok = ov.querySelector('.g-ok');
    ok.onclick = () => { if (total() !== VAGAS) return; J.sobreviventes = VAGAS; salvaJ(); ov.style.transition = 'opacity .5s'; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 500); };
  };
  desenha();
}

// ---------- prólogo: a chegada (cenas pintadas + reator em gravidade zero) ----------
const PROLOGO = [
  ['prologo-1-embarque', 'Terra, 2087. Você e as 12 pessoas que escolheu embarcam na nave de resgate, levando só o essencial.'],
  ['prologo-2-estacao', 'Horas depois, ela aparece: a Estação Semente, girando em órbita, com seus espelhos abertos como pétalas.'],
  ['prologo-3-porto', 'No porto, no eixo da estação, quase não há gravidade. Lá está o biodomo do seu distrito: escuro, esperando por vocês.'],
  ['prologo-4-travessia', 'Com o reator ligado, o hidrogênio alimenta os propulsores. O domo atravessa o oco da estação, onde o mundo curva para cima.'],
  ['prologo-5-descida', 'Devagar, ele desce por um vale de luz até um terreno degradado. O peso volta aos poucos. Este é o seu distrito.']];
function cenasPrologo(ini, fimI, fim) {
  const ov = document.createElement('div'); ov.id = 'prologo';
  ov.style.cssText = 'position:absolute;inset:0;z-index:100;background:#000;overflow:hidden';
  ov.innerHTML = `<style>#prologo .pi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1s ease,transform 9s linear;transform:scale(1.02)}#prologo .pi.on{opacity:1;transform:scale(1.12)}
    #prologo .pt{position:absolute;left:14px;right:14px;bottom:7%;background:rgba(5,12,20,.72);border:1px solid rgba(127,224,210,.35);border-radius:16px;padding:14px 16px 22px;color:#fff;font-size:16px;line-height:1.45;min-height:70px}
    #prologo .pt i{position:absolute;right:14px;bottom:6px;font-style:normal;opacity:.7;font-size:12px}
    #prologo .pp{position:absolute;top:14px;right:14px;z-index:2;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;padding:7px 14px;font-size:13px}</style>
    <button class="pp">Pular ⏭</button><div class="pt"><span></span><i>toque para continuar ▼</i></div>`;
  app.appendChild(ov); botaoSom(ov);
  const txt = ov.querySelector('.pt span'); let i = ini - 1, tm = null, digitando = false, cur = null;
  const fecha = () => { clearInterval(tm); ov.style.transition = 'opacity .6s'; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 600); };
  const mostra = () => { i++; if (i > fimI) return fecha();
    const [img, t] = PROLOGO[i], im = document.createElement('img'); im.className = 'pi'; im.src = `img/prologo/${img}.webp`; im.alt = '';
    ov.insertBefore(im, ov.querySelector('.pp')); const ant = cur; cur = im; requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('on'))); if (ant) setTimeout(() => ant.remove(), 1200);
    let k = 0; txt.textContent = ''; digitando = true; clearInterval(tm);
    tm = setInterval(() => { txt.textContent = t.slice(0, ++k); blip('cmd', t[k - 1] || ''); if (k >= t.length) { clearInterval(tm); digitando = false; } }, 28); };
  ov.onclick = e => { if (e.target.classList.contains('pp')) return fecha(); if (digitando) { clearInterval(tm); txt.textContent = PROLOGO[i][1]; digitando = false; return; } mostra(); };
  mostra();
}
// minijogo: religar o reator do domo em gravidade zero (o domo ainda está acoplado no porto)
function reatorZeroG(fim) {
  const ov = document.createElement('div'); ov.id = 'zerog';
  ov.style.cssText = 'position:absolute;inset:0;z-index:100;background:#05070d;overflow:hidden;touch-action:none';
  ov.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>
    <div class="zg-top" style="position:absolute;top:10px;left:58px;right:10px;background:rgba(5,12,20,.78);border:1px solid rgba(127,224,210,.35);border-radius:14px;padding:10px 12px;color:#fff;font-size:14px;line-height:1.4"></div>
    <button class="zg-pula" style="position:absolute;bottom:14px;right:14px;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;padding:7px 14px;font-size:13px">Pular ⏭</button>`;
  app.appendChild(ov); botaoSom(ov);
  const cv = ov.querySelector('canvas'), cx = cv.getContext('2d'), topo = ov.querySelector('.zg-top');
  const IM = {}; ['fundo-off', 'fundo-on', 'engenheiro-f-esticado', 'engenheiro-f-encolhido', 'engenheiro-m-esticado', 'engenheiro-m-encolhido', 'chave', 'parafuso', 'painel', 'agua-flutuante'].forEach(n => { IM[n] = new Image(); IM[n].src = `img/zerog/${n}.webp`; });
  const W = 1080, H = 1920, CORE = { x: 540, y: 800, r: 150 }, AREA = { x0: 110, x1: 970, y0: 560, y1: 1720 };   // y0 abaixo da caixa de instruções, para ninguém sumir atrás dela
  let esc = 1, ox = 0, oy = 0; const ajusta = () => { const r = ov.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; esc = Math.max(r.width / W, r.height / H) * dpr; ox = (cv.width - W * esc) / 2; oy = (cv.height - H * esc) / 2; }; ajusta(); addEventListener('resize', ajusta);
  const engs = [{ k: 'engenheiro-f', x: 280, y: 1280, vx: 0, vy: 0, carga: 0, rot: -.2 }, { k: 'engenheiro-m', x: 800, y: 1220, vx: 0, vy: 0, carga: 0, rot: .25 }]; let sel = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pecas = [['chave', 170], ['parafuso', 130], ['painel', 255]].map(([k, t], i) => ({ k, t, x: [230, 850, 560][i], y: [700, 760, 1560][i], vx: rnd(-14, 14), vy: rnd(-14, 14), rot: rnd(0, 6), vr: rnd(-.6, .6), pego: false }));
  const bolhas = [0, 1, 2].map(i => ({ x: [180, 900, 300][i], y: [1050, 900, 1650][i], vx: rnd(-18, 18), vy: rnd(-18, 18), t: rnd(0, 6), vivo: true }));
  let entregues = 0, faisca = 0, aviso = '', avisoT = 0, ligado = false, fimT = 0, ult = performance.now(), parado = false;
  const msg = () => { const car = engs.some(g => g.carga); topo.innerHTML = ligado ? '⚡ <b>Reator ligado!</b>' : `<b>Religar o reator · ${entregues}/3 peças</b><br>${car ? 'Peça na mão! <b>Toque no reator</b> para entregar.' : '<b>Toque numa peça</b> flutuando: o engenheiro voa até ela.'}${aviso ? `<br><span style="color:#ffb86b">${aviso}</span>` : ''}`; };
  const paraW = p => { let bateu = false; if (p.x < AREA.x0) { p.x = AREA.x0; bateu = true; } if (p.x > AREA.x1) { p.x = AREA.x1; bateu = true; } if (p.y < AREA.y0) { p.y = AREA.y0; bateu = true; } if (p.y > AREA.y1) { p.y = AREA.y1; bateu = true; } return bateu; };
  const ponto = e => { const r = cv.getBoundingClientRect(), dpr = cv.width / r.width; return [((e.clientX - r.left) * dpr - ox) / esc, ((e.clientY - r.top) * dpr - oy) / esc]; };
  cv.addEventListener('pointerdown', e => { if (ligado) return; const [x, y] = ponto(e);
    const i = engs.findIndex(g => Math.hypot(g.x - x, g.y - y) < 130); if (i >= 0) { sel = i; blip('robo', 'a'); return; }
    // quem vai: quem carrega peça vai ao reator; senão o escolhido, ou o outro se o escolhido já estiver voando
    const noReator = Math.hypot(CORE.x - x, CORE.y - y) < CORE.r + 90, parado2 = g => Math.hypot(g.vx, g.vy) < 5;
    let g = noReator ? (engs.find(q => q.carga && parado2(q)) || engs.find(q => q.carga) || engs[sel]) : (parado2(engs[sel]) ? engs[sel] : engs.find(parado2) || engs[sel]); sel = engs.indexOf(g);
    const dx = x - g.x, dy = y - g.y, L = Math.hypot(dx, dy) || 1; g.vx = dx / L * 300; g.vy = dy / L * 300; g.rot = Math.atan2(dy, dx) * .25; blip('robo', 'o'); });
  const desenha = (n, x, y, t, rot = 0, a = 1) => { const im = IM[n]; if (!im.complete) return; cx.save(); cx.globalAlpha = a; cx.translate(ox + x * esc, oy + y * esc); cx.rotate(rot); cx.drawImage(im, -t / 2 * esc, -t / 2 * esc, t * esc, t * esc); cx.restore(); };
  const passo = agora => { if (parado) return; const dt = Math.min(.05, (agora - ult) / 1000); ult = agora; const tt = agora / 1000;
    for (const g of engs) { g.x += g.vx * dt; g.y += g.vy * dt; if (paraW(g)) { g.vx = g.vy = 0; }
      for (const p of pecas) if (!p.pego && Math.hypot(p.x - g.x, p.y - g.y) < 130) { p.pego = true; g.carga++; g.vx *= .15; g.vy *= .15; blip('robo', 'i'); msg(); }
      for (const b of bolhas) if (b.vivo && Math.hypot(b.x - g.x, b.y - g.y) < 110) { b.vivo = false; b.t = tt + 6; aviso = 'Bolha capturada! Água solta perto dos circuitos é perigo.'; avisoT = 2.5; msg(); }
      if (g.carga && Math.hypot(CORE.x - g.x, CORE.y - g.y) < CORE.r + 60) { entregues += g.carga; g.carga = 0; somConquista(); aviso = ''; msg(); g.vx = g.vy = 0; } }
    for (const p of pecas) if (!p.pego) { p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.x < AREA.x0 || p.x > AREA.x1) p.vx *= -1; if (p.y < AREA.y0 || p.y > AREA.y1) p.vy *= -1; paraW(p); }
    for (const b of bolhas) { if (!b.vivo) { if (tt > b.t) { b.vivo = true; b.x = Math.random() < .5 ? AREA.x0 + 20 : AREA.x1 - 20; b.y = rnd(AREA.y0 + 200, AREA.y1); } continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < AREA.x0 || b.x > AREA.x1) b.vx *= -1; if (b.y < AREA.y0 || b.y > AREA.y1) b.vy *= -1; paraW(b);
      if (!ligado && Math.hypot(b.x - CORE.x, b.y - CORE.y) < CORE.r) { faisca = .5; b.vx = (b.x - CORE.x) * .6; b.vy = (b.y - CORE.y) * .6; aviso = '⚡ Curto! A água encostou nos circuitos. Capture as bolhas com um engenheiro.'; avisoT = 3; msg(); } }
    if (avisoT > 0 && (avisoT -= dt) <= 0) { aviso = ''; msg(); }
    if (!ligado && entregues >= 3) { ligado = true; fimT = tt; somConquista(true); msg(); }
    cx.fillStyle = '#05070d'; cx.fillRect(0, 0, cv.width, cv.height);
    desenha(ligado ? 'fundo-on' : 'fundo-off', W / 2, H / 2, 0); { const im = IM[ligado ? 'fundo-on' : 'fundo-off']; if (im.complete) cx.drawImage(im, ox, oy, W * esc, H * esc); }
    if (ligado) { cx.save(); cx.globalAlpha = .25 + .15 * Math.sin(tt * 4); cx.fillStyle = '#7fe8ff'; cx.beginPath(); cx.arc(ox + CORE.x * esc, oy + (CORE.y - 40) * esc, 230 * esc, 0, 7); cx.fill(); cx.restore(); }
    if (faisca > 0) { faisca -= dt; cx.save(); cx.globalAlpha = Math.max(0, faisca) * 1.4; cx.strokeStyle = '#ffe36a'; cx.lineWidth = 6 * esc; for (let k = 0; k < 6; k++) { const a = Math.random() * 7; cx.beginPath(); cx.moveTo(ox + CORE.x * esc, oy + CORE.y * esc); cx.lineTo(ox + (CORE.x + Math.cos(a) * 200) * esc, oy + (CORE.y + Math.sin(a) * 200) * esc); cx.stroke(); } cx.restore(); }
    for (const p of pecas) if (!p.pego) desenha(p.k, p.x, p.y + 8 * Math.sin(tt * 1.5 + p.rot), p.t, p.rot);
    for (const b of bolhas) if (b.vivo) desenha('agua-flutuante', b.x, b.y + 10 * Math.sin(tt * 2 + b.x), 150, 0, .9);
    engs.forEach((g, i) => { const mov = Math.hypot(g.vx, g.vy) > 5; if (i === sel && !ligado) { cx.save(); cx.strokeStyle = 'rgba(127,224,210,.9)'; cx.lineWidth = 5 * esc; cx.setLineDash([12 * esc, 10 * esc]); cx.beginPath(); cx.arc(ox + g.x * esc, oy + g.y * esc, 120 * esc, 0, 7); cx.stroke(); cx.restore(); }
      desenha(`${g.k}-${mov ? 'esticado' : 'encolhido'}`, g.x, g.y + (mov ? 0 : 6 * Math.sin(tt * 1.3 + i)), 330, g.rot + (mov ? 0 : .08 * Math.sin(tt + i)));
      if (g.carga && !ligado) { cx.save(); cx.strokeStyle = 'rgba(255,215,106,.85)'; cx.lineWidth = 6 * esc; cx.setLineDash([18 * esc, 14 * esc]); cx.lineDashOffset = -tt * 60 * esc; cx.beginPath(); cx.moveTo(ox + g.x * esc, oy + g.y * esc); cx.lineTo(ox + CORE.x * esc, oy + CORE.y * esc); cx.stroke(); cx.restore(); }
      if (g.carga) { cx.save(); cx.fillStyle = '#ffd76a'; cx.font = `${44 * esc}px sans-serif`; cx.textAlign = 'center'; cx.fillText('🔧'.repeat(g.carga), ox + g.x * esc, oy + (g.y - 150) * esc); cx.restore(); } });
    if (!ligado && !engs.some(g => g.carga)) { const livres = pecas.filter(p => !p.pego); if (livres.length) { const g = engs[sel], p = livres.reduce((a, b) => Math.hypot(a.x - g.x, a.y - g.y) < Math.hypot(b.x - g.x, b.y - g.y) ? a : b); cx.save(); cx.strokeStyle = 'rgba(255,226,140,' + (.5 + .4 * Math.sin(tt * 5)) + ')'; cx.lineWidth = 6 * esc; cx.beginPath(); cx.arc(ox + p.x * esc, oy + p.y * esc, (p.t * .6 + 10 * Math.sin(tt * 5)) * esc, 0, 7); cx.stroke(); cx.restore(); } }
    if (engs.some(g => g.carga) && !ligado) { cx.save(); cx.strokeStyle = 'rgba(255,226,140,' + (.5 + .4 * Math.sin(tt * 5)) + ')'; cx.lineWidth = 8 * esc; cx.beginPath(); cx.arc(ox + CORE.x * esc, oy + CORE.y * esc, (CORE.r + 40 + 12 * Math.sin(tt * 5)) * esc, 0, 7); cx.stroke(); cx.restore(); }
    if (ligado && tt - fimT > 1.6) { parado = true; return termina(true); }
    requestAnimationFrame(passo); };
  const termina = () => { parado = true; removeEventListener('resize', ajusta);
    dialogo('robo', 'Reator ligado! A energia dele faz a eletrólise da água: o oxigênio vai para o ar que a gente respira, e o hidrogênio vira combustível para os propulsores do domo. Agora podemos descer até o nosso lote!', () => { ov.style.transition = 'opacity .6s'; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 600); }); };
  ov.querySelector('.zg-pula').onclick = () => { if (!parado) { parado = true; termina(); } };
  msg(); requestAnimationFrame(passo);
}

// ---------- conversa ----------
const PERGUNTAS = [
  { q: 'Quando você chega num lugar novo, o que faz primeiro?', o: [['Observo tudo e anoto', 'nat'], ['Penso no que dá para resolver ali', 'apl'], ['Imagino como poderia mudar o lugar', 'int'], ['Monto um modelo na cabeça e faço previsões', 'comp']] },
  { q: 'Com a crise, o que é mais urgente?', o: [['Entender a vida antes de mexer em qualquer coisa', 'nat'], ['Criar tecnologia que salve pessoas agora', 'apl'], ['Transformar outro mundo num lar', 'int'], ['Prever o futuro antes de arriscar', 'comp']] },
  { q: 'No seu laboratório dos sonhos tem...', o: [['Uma janela para a natureza e cadernos de campo', 'nat'], ['Uma bancada cheia de protótipos', 'apl'], ['Uma estufa para criar ecossistemas', 'int'], ['Muitos computadores rodando simulações', 'comp']] }
];
const CORES = ['#2f8f83', '#3fb8a8', '#4c9be0', '#3557c9', '#7a5fe0', '#b05fd0', '#e05fa8', '#d0574d', '#e0703a', '#e0a93a', '#8bc34a', '#4b5a63'];
function conversa(fim) {   // escolha rápida da forma da Faísca (sem perguntas e respostas: o resto se aprende jogando)
  const ov = document.createElement('div'); ov.id = 'conversa'; ov.className = 'escolha';
  ov.innerHTML = `<div class="palco"></div><div class="caixa"><div class="es-tit">Seu assistente</div><div class="es-sub">Como a Faísca vai aparecer no seu distrito?</div><div class="ops"></div></div>`;
  app.appendChild(ov); botaoSom(ov);
  const palco = ov.querySelector('.palco'), ops = ov.querySelector('.ops');
  const desenhaRobo = () => { if (J.modelo === 'capivara') palco.innerHTML = '<video src="img/faisca-capivara-oi.mp4" autoplay loop muted playsinline style="height:88%;max-width:86%;border-radius:24px"></video>'; else palco.innerHTML = robo(J.cor); };
  desenhaRobo();
  ops.innerHTML = escolheModelo() + '<button class="btn mm-ok">Pronto!</button>'; ligaModelos(ops, desenhaRobo);
  ops.querySelector('.mm-ok').onclick = () => { J.profissao = J.profissao || 'agr'; salvaJ(); hud(); M().para(2.5); ov.style.transition = 'opacity .5s'; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 500); };
}

// ---------- vozinha (blips) ----------
let blipCtx = null, blipUlt = 0;
// fanfarra curta de conquista (obra pronta, nível novo, recompensa)
function somConquista(forte) {
  if (!sfxLigado()) return;
  try {
    blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (blipCtx.state === 'suspended') blipCtx.resume();
    const t0 = blipCtx.currentTime + .02, notas = forte ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [659.25, 783.99, 1046.5];
    notas.forEach((f, i) => {
      const t = t0 + i * .09, o = blipCtx.createOscillator(), o2 = blipCtx.createOscillator(), g = blipCtx.createGain();
      o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + (i === notas.length - 1 ? .9 : .3));
      o.connect(g); o2.connect(g); g.connect(blipCtx.destination); o.start(t); o2.start(t); o.stop(t + 1); o2.stop(t + 1);
    });
  } catch (e) {}
}
function blip(quem, ch) {
  if (!sfxLigado() || !ch.trim() || /[.,!?…]/.test(ch)) return;
  const agora = performance.now(); if (agora - blipUlt < 55) return; blipUlt = agora;
  try {
    blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (blipCtx.state === 'suspended') blipCtx.resume();
    const t = blipCtx.currentTime, o = blipCtx.createOscillator(), g = blipCtx.createGain();
    const robo_ = quem === 'robo', base = { cmd: 190, tome: 150, damiao: 170, jaci: 300, lia: 340 }[quem] || 620, varia = (ch.toLowerCase().charCodeAt(0) % 7) * (robo_ ? 40 : 10);
    o.type = robo_ ? 'square' : 'triangle'; o.frequency.setValueAtTime(base + varia, t);
    if (robo_) o.frequency.exponentialRampToValueAtTime((base + varia) * 1.25, t + .05);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(robo_ ? .05 : .11, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + .07);
    o.connect(g); g.connect(blipCtx.destination); o.start(t); o.stop(t + .08);
  } catch (e) {}
}
// patinha do robô para apontar onde tocar
function pataSVG() {
  return `<svg viewBox="0 0 60 70" width="54" height="63"><g stroke="#26363c" stroke-width="2.5">
  <rect x="18" y="38" width="24" height="30" rx="10" fill="${J.cor}"/>
  <ellipse cx="30" cy="30" rx="17" ry="15" fill="#e9eef0"/>
  <ellipse cx="13" cy="16" rx="6" ry="7" fill="#e9eef0"/><ellipse cx="24" cy="8" rx="6" ry="7" fill="#e9eef0"/><ellipse cx="36" cy="8" rx="6" ry="7" fill="#e9eef0"/><ellipse cx="47" cy="16" rx="6" ry="7" fill="#e9eef0"/></g>
  <ellipse cx="30" cy="31" rx="8" ry="6" fill="#ff8fb0"/><circle cx="13" cy="16" r="2.6" fill="#ff8fb0"/><circle cx="24" cy="8" r="2.6" fill="#ff8fb0"/><circle cx="36" cy="8" r="2.6" fill="#ff8fb0"/><circle cx="47" cy="16" r="2.6" fill="#ff8fb0"/></svg>`;
}

// carregar aos poucos: retratos dos heróis e da Comandante baixam quando o aparelho estiver livre
const ociosoPV = fn => setTimeout(() => (window.requestIdleCallback || (f => f()))(fn), 6000);
ociosoPV(() => { ['lia','tome','jaci','damiao','iara'].forEach(h => { new Image().src = `img/heroi-${h}.webp?v=2`; }); ['neutra','preocupada','brava','surpresa','determinada','orgulhosa','desconfiada'].forEach(e => { new Image().src = `img/rosto-${e}.webp`; new Image().src = `img/comandante-${e}.webp`; }); });
// ---------- heróis: liberados ao religar módulos ----------
const HEROIS = {
  lia: { nome: 'Lia Moraes', prof: 'Pesquisadora', mod: 'laboratorio', modNome: 'Laboratório', hab: 'Descobertas 20% mais rápidas', fala: 'Laboratório ligado! Mal posso esperar para descobrir o que vive lá fora.' },
  jaci: { nome: 'Jaci Arruda', prof: 'Engenheira', mod: 'oficina', modNome: 'Oficina', hab: 'Religa módulos 30% mais rápido', fala: 'Oficina funcionando! Agora nada fica quebrado por muito tempo.' },
  tome: { nome: 'Dr. Tomé Siqueira', prof: 'Médico', mod: 'enfermaria', modNome: 'Enfermaria', hab: 'A saúde da equipe cai mais devagar', fala: 'Enfermaria pronta. Ninguém fica para trás enquanto eu estiver aqui.' },
  damiao: { nome: 'Seu Damião', prof: 'Agricultor', mod: 'estufa', modNome: 'Estufa', hab: 'A estufa produz mais comida', fala: 'Terra boa, água e paciência. A estufa vai dar fruto, pode confiar.' },
  iara: { nome: 'Iara Lins', prof: 'Piloto', mod: 'hangar', modNome: 'Hangar', hab: 'Voo rasante: drones 20% mais fortes na exploração', fala: 'Prometo: nenhum drone fica para trás. Nem nenhum bichinho.' },
  bento: { nome: 'Bento Nascimento', prof: 'Cozinheiro', mod: 'refeitorio', modNome: 'Refeitório', rar: 'R', hab: 'Cozinha eficiente: o refeitório economiza ainda mais comida', fala: 'Panela no fogo e mesa posta! Aqui ninguém come sozinho.' },
  cida: { nome: 'Cida', prof: 'Psicóloga', mod: 'escuta', modNome: 'Sala de Escuta', hab: 'A turma se recupera mais rápido dos sustos', fala: 'Pode entrar, a porta está sempre aberta. Aceita um chazinho?' }
};
Object.values(HEROIS).forEach(H => { H.rar = H.rar || 'SR'; });
// ---------- pistas: cada herói é descoberto juntando pistas (no lugar dos fragmentos) ----------
const PISTA_META = { R: 5, SR: 12, SSR: 30 };
const PISTAH = {
  lia: ['Um caderno de campo molhado, cheio de desenhos de bactérias, esquecido na bancada.', 'Um tubo de água de rio com uma etiqueta: "Belém, igarapé, coleta nº 1".', 'Alguém deixou um bilhete no microscópio: "não mexam no foco, estou quase lá!".', 'Um par de botas de borracha com lama da Amazônia ainda seca na sola.'],
  tome: ['Um estetoscópio antigo, gasto de tanto uso, pendurado na porta da enfermaria.', 'Um caderno com nomes escritos à mão, página após página.', 'Um cheiro de café forte e um recado: "bebeu água hoje?".', 'Uma foto de um posto de saúde em Salvador, com uma fila ao amanhecer.'],
  jaci: ['Uma chave inglesa com um nome gravado: "Dona Lurdes".', 'Um motor de drone desmontado com perfeição sobre a mesa.', 'Marcas de graxa em forma de mão no painel do reator.', 'Um grampo de cabelo torto enfiado num cano consertado.'],
  damiao: ['Um saquinho de sementes de feijão com a letra caprichada: "da família".', 'Uma muda que cresce mais forte que as outras, como se alguém conversasse com ela.', 'Um chapéu de palha pendurado na estufa.', 'Um regador remendado com fita, ainda úmido.'],
  iara: ['Um mapa de rotas aéreas com rios da Amazônia marcados a caneta.', 'Um drone que voltou sozinho, com um adesivo de coração.', 'Um casaco de piloto com o cheiro de combustível.', 'Uma gravação no rádio: "aqui é a Iara, alguém na escuta?".'],
  bento: ['Um avental dobrado com uma estrela bordada no bolso.', 'Cheiro de feijão temperado vindo do terraço.', 'Um caderno de receitas: "comida de órbita, mas com gosto de casa".', 'Um banco a mais em cada mesa, como quem espera mais gente.'],
  cida: ['Uma caneca de chá ainda morna na sala vazia.', 'Duas poltronas viradas uma para a outra, como quem espera alguém para conversar.', 'Um caderno com uma frase na capa: "cada um no seu tempo".', 'Moradores comentam baixinho sobre "a senhora do casaco lilás" que sempre tem uma palavra boa.']
};
const metaPista = h => PISTA_META[HEROIS[h].rar] || 12;
const pistasDe = h => (J.pistas || {})[h] || 0;
function ganhaPista(h, n = 1, silencio) {
  if (!HEROIS[h] || (J.herois || []).includes(h) || J.fase !== 'fim1') return;
  J.pistas = J.pistas || {}; const antes = pistasDe(h), meta = metaPista(h);
  J.pistas[h] = Math.min(meta, antes + n); salvaJ();
  const L = PISTAH[h] || [], fase = q => Math.floor(q / meta * L.length);
  if (J.pistas[h] >= meta) {
    if ((J.mods || []).includes(HEROIS[h].mod)) setTimeout(() => revelaHeroi(h), 1200);
    else if (!silencio) aviso(`🔍 Todas as pistas de ${HEROIS[h].nome}! Construa: ${HEROIS[h].modNome}`);
  } else if (!silencio) {
    if (fase(J.pistas[h]) > fase(antes) || antes === 0) setTimeout(() => aviso(`🔍 Nova pista (${J.pistas[h]}/${meta}): ${L[Math.min(L.length - 1, fase(J.pistas[h]))]}`), 900);
    else aviso(`🔍 +${n} pista de um herói misterioso (${J.pistas[h]}/${meta})`);
  }
}
const HEROI_DO = mod => Object.keys(HEROIS).find(k => HEROIS[k].mod === mod);
function revelaHeroi(h, depois) {
  const H = HEROIS[h]; J.herois = J.herois || []; if (!J.herois.includes(h)) J.herois.push(h); salvaJ();
  document.querySelectorAll('.hw-sh,.pq-ov,.ob-ov,.ta-ov,#painel-herois,#predio').forEach(x => x.remove());   // a comemoração não abre por cima de outro painel
  const ov = document.createElement('div'); ov.id = 'revela';
  ov.innerHTML = `<div class="rv-raios"></div><div class="rv-tag">NOVO HERÓI!</div><img class="rv-img" src="img/heroi-${h}${(FICHA[h] || {}).anim ? '-anim.webp' : '.webp?v=2'}" alt="${H.nome}">
    <div class="rv-card"><b>${H.nome}</b><span>${H.prof}</span><div class="rv-hab">⭐ ${H.hab}</div><button class="btn">Recrutar</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  ganha(40, 10);
  ov.querySelector('button').onclick = () => { ov.remove(); dialogo(h, H.fala, depois); };
}
function painelHerois() {
  J.herois = J.herois || [];
  const ov = document.createElement('div'); ov.id = 'painel-herois';
  ov.innerHTML = `<div class="ph-tit">Heróis do distrito</div><div class="ph-grade">${Object.entries(HEROIS).map(([k, H]) => {
    const tem = J.herois.includes(k);
    const q = pistasDe(k), m = metaPista(k);
    return `<div class="ph-c${tem ? '' : ' bloq'}" data-h="${k}"><i class="ph-r r-${H.rar}">${H.rar}</i><img src="img/heroi-${k}.webp?v=2" alt=""><b>${tem ? H.nome : '???'}</b><span>${tem ? H.prof + ' · ' + H.hab : `🔍 Pistas ${q}/${m}`}</span>${tem ? '' : `<div class="ph-bar"><i style="width:${100 * q / m}%"></i></div>`}</div>`;
  }).join('')}</div><button class="btn claro">Fechar</button>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('button').onclick = () => ov.remove();
  ov.querySelectorAll('.ph-c:not(.bloq)').forEach(c => c.onclick = () => fichaHeroi(c.dataset.h));
  ov.querySelectorAll('.ph-c.bloq').forEach(c => c.onclick = () => dossie(c.dataset.h));
}
function dossie(h) {
  const H = HEROIS[h], L = PISTAH[h] || [], q = pistasDe(h), m = metaPista(h), vistas = q ? Math.min(L.length, Math.floor(q / m * L.length) + 1) : 0;
  const ov = document.createElement('div'); ov.id = 'dossie';
  ov.innerHTML = `<div class="ds-c"><div class="ds-t"><img class="ic" src="img/ic/pista.webp" alt=""> Dossiê: herói misterioso <i class="ph-r r-${H.rar}">${H.rar}</i></div>
    <div class="ds-bar"><i style="width:${100 * q / m}%"></i><span>${q}/${m} pistas</span></div>
    ${L.map((t, i) => i < vistas ? `<p>📌 ${t}</p>` : `<p class="tr">🔒 Pista ainda não encontrada</p>`).join('')}
    <p class="ds-d">Onde procurar: turnos ${H.mod === 'refeitorio' ? 'na estufa e no refeitório' : H.mod === 'hangar' ? 'e expedições do hangar' : H.mod === 'escuta' ? 'nos prédios (com a Sala de Escuta construída)' : H.mod === 'oficina' ? 'na oficina' : 'no prédio: ' + H.modNome}.</p>
    <button class="btn claro">Fechar</button></div>`;
  document.getElementById('setor').appendChild(ov); ov.querySelector('button').onclick = () => ov.remove();
}
// ficha do herói, no estilo da tela de heróis do WOS
const FALAS = {
  bento: ['Provou o feijão de hoje? Segredo: paciência e um pouquinho de alho da estufa.', 'Mesa cheia é sinal de estação viva.', 'Se alguém pular o almoço, eu descubro. Sempre descubro.'],
  cida: ['Respira comigo: quatro para dentro, quatro para fora. Viu? Já passou um pouquinho.', 'Ninguém precisa ser forte o tempo todo. Nem aqui no espaço.', 'Hoje a turma riu junto no refeitório. Isso também é sobreviver.'],
  lia: ['Achei uma bactéria que come plástico na amostra de ontem! Ou era sujeira na lente. Vou olhar de novo.', 'Sabia que uma gota d\'água tem mais vida do que a gente consegue contar? Isso me dá esperança.', 'Se você achar uma amostra estranha nas expedições, traz para mim, tá?'],
  tome: ['Bebeu água hoje? Pergunto para todo mundo, não leve para o pessoal.', 'O calor cansa o corpo e a cabeça. Descansar também é trabalho.', 'Hoje ninguém precisou de mim. Esse é o melhor tipo de dia.'],
  jaci: ['O reator fez um barulho esquisito de madrugada. Já resolvi. Acho.', 'Me dá sucata que eu te devolvo um drone. Me dá tempo que eu te devolvo dois.', 'Dona Lurdes, minha chave inglesa, manda lembranças.'],
  damiao: ['As mudas gostam de conversa. Eu converso, elas crescem. Simples assim.', 'Terra boa a gente não acha, a gente faz.', 'Quando a primeira vagem nascer aqui em cima, eu juro que choro.'],
  iara: ['Os drones voltaram inteiros. Agradeci a cada um, como sempre.', 'Lá de cima, a Terra ainda é bonita. A gente tem que lembrar disso.', 'Um dia ainda levo você para dar uma volta de nave. Sem enjoo, prometo.']
};
const PALCO = {'bento': '#d08a3a', 'cida': '#8d6fc9', 'lia': '#428bdf', 'jaci': '#3b7fc8', 'tome': '#c0d7f5', 'damiao': '#4d85d2', 'iara': '#1b5cad'};
const FICHA = {
  bento: { area: 'Culinária', cor: '#d08a3a', origem: 'Recife (PE)', bio: 'Recrutado antes da partida para transformar o que nasce em órbita em comida com gosto de casa. Para ele, refeição é momento de comunidade.', equip: [['comida', 'Panela'], ['folha', 'Temperos da estufa']] },
  cida: { area: 'Psicologia', cor: '#8d6fc9', origem: 'Brasil', bio: 'Psicóloga há mais de 30 anos. Chegou à Estação Semente com um caderno, uma caneca e a certeza de que ninguém atravessa o espaço sozinho.', equip: [['folha', 'Caderno de anotações'], ['comida', 'Chá quentinho']] },
  lia: { area: 'Microbiologia', cor: '#2f8f83', anim: true, animCorpo: true, origem: 'Belém (PA)', bio: 'Cresceu entre os rios da Amazônia coletando água para estudar o que vive nela. Na Estação Semente, procura vida microscópica que ajude a reconstruir o planeta.', equip: [['dna', 'Tablet de DNA'], ['microscopio', 'Microscópio'], ['folha', 'Amostras']], gesto: 'Examina o tablet e comemora uma descoberta.' },
  tome: { area: 'Medicina', cor: '#d0574d', animCorpo: true, origem: 'Salvador (BA)', bio: 'Médico de família por 20 anos. Acredita que cuidar das pessoas é a primeira tecnologia de qualquer colônia.', equip: [['kitmed', 'Kit de primeiros socorros'], ['agua', 'Soro'], ['escudo', 'Proteção']], gesto: 'Ajusta os óculos e sorri quando tudo está bem.' },
  jaci: { area: 'Engenharia', cor: '#e0703a', animCorpo: true, origem: 'Porto Alegre (RS)', bio: 'Consertava motores de barco desde criança. Diz que não existe máquina que não fale com quem sabe ouvir.', equip: [['chave', 'Chave inglesa'], ['engrenagem', 'Peças'], ['caixaferr', 'Caixa de ferramentas']], gesto: 'Gira a ferramenta e cruza os braços, confiante.' },
  damiao: { area: 'Agricultura', cor: '#3f9a55', animCorpo: true, origem: 'Petrolina (PE)', bio: 'Fez o sertão dar fruto com pouca água. Guarda sementes de família como quem guarda histórias.', equip: [['semente', 'Sementes'], ['folha', 'Mudas'], ['comida', 'Colheita']], gesto: 'Cuida de uma muda e sorri orgulhoso.' },
  iara: { area: 'Pilotagem', cor: '#3b6fd0', animCorpo: true, origem: 'Manaus (AM)', bio: 'Pilotava aviões de resgate sobre a floresta. Conhece cada nuvem pelo nome e nunca deixa ninguém para trás.', equip: [['foguete', 'Nave'], ['drone', 'Drones'], ['antena', 'Rádio']], gesto: 'Ajusta os óculos de aviadora antes de decolar.' }
};
// afinidade: corações sobem trabalhando junto; cada coração conta um pedaço da história
const AF_LIM = [0, 3, 8, 15, 25];
const HIST = {
  bento: ['Aprendeu a cozinhar com a avó, numa cozinha onde sempre cabia mais um.', 'Teve um restaurante pequeno que virou cozinha comunitária nas ondas de calor.', 'Inventou uma farofa com sementes da estufa que já virou lenda na estação.', 'Guarda o primeiro prato servido no espaço numa foto colada no fogão.'],
  cida: ['Atendia numa sala pequena com duas poltronas e uma janela para o jardim. Dizia que a planta também escutava.', 'Nas ondas de calor, montou rodas de conversa nas praças para quem tinha perdido a casa.', 'Pinta o cabelo todo mês, faça chuva ou faça sol. "Cuidar de mim também é trabalho", diz.', 'Guarda na caneca um saquinho de chá de cada pessoa que já atendeu. Nunca conta de quem é cada um.'],
  lia: ['Na primeira coleta da vida, aos 9 anos, caiu no rio com o pote na mão. Saiu molhada e com a amostra intacta.', 'Antes do calor, contava espécies novas de bactérias nos igarapés de Belém. Metade delas sumiu em dez anos.', 'Guarda um tubo de água do rio Guamá de 2079. Diz que, um dia, vai devolver ao rio o que ele perdeu.', 'Foi ela quem sugeriu o nome "Semente": "Ninguém salva uma floresta inteira. A gente começa por uma semente."'],
  tome: ['Atendia num posto de saúde em Salvador onde a fila começava antes do sol nascer.', 'Na onda de calor de 2081, montou uma enfermaria numa escola com ventiladores emprestados dos vizinhos.', 'Escreve à mão o nome de cada paciente que cuidou. O caderno já está no terceiro volume.', 'Recusou uma vaga na base orbital principal para ficar com o seu distrito: "Médico vai para onde precisam dele."'],
  jaci: ['Aos 12 anos, consertou o motor do barco do avô com um grampo de cabelo e fita.', 'Trabalhava no porto de Porto Alegre quando as enchentes vieram. Passou três dias religando bombas d\'água.', 'Batizou cada ferramenta com o nome de uma tia. A chave inglesa se chama Dona Lurdes.', 'Projetou o filtro de água da estação. Ficou furiosa quando as cianobactérias o entupiram: virou questão pessoal.'],
  damiao: ['Plantou o primeiro pé de umbu aos 6 anos. A árvore ainda estava de pé quando ele partiu.', 'Fez a roça dar fruto em três anos de seca seguidos usando a água da louça e muita paciência.', 'Trouxe na mala um saquinho de sementes de feijão-de-corda da família, guardadas há quatro gerações.', 'Sonha com o dia em que vai plantar essas sementes num planeta novo e chamar a primeira colheita de "Petrolina".'],
  iara: ['Aprendeu a pilotar com a mãe, em hidroaviões que levavam remédio para comunidades ribeirinhas.', 'Na grande seca de 2084, pousou num rio quase sem água para resgatar uma família inteira.', 'Fala com as naves como se fossem gente. Diz que elas voam melhor quando alguém agradece.', 'Promete que um dia vai pilotar a primeira nave a pousar num planeta vivo. E que vai levar o Faísca junto.']
};
const nivelAf = h => { const p = (J.afinidade || {})[h] || 0; let n = 1; AF_LIM.forEach((l, i) => { if (p >= l) n = i + 1; }); return n; };
function ganhaAf(h, pts = 1) {
  if (!(J.herois || []).includes(h)) return;
  J.afinidade = J.afinidade || {}; const antes = nivelAf(h);
  J.afinidade[h] = (J.afinidade[h] || 0) + pts; salvaJ();
  const depois = nivelAf(h);
  if (depois > antes) setTimeout(() => somConquista(true), 700);
  if (depois > antes) setTimeout(() => dialogo(h, `❤️ Afinidade ${depois}! ${HIST[h][depois - 2]}`), 900);
}
function fichaHeroi(k) {
  const lista = Object.keys(HEROIS).filter(h => (J.herois || []).includes(h));
  let i = Math.max(0, lista.indexOf(k)), aba = 'ficha';
  const ov = document.createElement('div'); ov.id = 'ficha';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const h = lista[i], H = HEROIS[h], F = FICHA[h] || {}, af = nivelAf(h), pts = (J.afinidade || {})[h] || 0, prox = AF_LIM[af];
    const conversou = (J.conversa || {})[h] === hoje();
    const corpo = aba === 'ficha' ? `<p>${F.bio || ''}</p><p class="fh-o">📍 ${F.origem || ''} · trabalha no ${H.modNome}</p><button class="btn fh-falar" ${conversou ? 'disabled' : ''}>${conversou ? 'Já conversaram hoje' : '💬 Conversar (+1 afinidade)'}</button>`
      : aba === 'hist' ? `<div class="fh-hist">${HIST[h].map((t, n) => af >= n + 2 ? `<div><b>❤️ ${n + 2}</b><span>${t}</span></div>` : `<div class="tr"><b>🔒 ${n + 2}</b><span>Chegue a ${n + 2} corações para descobrir.</span></div>`).join('')}</div>`
      : aba === 'hab' ? `<div class="fh-hab"><b>⭐ ${H.hab}</b><span>Ativa enquanto o ${H.modNome.toLowerCase()} estiver ligado.</span></div><p class="fh-o">${F.gesto || ''}</p>`
      : `<div class="fh-eq">${(F.equip || []).map(([ic, n]) => `<div><img src="img/ic/${ic}.webp" alt=""><span>${n}</span></div>`).join('')}</div>`;
    ov.style.setProperty('--fc', F.cor || '#2f8f83'); ov.classList.toggle('azul', !!F.animCorpo); ov.style.background = F.animCorpo ? `radial-gradient(circle at 50% 38%,${PALCO[h]},${PALCO[h]} 34%,#14304a 92%)` : '';
    ov.innerHTML = `<div class="fh-top"><button class="fh-x">←</button><div><b>${H.nome}</b><span class="fh-tag">${F.area || H.prof}</span></div><span></span></div>
      <div class="fh-palco"><button class="fh-s e" ${lista.length < 2 ? 'hidden' : ''}>‹</button>${F.animCorpo ? `<img class="fh-anim" src="img/corpo-${h}-anim.gif" alt="">` : `<img src="img/corpo-${h}.webp" alt="">`}<button class="fh-s d" ${lista.length < 2 ? 'hidden' : ''}>›</button></div>
      <div class="fh-af">${'❤️'.repeat(af)}${'🤍'.repeat(5 - af)}<span>Afinidade${prox !== undefined ? ` · ${pts}/${prox} para o próximo coração` : ' máxima'}</span></div>
      <div class="fh-st"><div><span>Profissão</span><b>${H.prof}</b></div><div><span>Nível</span><b>${J.nivel || 1}</b></div><div><span>Prédio</span><b>${H.modNome}</b></div></div>
      <div class="fh-abas">${[['ficha', 'Ficha'], ['hist', 'História'], ['hab', 'Habilidade'], ['eq', 'Equipo']].map(([a, n]) => `<button data-a="${a}" class="${a === aba ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="fh-corpo">${corpo}</div>`;
    ov.querySelector('.fh-x').onclick = () => ov.remove();
    const fb = ov.querySelector('.fh-falar');
    if (fb && !fb.disabled) fb.onclick = () => { J.conversa = J.conversa || {}; J.conversa[h] = hoje(); salvaJ(); conta('conversas'); const fr = FALAS[h][Math.floor(Math.random() * FALAS[h].length)]; ov.remove(); const ph = document.getElementById('painel-herois'); if (ph) ph.remove(); dialogo(h, fr, () => ganhaAf(h)); };
    ov.querySelectorAll('.fh-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    ov.querySelector('.fh-s.e').onclick = () => { i = (i + lista.length - 1) % lista.length; pinta(); };
    ov.querySelector('.fh-s.d').onclick = () => { i = (i + 1) % lista.length; pinta(); };
  };
  pinta();
}

// ---------- menu inferior (estilo WOS) ----------
const LOJA = [
  { id: 'o2', ic: '<img class="ic" src="img/ic/oxigenio.webp" alt="">', nome: 'Cilindro de oxigênio', txt: '+25 de oxigênio', preco: 15, efeito: () => { J.nec.o2 = Math.min(100, J.nec.o2 + 25); } },
  { id: 'comida', ic: '<img class="ic" src="img/ic/comida.webp" alt="">', nome: 'Ração extra', txt: '+25 de comida', preco: 15, efeito: () => { J.nec.comida = Math.min(100, J.nec.comida + 25); } },
  { id: 'remedio', ic: '<img class="ic" src="img/ic/kitmed.webp" alt="">', nome: 'Kit de remédios', txt: '+25 de saúde', preco: 15, efeito: () => { J.nec.saude = Math.min(100, J.nec.saude + 25); } },
  { id: 'materiais', ic: '<img class="ic" src="img/ic/metal.webp" alt="">', nome: 'Caixa de materiais', txt: '+3 de metal e +3 de madeira para as obras', preco: 25, efeito: () => { J.mochila = J.mochila || {}; J.mochila.metal = (J.mochila.metal || 0) + 3; J.mochila.madeira = (J.mochila.madeira || 0) + 3; } },
  { id: 'acel15', ic: '⏩', nome: 'Acelerador 15 min', txt: 'Adianta 15 minutos de uma obra ou de um drone', preco: 20, efeito: () => { J.mochila = J.mochila || {}; J.mochila.acel15 = (J.mochila.acel15 || 0) + 1; } },
  { id: 'acel60', ic: '⏩', nome: 'Acelerador 1 hora', txt: 'Adianta 1 hora de uma obra ou de um drone', preco: 60, efeito: () => { J.mochila = J.mochila || {}; J.mochila.acel60 = (J.mochila.acel60 || 0) + 1; } },
  { id: 'reparo', ic: '<img class="ic" src="img/ic/caixaferr.webp" alt="">', nome: 'Kit de obra', txt: 'Usado para construir módulos novos e melhorar prédios', preco: 30, efeito: () => { J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 1; } }
];
const saldoHTML = () => { const M = J.mochila || {}, ac = (M.acel5 || 0) + (M.acel15 || 0) + (M.acel60 || 0);
  return `<div class="saldo"><span><img src="img/ic/moeda.webp" alt="">${J.cred}</span><span class="cr"><img src="img/ic/cristal.webp" alt="">${J.cristais || 0}</span><span><img src="img/ic/metal.webp" alt="">${M.metal || 0}</span><span><img src="img/ic/madeira.webp" alt="">${M.madeira || 0}</span><span>⏩ ${ac}</span></div>`; };
function painel(titulo, html) {
  const ov = document.createElement('div'); ov.id = 'painel-herois';
  ov.innerHTML = `<div class="ph-tit">${titulo}</div>${['Loja', 'Mochila'].includes(titulo) ? saldoHTML() : ''}${html}<button class="btn claro">Fechar</button>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('.btn.claro').onclick = () => ov.remove();
  return ov;
}
// ---------- menu com cadeados (abre aos poucos, como no WOS) ----------
const MENU_LIB = {
  herois: [() => (J.herois || []).length >= 1, 'Chega com o primeiro herói.'],
  mochila: [() => J.fase === 'fim1', 'Abre depois do primeiro turno.'],
  loja: [() => J.fase === 'fim1' && ((J.cap && J.cap.i >= 1) || (J.nivel || 1) >= 3), 'Abre no capítulo 3.'],
  explorar: [() => (J.mods || []).includes('hangar'), 'Abre quando o hangar for construído.'],
  alianca: [() => false, 'Abre no nível 7.'],
  mundo: [() => false, 'Em breve: o mapa da estação.']
};
const NOME_MENU = { herois: 'Heróis', mochila: 'Mochila', loja: 'Loja', explorar: 'Explorar', alianca: 'Aliança', mundo: 'Mundo' };
function atualizaMenu(primeira) {
  J.menuVisto = J.menuVisto || {};
  document.querySelectorAll('#setor .s-menu button').forEach(b => { const k = b.dataset.m, L = MENU_LIB[k]; if (!L) return; const ok = L[0]();
    b.classList.toggle('trava', !ok);
    if (ok && !J.menuVisto[k]) { J.menuVisto[k] = true; salvaJ(); if (!primeira) { faixa(`✨ Novo: ${NOME_MENU[k]}!`, 0); b.classList.add('novo'); setTimeout(() => b.classList.remove('novo'), 6000); } } });
  if (J.fase === 'fim1' && !J.menuVisto.eventos) { J.menuVisto.eventos = true; salvaJ(); if (!primeira) faixa('✨ Novo: Eventos, Correio e Capítulos!', 0); }
}
// guia do tutorial: a Faísca fala num balão, a patinha aponta e a barra mostra o passo (sem caixas de diálogo)
function guiaT(fala, passo, alvo, acao) {
  const st = document.getElementById('setor'); if (!st) return;
  if (fala) { let f = st.querySelector('.s-fala'); if (!f) { f = document.createElement('div'); f.className = 's-fala'; st.appendChild(f); }
    f.innerHTML = `<i>${robo(J.cor)}</i><span>${fala}</span>`; f.classList.remove('sai'); void f.offsetWidth; f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 5500); f.onclick = () => f.classList.remove('on'); }
  if (alvo) maozinha(alvo);
  let b = st.querySelector('.s-mis'); if (!b) { b = document.createElement('button'); b.className = 's-mis'; st.appendChild(b); }
  b.style.display = ''; b.className = 's-mis'; b.innerHTML = `<i>📜</i><span><small>Primeiros passos</small>${passo}</span>`;
  b.onclick = acao || (() => { if (alvo) maozinha(alvo); const f = st.querySelector('.s-fala'); if (f && fala) { f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 4500); } });
}
function abreMenu(m) {
  if (MENU_LIB[m] && !MENU_LIB[m][0]()) { aviso(`🔒 ${NOME_MENU[m]}: ${MENU_LIB[m][1]}`); return; }
  J.mods = J.mods || []; J.mochila = J.mochila || {};
  if (m === 'herois') return painelHerois();
  if (m === 'explorar') { if (J.mods.includes('hangar')) return abreMapa();
    const ov = painel('Explorar', `<p class="ph-txt">🔒 As expedições saem do <b>Hangar</b>. Religue o Hangar (${MOEDA} 20) para mandar drones atrás dos sinais da Terra.</p>`);
    ov.querySelector('.btn.claro').addEventListener('click', () => apontaLote('hangar')); return ov; }
  if (m === 'alianca') return painelAlianca();
  if (m === 'mundo') return painel('Mundo', `<p class="ph-txt">🔒 Em breve: o mapa do <b>Sistema 1</b>, com a base orbital, os outros setores e os planetas.</p>`);
  if (m === 'mochila') {
    iniciaFreezer();
    const cat = (J.catalogo || []).map(c => `<div class="mo-i"><i><img class="ic" src="img/ic/microscopio.webp" alt=""></i><b>${c === 'cianobacteria' ? 'Cianobactérias (grupo)' : c}</b><span>Catálogo</span></div>`).join('');
    const ovm = painel('Mochila', `<div class="mo-g"><div class="mo-i"><i><img class="ic" src="img/ic/moeda.webp" alt=""></i><b>${J.cred}</b><span>Créditos</span></div><div class="mo-i"><i><img class="ic" src="img/ic/caixaferr.webp" alt=""></i><b>${J.mochila.reparo || 0}</b><span>Kits de reparo</span></div><div class="mo-i"><i><img class="ic" src="img/ic/metal.webp" alt=""></i><b>${J.mochila.metal || 0}</b><span>Metal</span></div><div class="mo-i"><i><img class="ic" src="img/ic/madeira.webp" alt=""></i><b>${J.mochila.madeira || 0}</b><span>Madeira</span></div><div class="mo-i"><i>⏩</i><b>${(J.mochila.acel5 || 0)}·${(J.mochila.acel15 || 0)}·${(J.mochila.acel60 || 0)}</b><span>Aceleradores 5m·15m·1h</span></div>${cat}</div>`);
    const bf = document.createElement('button'); bf.className = 'btn'; bf.style.margin = '12px 0'; bf.textContent = `🧊 Freezer de amostras (${J.freezer.length})`; bf.onclick = painelFreezer;
    ovm.insertBefore(bf, ovm.querySelector('.btn.claro')); return ovm;
  }
  if (m === 'loja') {
    const ov = painel('Loja', `<button class="btn lj-cr">${CRISTAL} Loja dos Cristais</button><p class="ph-txt">Tudo aqui é comprado com créditos ganhos jogando.</p><div class="lj">${LOJA.map(it => `<div class="lj-i"><i>${it.ic}</i><div><b>${it.nome}</b><span>${it.txt}</span></div><button data-id="${it.id}">${MOEDA} ${it.preco}</button></div>`).join('')}</div>`);
    ov.querySelector('.lj-cr').onclick = () => { ov.remove(); lojaCristais(); };
    ov.querySelectorAll('.lj-i button').forEach(b => b.onclick = () => {
      const it = LOJA.find(x => x.id === b.dataset.id);
      if (J.cred < it.preco) { b.textContent = 'Sem créditos'; setTimeout(() => b.innerHTML = `${MOEDA} ${it.preco}`, 1200); return; }
      J.cred -= it.preco; it.efeito(); salvaJ(); hud(); necessidades(); ov.querySelector('.saldo').outerHTML = saldoHTML(); b.textContent = '✓ Comprado'; setTimeout(() => b.innerHTML = `${MOEDA} ${it.preco}`, 1200);
    });
    return ov;
  }
}

// ---------- Setor 7 (vista de cima) ----------
let setorCtl = null, irPosto = null;
function dialogo(quem, txt, depois, expr = 'neutra') {
  // personagem de meio corpo entrando pela lateral, como no WOS
  let d = document.getElementById('dlg-wos');
  if (!d) { d = document.createElement('div'); d.id = 'dlg-wos'; (document.getElementById('setor') || document.getElementById('zerog') || app).appendChild(d); }
  const HER = { lia: 'Lia · pesquisadora', tome: 'Dr. Tomé · médico', jaci: 'Jaci · engenheira', damiao: 'Seu Damião · agricultor', iara: 'Iara · piloto', cida: 'Cida · escuta', guarda: 'Capitã Ester · guarda' };
  const rosto = quem === 'cmd' ? `<img src="img/comandante-${expr}.webp" alt="Comandante">` : HER[quem] ? `<img src="img/heroi-${quem}.webp?v=2" alt="${HER[quem]}">` : robo(J.cor, '', expr);
  const nome = quem === 'cmd' ? 'Comandante' : HER[quem] || J.robo || 'Faísca';
  d.className = HER[quem] ? 'cmd heroi' : quem; d.innerHTML = `<div class="dw-pers">${rosto}</div><div class="dw-caixa"><div class="dw-nome">${nome}</div><div class="dw-txt"></div><div class="dw-seta">▼</div></div>`;
  d.style.display = 'block';
  const el = d.querySelector('.dw-txt'); let i = 0, fim = false;
  const tm = setInterval(() => { el.textContent = txt.slice(0, ++i); blip(quem, txt[i - 1] || ''); if (i >= txt.length) { clearInterval(tm); fim = true; } }, 14);
  d.onclick = () => { if (!fim) { clearInterval(tm); el.textContent = txt; fim = true; return; } d.style.display = 'none'; depois && depois(); };
}
// aponta para um lote; se ele ainda estiver travado pelo nível, só explica (evita mandar tocar num lote travado)
function apontaLote(id, txt) {
  const nb = id !== 'reator' && !(J.mods || []).includes(id) && typeof bloqueados === 'function' ? bloqueados()[id] : 0;
  if (nb) { aviso(`🔒 ${NOMEP[id] || id} libera quando você chegar ao nível ${nb}. Ganhe XP com turnos, obras e missões!`); maozinha(null); return false; }
  maozinha(id); if (txt) aviso(txt); return true;
}
// ---- 3 decks (aprovados pela Duda em 30/12/2026; ?decks=0 volta ao mapa de um andar)
function decksOn() { try { const q = new URLSearchParams(location.search).get('decks'); if (q === '0') localStorage.setItem('pv-decks', '0'); if (q === '1') localStorage.removeItem('pv-decks'); return localStorage.getItem('pv-decks') !== '0'; } catch (e) { return false; } }
let maoPend = null;
if (/[?&]teste/.test(location.search)) window.__pv = { maozinha: id => maozinha(id), apontaLote: (id, t) => apontaLote(id, t) };
function guiaFala(fala) { const st = document.getElementById('setor'); if (!st) return; let f = st.querySelector('.s-fala'); if (!f) { f = document.createElement('div'); f.className = 's-fala'; st.appendChild(f); }
  f.innerHTML = `<i>${robo(J.cor)}</i><span>${fala}</span>`; f.classList.remove('sai'); void f.offsetWidth; f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 5500); f.onclick = () => f.classList.remove('on'); }
const NOME_DECK = ['Deck 0', 'Deck 1', 'Deck 2'];
function aoDeck(n) { if (maoPend && setorCtl && setorCtl.deckDe(maoPend) === n) { const id = maoPend; maoPend = null; setorCtl.alvoDeck(null); maozinha(id); } else if (maoPend) maozinha(maoPend); }
function aoElevador() { if (maoPend) { const h = document.getElementById('mao'); if (h) h.style.display = 'none'; } }
function maozinha(id) {
  if (id && setorCtl && setorCtl.temDecks && !/^E\d$/.test(id)) { const d = setorCtl.deckDe(id);
    if (d !== setorCtl.deckAt) { maoPend = id; setorCtl.alvoDeck(d); guiaFala(`Pegue o elevador 🛗 e escolha o ${NOME_DECK[d]}.`); id = 'E3'; } else { maoPend = null; setorCtl.alvoDeck(null); } }
  else if (!id) { maoPend = null; if (setorCtl && setorCtl.alvoDeck) setorCtl.alvoDeck(null); }
  let h = document.getElementById('mao'); const st = document.getElementById('setor');
  if (!h) { h = document.createElement('div'); h.id = 'mao'; st.appendChild(h); }
  h.innerHTML = pataSVG();
  if (!id) { h.style.display = 'none'; return; }
  h.style.display = 'block'; if (setorCtl && setorCtl.focar) setorCtl.focar(id);
  const atualiza = () => { if (h.style.display === 'none' || !setorCtl) return; const p = setorCtl.naTela(id); if (p) { h.style.left = p.x + 'px'; h.style.top = p.y + 'px'; } requestAnimationFrame(atualiza); };
  atualiza();
}
// ---------- relógio dos 7 anos e ondas de resgate ----------
// 1 ano do jogo = 30 dias reais (o dia do jogo dura 2 h); 7 anos ≈ uma temporada
const ANO_MS = 30 * 864e5, ONDA_INTERVALO = 3 * 864e5;
const DISTRITOS_VIZ = ['Castanheira', 'Ipê', 'Andiroba', 'Acácia', 'Araucária', 'Bétula'];
const resg = () => { if (!J.resg) { const t0 = Date.now(); J.resg = { t0, prox: t0 + 2 * 864e5, onda: 1, salvos: 0, desv: 0 }; salvaJ(); } return J.resg; };
const ondaN = o => Math.min(6, 2 + Math.floor((o - 1) / 2));
const fmtResta = ms => { if (ms <= 0) return 'agora'; const tm = Math.ceil(ms / 6e4), d = Math.floor(tm / 1440), h = Math.floor(tm % 1440 / 60), m = tm % 60; return d ? `${d}d ${h}h` : h ? `${h}h ${m}min` : `${m}min`; };
function relogioHUD() {
  if (J.fase !== 'fim1') return '⏳ 7 anos';
  const R = resg(), resta = Math.max(0, R.t0 + 7 * ANO_MS - Date.now()), a = Math.floor(resta / ANO_MS), me = Math.floor(resta % ANO_MS / (ANO_MS / 12));
  return `⏳ ${a} ano${a === 1 ? '' : 's'}${me ? ` ${me} m` : ''}<small>🚀 resgate em ${fmtResta(R.prox - Date.now())}</small>`;
}
const vagasLivres = () => Math.max(0, capAloj() - (J.sobreviventes || 12));
function reqResgate() {
  const R = resg(), n = ondaN(R.onda), N = J.nec || {};
  return [
    { ok: vagasLivres() >= n, txt: `Vagas no alojamento: ${vagasLivres()}/${n}`, dica: 'Suba o alojamento ou melhore os beliches.' },
    { ok: (N.o2 || 0) >= 40, txt: `Oxigênio: ${Math.round(N.o2 || 0)}% (mínimo 40%)`, dica: 'Reator, estufa e a agrofloresta produzem oxigênio.' },
    { ok: (N.comida || 0) >= 40, txt: `Comida: ${Math.round(N.comida || 0)}% (mínimo 40%)`, dica: 'Estufa, agrofloresta produtiva e o refeitório ajudam.' }];
}
function checaResgate() {
  if (J.fase !== 'fim1') return; const R = resg(); let voltas = 0;
  while (Date.now() >= R.prox && voltas++ < 3) {
    const n = ondaN(R.onda), ok = reqResgate().every(r => r.ok), viz = DISTRITOS_VIZ[R.onda % DISTRITOS_VIZ.length];
    if (ok) { J.sobreviventes = (J.sobreviventes || 12) + n; J.grupo = J.grupo || {}; const ks = ['agr', 'med', 'eng', 'pesq']; for (let i = 0; i < n; i++) { const k = ks[(R.onda + i) % 4]; J.grupo[k] = (J.grupo[k] || 0) + 1; } R.salvos += n; ganha(20 * n, 10 * n); somConquista(true); correio('relatorios', `Onda ${R.onda}: ${n} pessoas acolhidas`, `A nave de resgate chegou e o distrito estava pronto. Bônus da Comandante pela recepção.`, { polen: 10 + 2 * n });
      if (document.getElementById('setor')) dialogo('cmd', `A nave de resgate chegou e o seu distrito estava pronto: ${n} pessoas acolhidas no distrito! Cada vaga preparada é uma vida a mais.`, null, 'orgulhosa'); }
    else { R.desv += n; correio('relatorios', `Onda ${R.onda}: grupo desviado`, `Faltaram condições (camas, oxigênio ou comida). As ${n} pessoas foram levadas para o Distrito ${viz}.`); if (document.getElementById('setor')) dialogo('cmd', `A nave de resgate chegou, mas o distrito não tinha condições de receber ninguém. As ${n} pessoas foram levadas para o Distrito ${viz}. Prepare-se melhor para a próxima.`, null, 'preocupada'); }
    R.onda++; R.prox += ONDA_INTERVALO; salvaJ();
  }
  if (document.getElementById('setor')) necessidades();
}
function painelResgate() {
  const R = resg(), n = ondaN(R.onda), req = reqResgate(), ok = req.every(r => r.ok);
  painel('Resgates da Terra', `<div style="padding:4px 14px 10px;font-size:14px;line-height:1.45">
    <p style="margin:6px 0 10px">Restam <b>${relogioHUD().split('<small>')[0].replace('⏳ ', '')}</b> antes que a Terra passe do ponto sem volta. As naves trazem mais gente a cada poucos dias.</p>
    <div style="background:rgba(255,255,255,.08);border-radius:12px;padding:10px 12px;margin-bottom:10px"><b>🚀 Onda ${R.onda}: ${n} pessoas</b><br><span style="opacity:.8">Chega em ${fmtResta(R.prox - Date.now())}</span>
    ${req.map(r => `<div style="margin-top:6px">${r.ok ? '✅' : '⚠️'} ${r.txt}${r.ok ? '' : `<br><small style="opacity:.75">${r.dica}</small>`}</div>`).join('')}
    <div style="margin-top:8px;font-weight:700;color:${ok ? '#7fe0b0' : '#ffb27a'}">${ok ? 'Tudo pronto para receber!' : 'Se não estiver pronto, o grupo vai para outro distrito.'}</div></div>
    <div style="display:flex;gap:10px"><div style="flex:1;background:rgba(63,184,168,.18);border-radius:12px;padding:8px;text-align:center"><b style="font-size:20px">${R.salvos}</b><br><small>pessoas acolhidas</small></div>
    <div style="flex:1;background:rgba(208,87,77,.16);border-radius:12px;padding:8px;text-align:center"><b style="font-size:20px">${R.desv}</b><br><small>levadas a outros distritos</small></div></div></div>`);
}
// o que os moradores comentam nos balões, conforme a situação do distrito
function falasMoradores() {
  const n = J.nec || {}, L = [], A = agroEst(), R = J.fase === 'fim1' ? resg() : null;
  if (!(J.mods || []).includes('alojamento')) return ['Tô com frio…', 'Onde a gente vai dormir?', 'Fica perto de mim, filha.', 'Alguém sabe se vai ter cama pra todo mundo?'];
  if ((n.o2 || 100) < 35) L.push('Tá ficando difícil respirar…', 'Precisamos de mais oxigênio, liderança!');
  if ((n.comida || 100) < 35) L.push('Meu estômago está roncando.', 'A comida está acabando…');
  if ((n.saude || 100) < 35) L.push('Muita gente tossindo por aqui.', 'A enfermaria está lotada.');
  if (R && R.prox - Date.now() < 864e5) L.push('A nave de resgate chega amanhã! Será que tem lugar pra todos?', 'Minha prima vem na próxima nave!');
  if (R && R.desv > 0) L.push('Uma nave inteira foi para outro distrito… que pena.');
  if (R && R.salvos > 0) L.push('Chegou gente nova! O distrito está ficando vivo.');
  if (A.B > 0) L.push('As mudas do viveiro estão lindas!');
  if (A.C > 0) L.push('Já dá pra colher banana na agrofloresta!');
  if (A.A >= 2) L.push('Vi capivaras na lagoa hoje!');
  if (!A.B && !A.C) L.push(['Essa terra lá fora ainda está tão seca…', 'Um dia essa terra vai ficar verdinha.', 'Será que o Seu Damião tem sementes sobrando?'][Math.floor(Math.random() * 3)]);
  // vida do dia a dia: várias falas curtas para a mesma frase não aparecer o tempo todo
  const DIA = ['Bom dia, liderança!', 'Dormi tão bem essa noite.', 'Alguém viu minha garrafinha?', 'Hoje tem reunião depois do jantar?', 'A Faísca passou correndo por aqui!', 'Saudade do cheiro de café…', 'Esse domo é lindo de noite.', 'Vou ajudar na obra depois do almoço.', 'Meu filho quer ser piloto de drone!', 'Tô aprendendo o nome das plantas.'];
  for (let i = 0; i < 3; i++) L.push(DIA[Math.floor(Math.random() * DIA.length)]);
  if ((J.obras || []).length) L.push('Ouviu o barulho da obra? Vem coisa boa por aí.');
  return L;
}
function necessidades() {
  const n = J.nec || (J.nec = { o2: 20, comida: 70, saude: 80 });
  const tx = taxas();
  const barra = (ic, nome, v, c) => `<div class="nb"><span>${ic}</span><div class="nb-b"><i style="width:${Math.round(v)}%;background:${v < 30 ? '#d0574d' : v < 60 ? '#e0a93a' : '#3fb8a8'}"></i></div><em class="${tx[c] < 0 ? 'neg' : ''}">${tx[c] > 0 ? '+' : ''}${tx[c].toFixed(1).replace('.0', '').replace('.', ',')}/h</em></div>`;
  const h = document.querySelector('#setor .s-hud');
  if (!h) return;
  const R = J.fase === 'fim1' ? resg() : null, resta = R ? Math.max(0, R.t0 + 7 * ANO_MS - Date.now()) : 7 * ANO_MS, a = Math.floor(resta / ANO_MS), me = Math.floor(resta % ANO_MS / (ANO_MS / 12));
  const pill = (ic, v, c) => `<span class="s-r${v < 30 ? ' mal' : v < 60 ? ' med' : ''}">${ic}<b>${Math.round(v)}%</b>${Math.abs(tx[c]) < .05 ? '' : `<em class="${tx[c] < 0 ? 'neg' : ''}">${tx[c] > 0 ? '+' : ''}${tx[c].toFixed(1).replace('.0', '').replace('.', ',')}</em>`}</span>`;
  h.innerHTML = `<div class="s-barra"><div class="s-av">${avatar(J.av, 40)}</div><div class="s-ls">
    <div class="s-l">${pill('<img class="ic" src="img/ic/oxigenio.webp" alt="Oxigênio">', n.o2, 'o2')}${pill('<img class="ic" src="img/ic/comida.webp" alt="Comida">', n.comida, 'comida')}${pill('<img class="ic" src="img/ic/kitmed.webp" alt="Saúde">', n.saude, 'saude')}<span class="s-r s-pop">👥<b>${J.sobreviventes || 12}</b></span></div>
    <div class="s-l"><span class="s-anos">⏳ <b>${a}a ${me}m</b>${R ? ` · 🚀 <b>${fmtResta(R.prox - Date.now())}</b>` : ''}</span><span class="s-hr"></span><span class="s-moe"><span data-l="cr">${CRISTAL}${J.cristais || 0}</span><span data-l="po">${POLEN}${J.polen || 0}<i>+</i></span></span></div>
  </div><button class="s-cfg" aria-label="Configurações"><img src="img/expl/configuracao.webp" alt=""></button><i id="nuvem" hidden>${(window.PVNuvem && window.PVNuvem.estado) || ''}</i></div>`;
  const rl = document.querySelector('#setor .spx-relogio'), sl = h.querySelector('.s-hr'); if (rl && sl) sl.appendChild(rl);
}
function quandoCarregar(fn, t0 = Date.now()) { setTimeout(() => { const st = document.getElementById('setor'); if (!st) return; if (st.querySelector('.spx-carrega') && Date.now() - t0 < 30000) return quandoCarregar(fn, t0); setTimeout(fn, 700); }, 400); }
function abreSetor() {
  if (document.getElementById('setor')) return;
  const ausencia = passaTempo();
  if (ausencia && ausencia.h >= 1 && J.fase === 'fim1') quandoCarregar(() => {
    const d = c => Math.round(J.nec[c] - ausencia.antes[c]), f = v => (v > 0 ? '+' : '') + v;
    aviso(`🕐 Fora por ${ausencia.h >= 47.9 ? 'mais de 2 dias' : Math.floor(ausencia.h) + ' h'} · O₂ ${f(d('o2'))}, comida ${f(d('comida'))}, saúde ${f(d('saude'))}.${ausencia.perdas ? ` Sem recursos, ${ausencia.perdas === 1 ? 'uma pessoa adoeceu e foi levada' : ausencia.perdas + ' pessoas adoeceram e foram levadas'} para a base orbital.` : ''} ${alerta() || ''}`);
  });
  const ov = document.createElement('div'); ov.id = 'setor'; ov.classList.add('carregando'); quandoCarregar(() => ov.classList.remove('carregando'));
  ov.innerHTML = `<div class="s-3d"></div><div class="s-hud"></div><nav class="s-menu">${[["explorar","foguete","Explorar"],["herois","bandeira","Heróis"],["mochila","mochila","Mochila"],["loja","moeda","Loja"],["alianca","escudo","Aliança"],["mundo","mundo2","Mundo"]].map(([k,i,n])=>`<button data-m="${k}"><i><img src="img/ic/${i}.webp?v=2" alt=""></i><span>${n}</span></button>`).join("")}</nav><button class="btn s-lab" style="display:none">Entrar ${meuPosto().no}</button>`;
  app.appendChild(ov);
  necessidades(); quandoCarregar(necessidades); setInterval(() => { if (!document.getElementById('setor')) return; if (!document.querySelector('#setor .s-hr .spx-relogio')) necessidades(); atualizaMenu(); if (J.fase === 'fim1') barraMissao(); }, 3000); atualizaMenu(true);
  ov.querySelector('.s-hud').addEventListener('click', e => { if (e.target.closest('.s-cfg')) abreConfig(); else if (e.target.closest('.s-av')) painelPerfil(); else if (e.target.closest('.s-anos') && J.fase === 'fim1') painelResgate(); else if (e.target.closest('[data-l=cr]')) lojaCristais(); else if (e.target.closest('[data-l=po]')) mercador(); });
  setTimeout(checaResgate, 2500);
  const fecha = () => { sireneDesliga(); vibraAlarme(false); maozinha(null); if (setorCtl) setorCtl.dispose(); setorCtl = null; ov.remove(); };
  const vaiLab = (kk) => {
    const ev = document.getElementById('painel-herois'); if (ev) ev.remove();
    if (J.fase === 'fim1') {
      const k = typeof kk === 'string' ? kk : (J.profissao || 'pesq'), PT = POSTO[k];
      const falta = descansaAte(k) - Date.now();
      if (falta > 0 && !turnosAt()[k]) { aviso(`😴 A equipe ${PT.no} está descansando: volta em ${Math.floor(falta / 3600000)} h ${Math.ceil(falta % 3600000 / 60000)} min.`); return; }
      turnoAuto(k); return;
    }
    fecha();
    if (J.fase === 'setor1') { J.fase = 'missao1'; J.passo = 0; salvaJ(); }
    entrada(meuPosto().mod, POSTO_MISSAO[J.profissao || 'pesq'].tit, abrePosto);
  };
  ov.querySelector('.s-lab').onclick = () => { ov.querySelector('.s-lab').style.display = 'none'; vaiLab(); };
  ov.querySelectorAll('.s-menu button').forEach(b => b.onclick = () => abreMenu(b.dataset.m));
  irPosto = vaiLab;
  if (J.fase === 'fim1') { const ev = document.createElement('button'); ev.className = 's-ev'; ev.innerHTML = '<img src="img/ic/bandeira.webp" alt=""><span>Eventos</span>'; ev.onclick = () => painelEventos(); ov.appendChild(ev); laterais(ov); pontoEventos(); setTimeout(verificaObras, 50); setTimeout(() => { kitChegada(); bolhasProd(); }, 2500); }
  const aoTocar = (id) => {
    if (id === 'intrusa') return painelCapivara();
    if (String(id).startsWith('portao-')) return pvPortao(id.slice(7));
    if (String(id).startsWith('caixa-')) return pegaCaixa(+id.slice(6));
    if (String(id).startsWith('npc-')) return npcToque(id.slice(4));
    if (id === 'escola') { painelExplorar('escola'); return; }
    if (String(id).startsWith('jardim-')) { painelJardim(id.slice(7)); return; }
    if (String(id).startsWith('heroi-')) { const k = id.slice(6); if ((J.herois || []).includes(k)) fichaHeroi(k); return; }
    if (String(id).startsWith('agro-')) { if (J.fase === 'fim1') painelAgro(id); else dialogo('robo', 'Essa terra está degradada. Depois de religar o setor, a gente começa a plantar e recuperar tudo!'); return; }
    if (J.fase === 'setor1' && J.setorPasso === 1 && id === 'reator') {
      J.setorPasso = 2; salvaJ(); maozinha(null);
      const temEng = (J.grupo && J.grupo.eng) > 0;
      if (temEng) dialogo('robo', 'Engenheiros a caminho do reator!', () => {}); else dialogo('robo', 'Você não trouxe engenheiros... eu mesmo vou tentar consertar. Pode demorar!', () => {});
      setorCtl.consertar(temEng ? 3 : 7);
      return;
    }
    const religa = (mid, seg, custo) => {
      const nk = kitsNovo(mid); if (kits() < nk) { faltaKits(nk); return; }   // prédio novo pede kits de obra (o Comando deu o estoque inicial)
      if (custo && J.cred < custo) { aviso(`Faltam créditos: a obra custa ${MOEDA} ${custo}. Faça um turno ou complete missões.`); return; }
      if (custo) { J.cred -= custo; salvaJ(); hud(); } gastaKits(nk); hud();
      maozinha(null); J.herois = J.herois || []; if (setorCtl && setorCtl.balao) setorCtl.balao(J.herois.includes('jaci') ? 'Bora construir! Me dá uns segundos.' : (J.grupo && J.grupo.eng) ? 'Engenheiros a caminho!' : 'Eu mesmo vou construir!', J.herois.includes('jaci') ? 'morador' : 'faisca', 3);
      setorCtl.religar(mid, (J.grupo && J.grupo.eng) ? seg : seg * 2, () => {
        if (!J.mods.includes(mid)) J.mods.push(mid); salvaJ(); ganha(15, 5); ganhaAf('jaci'); somConquista(); if (mid === 'hangar') setTimeout(chegadaIara, 1500);
        const d = document.getElementById('dlg-wos'); if (d) d.style.display = 'none';
        const novo = Object.keys(HEROIS).find(k => k !== 'iara' && HEROIS[k].mod === mid && !(J.herois || []).includes(k));
        const meu = meuPosto();
        if (mid === 'alojamento' && J.fase === 'setor1') { faixa('🛏️ Alojamento pronto! Todos têm onde dormir.', 0); setTimeout(() => J.painelAux ? guiaT('Agora, ar e comida: vamos à estufa!', `Construir ${meu.nome === 'laboratório' ? 'o laboratório' : 'a ' + meu.nome}`, meu.mod) : painelAuxInicio(), 1800); return; }
        if (mid === meu.mod && J.fase === 'setor1') { J.setorPasso = 4; salvaJ(); revelaHeroi(meu.heroi, () => guiaT('Vamos ao primeiro turno?', `Fazer o primeiro turno ${meu.no}`, meu.mod, () => vaiLab())); return; }
        if (mid === 'oficina' && novo === 'jaci') { faixa('🔧 Oficina pronta! Agora dá para fabricar kits de obra.', 0); setTimeout(() => revelaHeroi('jaci', () => dialogo('jaci', 'Oficina de pé! Aqui a gente fabrica os kits de obra para todos os outros prédios. É só me chamar na oficina.', null, 'feliz')), 1200); return; }
        if (novo) { if (pistasDe(novo) >= metaPista(novo)) revelaHeroi(novo); else ganhaPista(novo, 3); return; }
      });
    };
    if (setorCtl && setorCtl.ligado && !J.mods.includes(id) && id !== 'reator') {
      const meu = meuPosto(), nb = bloqueados()[id];
      if (nb) { aviso(`🔒 Este lote libera quando você chegar ao nível ${nb}.`); return; }
      const to = travaOficina(id); if (to && J.fase === 'fim1') { aviso('🔧 ' + to); if (!(J.mods || []).includes('oficina')) setTimeout(() => guiaT('Primeiro a oficina!', 'Construir a oficina', 'oficina'), 500); return; }
      if (J.fase === 'setor1' && id === 'alojamento' && !J.mods.includes('alojamento')) { religa('alojamento', 4, 0); return; }
      if (J.fase === 'setor1' && !J.mods.includes('alojamento')) { guiaT('Primeiro o alojamento!', 'Construir o alojamento', 'alojamento'); return; }
      if (J.fase === 'setor1' && id !== meu.mod) { aviso(`Primeiro ${meu.nome === 'laboratório' ? 'o laboratório' : 'a ' + meu.nome}: é o mais urgente.`); maozinha(meu.mod); return; }
      religa(id, 3, id === meu.mod && J.fase === 'setor1' ? 0 : custoNovo()); return;
    }
    if (J.fase === 'fim1' && (J.mods.includes(id) || id === 'reator')) { painelPredio(id, MOD2K[id] ? () => vaiLab(MOD2K[id]) : id === 'hangar' ? abreHangar : null); return; }
    if (id === meuPosto().mod && J.mods.includes(id)) { vaiLab(); return; }
    if (id === 'hangar' && J.mods.includes('hangar')) { abreHangar(); return; }
    const dono = Object.keys(HEROIS).find(k => HEROIS[k].mod === id && (J.herois || []).includes(k));
    if (dono && J.mods.includes(id)) { dialogo(dono, HEROIS[dono].fala); return; }
    if (J.fase !== 'setor1') {
      const nomes = { estufa: 'A estufa ainda vai ser construída. É dela que vem a comida.', enfermaria: 'A enfermaria abre no nível 2.', alojamento: 'Seu grupo descansa no alojamento.', oficina: 'Na oficina, os engenheiros consertam e constroem.', hangar: 'Do hangar saem os drones de exploração. Religue para atender os sinais da Terra!', reator: 'O reator mantém o oxigênio e as luzes do setor.', comunicacao: 'A torre de comunicação recebe os sinais da Terra para as missões do farol, e fala com os outros setores. É por ela que nascem as alianças.', escuta: 'Na Sala de Escuta, a Cida acolhe os moradores. Cuidar da cabeça também é sobreviver.', refeitorio: 'No refeitório, a comida da estufa vira refeição de verdade. E comer junto faz bem para todo mundo!' };
      if (nomes[id]) aviso(nomes[id]);
    }
  };
  const ligado = J.fase !== 'setor1' || J.setorPasso >= 3;
  J.mods = J.mods || [];
  const chegada = J.fase === 'setor1' && !J.setorPasso;
  const criaS = window.PVSetorPx && window.PIXI && !/[?&]mapa=antigo/.test(location.search) ? window.PVSetorPx.cria : window.PVSetor2D ? window.PVSetor2D.cria : (window.PV3D && window.PV3D.criaSetor);   // mapa novo (PixiJS, artes 3D pintadas); ?mapa=antigo volta ao desenho anterior
  nevUlt = '';
  if (criaS) setorCtl = criaS(ov.querySelector('.s-3d'), { grupo: J.grupo, ligado, aoTocar, aoColetar: coletaGeral, aoIntrusa: e => pvIntrusa(e), decks: decksOn(), aoDeck, aoElevador, herois: heroisMapaLista(), prosp: typeof prosp === 'function' && J.fase === 'fim1' ? prosp() : 100, modulos: J.mods, chegada, bloqueio: bloqueados(), agro: agroStr(), faisca: J.modelo, falas: falasMoradores, mob: mob(), mobRef: mobRef(),
    aoLigar: () => {
      J.setorPasso = 3; J.nec.o2 = 95; salvaJ(); necessidades(); ganha(30, 20);
      const rl = document.createElement('div'); rl.id = 'reat-liga'; rl.innerHTML = '<img src="img/setor/reator-liga.webp" alt=""><b>Reator religado!</b>';
      ov.appendChild(rl); setTimeout(() => { rl.style.opacity = 0; setTimeout(() => rl.remove(), 500); }, 2400);
      setTimeout(() => dialogo('cmd', 'Excelente! O oxigênio voltou. Mas cada módulo do setor precisa ser reconstruído, um por um. E cuide bem da sua equipe: se faltar oxigênio, comida ou saúde, você perde pessoas.', () =>
        dialogo('robo', 'Bip, bip! Energia restabelecida! Mas dormir no chão não parece confortável para humanos. Vamos construir um alojamento?', () => { maozinha('alojamento'); }), 'orgulhosa'), 2900);
    } });
  // (falha de gravidade removida em 28/12/2026: a estação é um corpo único e o giro se mantém por inércia)
  if (J.fase === 'setor1') {
    J.setorPasso = J.setorPasso || 0;
    if (J.setorPasso < 2) setTimeout(() => dialogo('cmd', 'Bem-vindo ao seu distrito. Uma tempestade solar desligou o reator, e o oxigênio está acabando.', () =>
      dialogo('cmd', 'Mande sua equipe religar o reator agora. Toque nele!', () => { J.setorPasso = 1; salvaJ(); maozinha('reator'); }, 'determinada'), 'preocupada'), chegada ? 5200 : 900);
    else if (J.setorPasso === 1) setTimeout(() => maozinha('reator'), 600);
    else if (J.setorPasso === 3 && !J.mods.includes('alojamento') && (J.caixas0 || 0) < 3) quandoCarregar(() => caixasInicio());
    else if (J.setorPasso === 3 && !J.mods.includes('alojamento')) quandoCarregar(() => { if (setorCtl && setorCtl.balao) setTimeout(() => setorCtl.balao('Ufa… que viagem! Onde a gente vai dormir?', 'morador', 3.5), 400); setTimeout(() => guiaT('Chegamos! Primeiro: camas para todo mundo.', 'Construir o alojamento', 'alojamento'), 3800); });
    else if (J.setorPasso === 3 && !J.painelAux && !J.mods.includes(meuPosto().mod)) quandoCarregar(() => painelAuxInicio());
    else if (J.setorPasso === 3) quandoCarregar(() => guiaT('Agora, ar e comida!', `Construir ${meuPosto().nome === 'laboratório' ? 'o laboratório' : 'a ' + meuPosto().nome}`, meuPosto().mod));
    else if (J.setorPasso >= 4) quandoCarregar(() => guiaT('Vamos ao primeiro turno?', `Fazer o primeiro turno ${meuPosto().no}`, meuPosto().mod, () => vaiLab()));
  }
}

// ---------- alarmes (sirene e vibração) ----------
function botaoVibra(pai) {
  if (!('vibrate' in navigator)) return;
  const b = document.createElement('button'); b.className = 'som vib';
  const at = () => { b.textContent = '📳'; b.classList.toggle('off', J.vibra === false); b.setAttribute('aria-label', J.vibra === false ? 'Ligar vibração' : 'Desligar vibração'); };
  b.onclick = (e) => { e.stopPropagation(); J.vibra = J.vibra === false; salvaJ(); at(); if (J.vibra) navigator.vibrate(120); }; at(); pai.appendChild(b);
}
const diaUTC = () => Math.floor(Date.now() / 86400000);
const diaDeFalha = () => diaUTC() % 2 === 0;
let sirene = null;
function sireneLiga() {
  if (!sfxLigado() || sirene) return;
  try {
    blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)(); if (blipCtx.state === 'suspended') blipCtx.resume();
    const o = blipCtx.createOscillator(), o2 = blipCtx.createOscillator(), g = blipCtx.createGain(), lfo = blipCtx.createOscillator(), lg = blipCtx.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 640; o2.frequency.value = 643; lfo.frequency.value = .55; lg.gain.value = 260;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    g.gain.value = 0; g.gain.linearRampToValueAtTime(.13, blipCtx.currentTime + .3);
    o.connect(g); o2.connect(g); g.connect(blipCtx.destination); [o, o2, lfo].forEach(x => x.start());
    sirene = { para: () => { const t = blipCtx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .5); [o, o2, lfo].forEach(x => x.stop(t + .6)); } };
  } catch (e) {}
}
function sireneDesliga() { if (sirene) { sirene.para(); sirene = null; } }
let vibraTm = null;
function vibraAlarme(on) {
  clearInterval(vibraTm); vibraTm = null;
  if (!('vibrate' in navigator) || J.vibra === false) return;
  if (!on) { navigator.vibrate(0); return; }
  navigator.vibrate([400, 200, 400, 200, 800]); vibraTm = setInterval(() => navigator.vibrate([300, 250, 300]), 3500);
}
// ---------- missão do nível 1 ----------
const MISSAO = [
  { k: 'alcool', fala: 'Regra número 1 de todo laboratório: <b>limpe a bancada</b>. Toque no álcool 70%.' },
  { k: 'luvas', fala: 'Agora <b>calce as luvas</b>, para proteger você e a amostra.' },
  { k: 'pipeta', fala: 'Eu trouxe uma amostra de água de um lago que está secando. <b>Pegue a pipeta.</b>' },
  { k: 'ponteiras', fala: 'Toda amostra pede <b>ponteira nova</b>, senão contamina. Toque na caixa de ponteiras.' },
  { k: 'microscopio', fala: 'Perfeito! Pingue uma gota na lâmina e <b>olhe no microscópio</b>.' }
];
const guia = document.createElement('div'); guia.id = 'guia';
guia.innerHTML = `<div class="av"></div><div class="bal"></div>`;
// o balão fica sobre a gaveta, para não cobrir a bancada
const gav = document.querySelector('.gaveta'); gav.style.position = 'relative'; gav.appendChild(guia);
guia.querySelector('.bal').addEventListener('click', () => { guia.style.display = 'none'; });
function mostraGuia(html) {
  guia.querySelector('.av').innerHTML = robo(J.cor);
  guia.querySelector('.bal').innerHTML = html;
  guia.style.display = 'flex';
}
function marca() {
  document.querySelectorAll('.item').forEach(e => e.classList.remove('brilha'));
  const p = MISSAO[J.passo];
  if (J.fase === 'missao1' && p) { const e = document.querySelector(`.item[data-k="${p.k}"]`); if (e) e.classList.add('brilha'); }
}
// redesenhar a bancada apaga o brilho; refaz depois de cada desenho
const desenhaOrig = B.desenha;
B.desenha = function () { desenhaOrig(); marca(); };
function passoMissao() {
  if (typeof tiraCapa === 'function') tiraCapa();
  if (J.fase !== 'missao1') { guia.style.display = 'none'; marca(); return; }
  const p = MISSAO[J.passo];
  if (!p) return;
  B.vira(0);
  mostraGuia(p.fala); marca();
}
B.onToque = (k) => {
  if (J.fase !== 'missao1') return false;
  const p = MISSAO[J.passo];
  if (!p) return false;
  if (k !== p.k) { mostraGuia(`Esse é ${B.ITENS[k].nome.toLowerCase()}. Agora precisamos de outra coisa: ${p.fala}`); return true; }
  ganha(10, 5); B.pop(k);
  J.passo++; salvaJ();
  if (J.passo >= MISSAO.length) { microscopio(); return true; }
  passoMissao();
  return true;
};

// passagem curta ao entrar num posto que já tem ilustração
function entrada(mod, tit, depois) {
  const e = document.createElement('div'); e.id = 'entrada';
  e.innerHTML = `<img src="img/postos/${mod}.webp" alt=""><b>${tit}</b>`;
  app.appendChild(e);
  let foi = false; const vai = () => { if (foi) return; foi = true; e.style.opacity = 0; setTimeout(() => e.remove(), 600); depois && depois(); };
  e.onclick = vai; setTimeout(vai, 1100);
}
// ---------- postos da enfermaria, oficina e estufa (nível 1) ----------
const POSTO_MISSAO = {
  pesq: { tit: 'Laboratório', mod: 'laboratorio', bar: 'o2', itens: {"microscopio": [265, 800, 115, "Microscópio"], "pipeta": [560, 765, 95, "Pipetas"], "ponteiras": [435, 890, 70, "Caixa de ponteiras"], "alcool": [685, 875, 70, "Álcool 70%"], "luvas": [740, 980, 85, "Luvas"], "tubos": [835, 880, 70, "Tubos de ensaio"], "placa": [140, 965, 60, "Placa de Petri"], "caderno": [360, 985, 70, "Caderno de anotações"], "tela": [100, 645, 90, "Tela do computador"]},
    passos: [
      ['alcool', 'Regra número 1 de todo laboratório: <b>limpe a bancada</b>. Toque no álcool 70%.'],
      ['luvas', 'Agora <b>calce as luvas</b>, para proteger você e a amostra.'],
      ['pipeta', 'Eu trouxe uma amostra de água de um lago que está secando. <b>Pegue a pipeta.</b>'],
      ['ponteiras', 'Toda amostra pede <b>ponteira nova</b>, senão contamina. Toque na caixa de ponteiras.'],
      ['microscopio', 'Perfeito! Pingue uma gota na lâmina e <b>olhe no microscópio</b>.']] },
  med: { tit: 'Enfermaria', mod: 'enfermaria', bar: 'saude', itens: {"alcool": [70, 960, 65, "Álcool em gel"], "termometro": [240, 1065, 75, "Termômetro"], "kit": [360, 945, 90, "Kit de primeiros socorros"], "soro": [340, 555, 75, "Soro"], "copo": [755, 1010, 65, "Copo d'água do paciente"], "estetoscopio": [710, 1110, 80, "Estetoscópio"], "maca": [650, 785, 140, "Maca"], "monitor": [110, 625, 85, "Monitor cardíaco"]},
    passos: [
      ['alcool', 'Chegou um sobrevivente com dor de barriga e enjoo. Primeiro, <b>higienize as mãos</b> com o álcool em gel.'],
      ['termometro', 'Agora <b>meça a temperatura</b> dele com o termômetro.'],
      ['estetoscopio', 'Febre alta. <b>Escute o coração e o pulmão</b> com o estetoscópio.'],
      ['soro', 'Ele está desidratado. <b>Ligue o soro</b> para repor a água.'],
      ['copo', 'Ele contou que bebeu água do tanque do setor. <b>Pegue o copo</b> para a gente analisar essa água.']] },
  eng: { tit: 'Oficina', mod: 'oficina', bar: 'o2', itens: {"oculos": [560, 915, 85, "Óculos de proteção"], "chave": [465, 1045, 95, "Chave inglesa"], "lanterna": [810, 980, 80, "Lanterna"], "filtro": [330, 790, 110, "Filtro de água"], "caixa": [810, 745, 90, "Caixa de ferramentas"], "morsa": [585, 760, 70, "Morsa"], "fita": [130, 1030, 60, "Fita isolante"], "fenda": [85, 920, 60, "Chaves de fenda"]},
    passos: [
      ['oculos', 'O sistema de água do setor está falhando. Segurança primeiro: <b>coloque os óculos</b>.'],
      ['chave', 'O problema parece estar no filtro. <b>Pegue a chave inglesa</b> para abrir o cano.'],
      ['lanterna', 'Está escuro aí dentro. <b>Acenda a lanterna</b>.'],
      ['filtro', 'Olha isso: uma gosma verde entupindo o filtro! <b>Toque no filtro</b> para tirá-lo.'],
      ['filtro', 'Precisamos saber o que é essa gosma. <b>Raspe uma amostra</b> do filtro.']] },
  agr: { tit: 'Estufa', mod: 'estufa', bar: 'comida', itens: {"luvas": [815, 1060, 85, "Luvas"], "mudas": [465, 975, 100, "Bandeja de mudas"], "regador": [195, 915, 95, "Regador"], "tanque": [190, 690, 130, "Tanque de irrigação"], "pa": [640, 1030, 85, "Pá"], "canteiro": [800, 730, 110, "Canteiro de tomates"]},
    passos: [
      ['luvas', 'Hora de produzir comida para o setor! <b>Calce as luvas</b>.'],
      ['mudas', 'Agora <b>plante as mudas</b> de feijão no canteiro.'],
      ['regador', 'Ótimo! <b>Regue</b> as mudas.'],
      ['tanque', 'Hmm, a água saiu verde e com cheiro ruim. <b>Olhe o tanque de irrigação</b>.'],
      ['tanque', 'O tanque está tomado por uma camada verde. <b>Colete uma amostra</b> da água.']] }
};
function abrePosto(turno = false, kp) {
  const KP = kp || J.profissao || 'pesq', M1 = POSTO_MISSAO[KP]; if (!M1) return passoMissao();
  if (turno) J.passo = 0;
  let ov = document.getElementById('posto'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'posto';
  ov.innerHTML = `<div class="po-cena"><div class="po-img"><img src="img/postos/${M1.mod}.webp" alt="">${Object.entries(M1.itens).map(([k, [x, y, r]]) => `<button class="po-h" data-k="${k}" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px"></button>`).join('')}</div></div>
    <div class="po-top"><button class="po-volta">← Distrito</button><b>${M1.tit}</b><span>${KP === (J.profissao || 'pesq') ? '⭐ Especialidade' : 'Turno extra'}</span></div>
    <div class="po-guia"><div class="av">${robo(J.cor)}</div><div class="bal"></div></div>`;
  app.appendChild(ov);
  // a ilustração cobre a tela; os pontos de toque acompanham a escala
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  let alvoX = 470;
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight, e = Math.max(w / 941, h / 1672); const tx = Math.min(0, Math.max(w - 941 * e, w / 2 - alvoX * e)); pim.style.transform = `translate(${tx}px,${(h - 1672 * e) / 2}px) scale(${e})`; };
  pim.style.transition = 'transform .7s ease';
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta();
  J.passo = J.passo || 0;
  const bal = ov.querySelector('.bal');
  const mostra = () => {
    ov.querySelectorAll('.po-h').forEach(b => b.classList.toggle('brilha', !!M1.passos[J.passo] && b.dataset.k === M1.passos[J.passo][0]));
    if (M1.passos[J.passo]) { bal.innerHTML = (turno && J.passo === 0 ? '<b>Turno de trabalho!</b> ' : '') + M1.passos[J.passo][1]; alvoX = M1.itens[M1.passos[J.passo][0]][0]; ajusta(); }
  };
  mostra();
  ov.querySelector('.po-volta').onclick = () => { ro.disconnect(); ov.remove(); abreSetor(); };
  ov.querySelectorAll('.po-h').forEach(b => b.onclick = () => {
    const p = M1.passos[J.passo]; if (!p) return;
    if (b.dataset.k !== p[0]) { bal.innerHTML = `Isso é ${M1.itens[b.dataset.k][3].toLowerCase()}. Agora precisamos de outra coisa: ${p[1]}`; return; }
    ganha(10, 5); b.classList.remove('feito'); void b.offsetWidth; b.classList.add('feito');
    J.passo++; J.nec = J.nec || {}; J.nec[M1.bar] = Math.min(100, (J.nec[M1.bar] || 50) + 4); salvaJ();
    if (J.passo >= M1.passos.length && turno) {
      ov.querySelectorAll('.po-h').forEach(x => x.classList.remove('brilha'));
      const nb = { o2: 'oxigênio', comida: 'comida', saude: 'saúde' }[M1.bar];
      const espec = KP === (J.profissao || 'pesq'), bonus = Math.round((20 + 5 * (nv(M1.mod) - 1)) * (1 + descanso() / 100) * (espec ? 1.2 : 1)); J.nec[M1.bar] = Math.min(100, J.nec[M1.bar] + bonus); J.turnos = J.turnos || {}; J.turnos[KP] = Date.now(); if (espec) J.turnoT = Date.now(); setTimeout(() => { ganhaPista(HEROI_DO(M1.mod), espec ? 2 : 1); if ((J.mods || []).includes('escuta')) ganhaPista('cida', 1, true); if (M1.mod === 'estufa' && (J.mods || []).includes('refeitorio')) ganhaPista('bento', 1, true); }, 3000); J.mochila = J.mochila || {}; J.mochila.metal = (J.mochila.metal || 0) + 1; J.mochila.madeira = (J.mochila.madeira || 0) + 1; salvaJ(); ganha(20, Math.round(15 * (1 + descanso() / 100))); ganhaAf(meuPosto().heroi, 2); conta('turnos'); somConquista();
      bal.innerHTML = `Turno concluído! <b>+${bonus} de ${nb}</b>, 1 metal e 1 madeira para o setor. A equipe descansa 2 horas.`;
      setTimeout(() => { ro.disconnect(); ov.remove(); abreSetor(); }, 2600); return;
    }
    if (J.passo >= M1.passos.length) {
      ov.querySelectorAll('.po-h').forEach(x => x.classList.remove('brilha'));
      bal.innerHTML = ehCientista() ? 'Gire o foco do microscópio até a imagem ficar nítida!' : 'Vou usar a minha lente de aumento. Vamos ver o que tem nessa água!';
      setTimeout(() => microscopio(), 1400); return;
    }
    mostra();
  });
}

// ---------- microscópio ----------
function microscopio() {
  guia.style.display = 'none'; marca();
  let ov = document.getElementById('micro');
  if (!ov) { ov = document.createElement('div'); ov.id = 'micro'; app.appendChild(ov); }
  ov.innerHTML = `<p>Arraste o foco até a imagem ficar nítida.</p><canvas></canvas><div class="foco-cx"><span>🔍</span><input class="foco" type="range" min="0" max="100" value="8"><span>🔬</span></div><p class="dica2">&nbsp;</p>`;
  ov.style.display = 'flex';
  const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'), foco = ov.querySelector('.foco'), d2 = ov.querySelector('.dica2');
  const S = 340; cv.width = S * 2; cv.height = S * 2; ctx.scale(2, 2);
  let sem = 11; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const cel = Array.from({ length: 22 }, () => ({ x: rnd() * S, y: rnd() * S, a: rnd() * 6.28, l: 18 + rnd() * 26, v: .2 + rnd() * .4 }));
  const alvoFoco = 60 + Math.round(Math.random() * 20); let achou = false, vivo = true, quaseT = 0;
  function quadro() {
    if (!vivo) return;
    const f = +foco.value, borr = Math.abs(f - alvoFoco) / 7;
    ctx.fillStyle = '#e9f5d8'; ctx.fillRect(0, 0, S, S);
    ctx.filter = `blur(${borr.toFixed(1)}px)`;
    for (const c of cel) {
      c.x += Math.cos(c.a) * c.v; c.y += Math.sin(c.a) * c.v; c.a += (Math.sin(c.x * .05) * .02);
      if (c.x < -30) c.x = S + 30; if (c.x > S + 30) c.x = -30; if (c.y < -30) c.y = S + 30; if (c.y > S + 30) c.y = -30;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
      ctx.fillStyle = '#3f9a55'; ctx.strokeStyle = '#2a6e3b'; ctx.lineWidth = 1.5;
      for (let k = 0; k < c.l / 9; k++) { ctx.beginPath(); ctx.arc(k * 9 - c.l / 2, Math.sin(k * .9 + c.x * .02) * 2, 4.5, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    ctx.filter = 'none';
    if (!achou) { const dist = Math.abs(f - alvoFoco); if (dist < 11) { quaseT += 1 / 60; if (quaseT > .35) d2.textContent = 'Quase… segure aí!'; } else { quaseT = 0; d2.textContent = dist < 25 ? (f < alvoFoco ? 'Está melhorando, continue →' : '← Passou um pouco, volte') : '\u00a0'; } }
    if (!achou && Math.abs(f - alvoFoco) < 11 && quaseT > .6) { achou = true; d2.textContent = 'Nítido! Olha só quanta vida numa gota.'; ganha(20, 10); setTimeout(() => { vivo = false; ov.style.display = 'none'; descoberta(); }, 1600); }
    requestAnimationFrame(quadro);
  }
  quadro();
}

// ---------- cartão de descoberta ----------
function descoberta() {
  let ov = document.getElementById('carta');
  if (!ov) { ov = document.createElement('div'); ov.id = 'carta'; app.appendChild(ov); }
  ov.innerHTML = `<div class="card"><div class="tag">Novo registro no catálogo · nº 001</div><h2>Cianobactérias</h2><i>Filo Cyanobacteria · identificação até grupo, pela forma das células</i><canvas></canvas>
  <details><summary>Toque para saber mais</summary>Cianobactérias foram as primeiras a fazer fotossíntese liberando oxigênio, há mais de 2,4 bilhões de anos. Foram elas que encheram o ar de oxigênio e mudaram o planeta para sempre. Hoje, numa água quente e parada, podem crescer demais e formar florações tóxicas.</details>
  <button class="btn" id="cOk">Guardar no catálogo</button></div>`;
  ov.style.display = 'flex';
  const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'); cv.width = 560; cv.height = 400; ctx.scale(2, 2);
  ctx.fillStyle = '#f6efc9'; ctx.fillRect(0, 0, 280, 200);
  for (let k = 0; k < 12; k++) { ctx.fillStyle = '#3f9a55'; ctx.strokeStyle = '#2a6e3b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(30 + k * 20, 100 + Math.sin(k * .8) * 18, 9, 0, 7); ctx.fill(); ctx.stroke(); }
  ov.querySelector('#cOk').onclick = () => {
    ov.style.display = 'none';
    J.catalogo = J.catalogo || []; if (!J.catalogo.includes('cianobacteria')) J.catalogo.push('cianobacteria');
    ganha(30, 20);
    J.fase = 'fim1'; J.nivel = Math.max(J.nivel || 1, 2); iniciaFreezer(); salvaJ();
    try { B.est.nivel = Math.max(B.est.nivel || 1, 2); B.salva(); B.montaParedes && B.montaParedes(); } catch (e) {}
    { const P = document.getElementById('posto'); if (P) P.remove(); }
    if (!ehCientista()) {
      J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 1; salvaJ();
      J.batizado = true; conta('turnos'); salvaJ(); abreSetor(); correio('relatorios', 'Primeiro turno concluído!', 'A equipe catalogou cianobactérias na água da estufa. Um kit de reparo foi para a sua mochila.'); quandoCarregar(() => faixa('🎉 Primeiro turno concluído! O distrito está funcionando.', 0));
      return;
    }
    // equipamento novo entra sozinho na bancada
    if (!B.est.tem.includes('vortex')) { B.est.tem.push('vortex'); B.autoColoca('vortex'); B.salva(); B.desenha(); B.pop('vortex'); }
    momentoRobo(() => { mostraGuia(`<b>Alerta da estação:</b> florações de cianobactérias estão se espalhando nos lagos que esquentam. Você ganhou um <b>vórtex</b> novo, já coloquei na sua bancada. O nível 2 vem aí!`);
    guia.querySelector('.bal').onclick = () => { guia.style.display = 'none'; }; });
  };
}

// ---------- momentos curtos, espalhados pelo jogo (no lugar da entrevista) ----------
function caixaRobo(html) {
  const ov = document.createElement('div'); ov.id = 'momento';
  ov.innerHTML = `<div class="mm-card"><div class="mm-robo">${robo(J.cor)}</div><div class="mm-corpo">${html}</div></div>`;
  app.appendChild(ov); return ov;
}
// depois da primeira descoberta: uma pergunta rápida e o robô ganha nome e cor
function momentoRobo(depois) {
  if (J.batizado) return depois();
  const P = PERGUNTAS[0];
  const ov = caixaRobo(`<p>Que descoberta! Me conta uma coisa: ${P.q.toLowerCase()}</p><div class="mm-ops">${P.o.map(([r, k], i) => `<button data-i="${i}">${r}</button>`).join('')}</div>`);
  ov.querySelectorAll('.mm-ops button').forEach(b => b.onclick = () => {
    J.perfil[P.o[+b.dataset.i][1]] += 1; salvaJ();
    const corpo = ov.querySelector('.mm-corpo');
    corpo.innerHTML = `<p>Anotado! E já que somos parceiros agora… quer me dar um nome?</p><input maxlength="16" value="${J.robo || 'Faísca'}"><p class="mm-p">E qual visual combina mais comigo?</p>${escolheModelo()}<button class="btn">Pronto!</button>`;
    ligaModelos(corpo, () => { ov.querySelector('.mm-robo').innerHTML = robo(J.cor); });
    corpo.querySelector('.btn').onclick = () => {
      J.robo = (corpo.querySelector('input').value.trim() || 'Faísca').slice(0, 16); J.batizado = true; salvaJ(); hud();
      corpo.innerHTML = `<p><b>${J.robo}</b>! Adorei. Ah, e toque no seu retrato lá em cima quando quiser mudar o seu visual.</p><button class="btn">Combinado</button>`;
      corpo.querySelector('.btn').onclick = () => { ov.remove(); depois(); };
    };
  });
}
function escolheModelo() { return `<div class="mm-mods">${MODELOS.map(m => `<img src="img/faisca2/${m}-normal.webp" data-m="${m}" class="${m === formaFaisca() ? 'on' : ''}" alt="">`).join('')}</div>`; }
function ligaModelos(el, depois) { el.querySelectorAll('.mm-mods img').forEach(i => i.onclick = () => { J.modelo = i.dataset.m; salvaJ(); el.querySelectorAll('.mm-mods img').forEach(x => x.classList.toggle('on', x === i)); depois && depois(); }); }
// visual e nome do líder: tocando no retrato, a qualquer momento
function editarPerfil() {
  const ov = document.createElement('div'); ov.id = 'momento';
  ov.innerHTML = `<div class="mm-card col"><div class="mm-corpo"><p><b>Seu perfil</b></p><input maxlength="18" placeholder="Seu nome no jogo" value="${J.nome || ''}"><div class="av-ed"></div><p class="mm-p">Visual do ${J.robo || 'Faísca'}</p>${escolheModelo()}<button class="btn">Salvar</button></div></div>`;
  app.appendChild(ov); ligaModelos(ov);
  editorAvatar(ov.querySelector('.av-ed'));
  ov.querySelector('.btn').onclick = () => { J.nome = ov.querySelector('input').value.trim().slice(0, 18); salvaJ(); hud(); if (document.getElementById('setor')) necessidades(); ov.remove(); };
}
function abreConfig() {
  const ov = document.createElement('div'); ov.id = 'momento';
  ov.className = 'cfg-ov'; ov.innerHTML = `<div class="cfg-cx"><div class="ph-tit">⚙️ Configurações</div><div class="cfg-corpo"></div><button class="btn claro cfg-x">Fechar</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov); const corpo = ov.querySelector('.cfg-corpo');
  const cf = document.createElement('div'); cf.className = 'pf-cfg'; cf.innerHTML = '<p class="mm-p">🎮 Jogo</p>';
  const lin = (txt, on, fn) => { const b = document.createElement('button'); b.className = 'pf-sw'; const pin = () => { b.innerHTML = `<span>${txt}</span><i class="${on() ? 'on' : ''}"></i>`; }; b.onclick = e => { e.preventDefault(); fn(); pin(); }; pin(); cf.appendChild(b); };
  lin('<img class="cfg-ic" src="img/mg/icone-musica.webp" alt="">Música', () => !M().mudo, () => { M().alternaMudo(); if (!M().mudo && J.fase === 'fim1') { M().inicia(); M().cena('calmo'); } });
  lin('<img class="cfg-ic" src="img/mg/icone-efeitos-sonoros.webp" alt="">Efeitos sonoros', () => sfxLigado(), () => alternaSfx());
  if ('vibrate' in navigator) lin('<img class="cfg-ic" src="img/mg/icone-vibracao.webp" alt="">Vibração', () => J.vibra !== false, () => { J.vibra = J.vibra === false; salvaJ(); if (J.vibra) navigator.vibrate(120); });
  // ☁️ conta: conectar um e-mail para não perder o progresso ao trocar de aparelho
  const ct = document.createElement('div'); ct.className = 'pf-conta'; corpo.appendChild(ct); corpo.appendChild(cf);
  const N = window.PVNuvem;
  const pintaConta = (modo) => {
    if (!N || !N.conta) { ct.innerHTML = ''; return; }
    const c = N.conta();
    if (!c.anonima) { ct.innerHTML = `<p class="mm-p"><img class="cfg-ic" src="img/mg/icone-conta-nuvem.webp" alt="">Sua conta</p><div class="pf-ok">✅ Conectada: <b>${c.email}</b><small>Em outro aparelho, use “Já tenho conta” com este e-mail.</small></div>`; return; }
    const entrar = modo === 'entrar';
    ct.innerHTML = `<p class="mm-p">☁️ ${entrar ? 'Entrar na minha conta' : 'Conectar sua conta'}</p>
      <small class="pf-exp">${entrar ? 'Use o e-mail que você conectou no outro aparelho. Vamos mandar um link de entrada.' : (c.pendente ? `Enviamos um link para <b>${c.pendente}</b>. Abra o e-mail neste aparelho para confirmar.` : 'Salve seu progresso com seu e-mail para jogar em qualquer aparelho. 🎁 Presente: ✦ 50 de pólen e 💎 20!')}</small>
      <div class="pf-em"><input type="email" placeholder="seu@email.com" value="${c.pendente || ''}"><button class="pf-env">${entrar ? 'Mandar link' : 'Conectar'}</button></div>
      <button class="pf-troca">${entrar ? '← Conectar este aparelho' : 'Já tenho conta'}</button>`;
    ct.querySelector('.pf-troca').onclick = e => { e.preventDefault(); pintaConta(entrar ? '' : 'entrar'); };
    if (N.provedores) N.provedores().then(l => { if (!l.length || !document.body.contains(ct)) return; const NOME = { google: 'Google', facebook: 'Facebook', apple: 'Apple' };
      const box = document.createElement('div'); box.className = 'pf-prov'; box.innerHTML = l.map(p => `<button data-p="${p}" class="pf-p-${p}"><img src="img/mg/login-${p}.svg" alt="" onerror="this.remove()">${entrar ? 'Entrar' : 'Continuar'} com ${NOME[p]}</button>`).join('') + '<small>ou com e-mail:</small>';
      ct.insertBefore(box, ct.querySelector('.pf-em'));
      box.querySelectorAll('button').forEach(b => b.onclick = async ev => { ev.preventDefault(); b.disabled = true; try { if (entrar) N.entrarProvedor(b.dataset.p); else await N.conectaProvedor(b.dataset.p); } catch (er) { b.disabled = false; aviso('Não deu: ' + er.message); } }); });
    ct.querySelector('.pf-env').onclick = async e => { e.preventDefault(); const em = ct.querySelector('input').value.trim(), b = e.target;
      if (!/^\S+@\S+\.\S+$/.test(em)) { aviso('Confira o e-mail.'); return; }
      b.disabled = true; b.textContent = '…';
      try { if (entrar) { await N.entrarEmail(em); aviso('📧 Link enviado! Abra o e-mail neste aparelho para entrar.'); } else { await N.conecta(em); aviso('📧 Enviamos um link para ' + em + '. Abra para confirmar.'); } pintaConta(modo); }
      catch (er) { aviso('Não deu: ' + er.message); b.disabled = false; b.textContent = entrar ? 'Mandar link' : 'Conectar'; } };
  };
  pintaConta();
  const rz = document.createElement('button'); rz.className = 'pf-zera'; rz.textContent = '🔄 Começar de novo';
  rz.onclick = async e => { e.preventDefault();
    if (!rz.dataset.ok) { rz.dataset.ok = 1; rz.textContent = '⚠️ Toque de novo para apagar todo o progresso'; rz.classList.add('perigo'); setTimeout(() => { if (document.body.contains(rz)) { delete rz.dataset.ok; rz.textContent = '🔄 Começar de novo'; rz.classList.remove('perigo'); } }, 5000); return; }
    rz.disabled = true; rz.textContent = 'Apagando…';
    try { if (window.PVNuvem && window.PVNuvem.zera) await window.PVNuvem.zera(); } catch (er) {}
    location.href = location.pathname + '?novo'; };
  const at = document.createElement('button'); at.className = 'pf-zera'; at.textContent = '✨ Atualizar o jogo';
  at.onclick = e => { e.preventDefault(); at.textContent = 'Atualizando…'; location.reload(); };
  cf.insertBefore(at, rz.parentNode === cf ? rz : null);
  cf.appendChild(rz);
  ov.querySelector('.cfg-x').onclick = () => ov.remove();
}
const forcaDistrito = () => { const P = J.pred || {}, A = J.agro || {}; let f = 0;
  for (const m of (J.mods || [])) f += 300 + 150 * ((P[m] || 1) - 1);
  f += 500 * ((P.reator || 1) - 1) + 40 * (J.sobreviventes || 12) + 250 * ['A', 'B', 'C', 'D'].reduce((a, k) => a + (A[k] || 0), 0) + 600 * (J.herois || []).length + (J.forcaExtra || 0);   // forcaExtra: conquistas, vitórias e pesquisas
  return f; };
function painelPerfil() {
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'perf';
  (document.getElementById('setor') || app).appendChild(ov);
  const pinta = () => {
    const c = window.PVNuvem && window.PVNuvem.conta ? window.PVNuvem.conta() : { anonima: true };
    let uid = ''; try { const ss = JSON.parse(localStorage.getItem('pv-sessao')); uid = ss && ss.user && ss.user.id ? ss.user.id.replace(/-/g, '').slice(0, 8).toUpperCase() : ''; } catch (e) {}
    const nvl = J.nivel || 1, xp = J.xp || 0, pct = nvl >= NV_MAX ? 100 : Math.round((xp % 250) / 2.5), st = J.stats || {}, dias = J.novIni ? Math.floor((Date.now() - J.novIni) / 864e5) + 1 : 1;
    const F = n => n.toLocaleString('pt-BR');
    ov.innerHTML = `<div class="pf-cab"><div class="pf-av">${avatar(J.av, 96)}<em>${nvl}</em></div>
        <div class="pf-id"><b>${J.nome || 'Líder'}</b><span>Líder do distrito${uid ? ` · ID ${uid}` : ''}</span><span>${c.anonima ? '☁️ Conta não conectada' : '☁️ ' + c.email}</span>
        <div class="pf-xp"><i style="width:${pct}%"></i><small>Nível ${nvl}${nvl < NV_MAX ? ` · ${xp % 250}/250 XP` : ' · máximo'}</small></div></div></div>
      <div class="pf-forca"><span>⚡ Força do distrito</span><b>${F(forcaDistrito())}</b></div>
      <div class="pf-st">
        <div><i>👥</i><b>${J.sobreviventes || 12}</b><small>Moradores</small></div>
        <div><i>🚀</i><b>${J.resg ? J.resg.salvos : 0}</b><small>Resgatados</small></div>
        <div><i>🦸</i><b>${(J.herois || []).length}</b><small>Heróis</small></div>
        <div><i>🏗️</i><b>${st.melhorias || 0}</b><small>Melhorias</small></div>
        <div><i>🤖</i><b>${st.drones || 0}</b><small>Drones</small></div>
        <div><i>📅</i><b>${dias}</b><small>Dias no distrito</small></div>
      </div>
      <div class="pf-bts"><button data-b="ed"><i><img class="cfg-ic" src="img/mg/icone-editar-visual.webp" alt=""></i>Editar visual</button><button data-b="con"><i><img class="cfg-ic" src="img/hud/conquistas.webp" alt=""></i>Conquistas</button><button data-b="cfg"><i><img class="cfg-ic" src="img/expl/configuracao.webp" alt=""></i>Configurações</button></div>
      <button class="btn claro pf-x">Fechar</button>`;
    ov.querySelector('.pf-x').onclick = () => ov.remove();
    ov.querySelector('[data-b=ed]').onclick = () => { editarPerfil(); const t = setInterval(() => { if (!document.getElementById('momento')) { clearInterval(t); if (document.body.contains(ov)) pinta(); } }, 400); };
    ov.querySelector('[data-b=cfg]').onclick = () => { abreConfig(); const t = setInterval(() => { if (!document.getElementById('momento')) { clearInterval(t); if (document.body.contains(ov)) pinta(); } }, 400); };
    ov.querySelector('[data-b=con]').onclick = () => aviso('🏆 Conquistas chegam em breve!');
  };
  pinta();
}
// ---------- botões e início ----------
const fAv = document.getElementById('fotoAv'); if (fAv) { fAv.style.cursor = 'pointer'; fAv.onclick = editarPerfil; }
const bS = document.getElementById('bSetor'); if (bS) bS.onclick = () => { guia.style.display = 'none'; abreSetor(); };
document.getElementById('bAbertura').onclick = () => abertura(() => { M().para(2); }, false);
document.getElementById('bNivel').onclick = () => {
  if (J.fase === 'fim1') { mostraGuia('O nível 2 ainda está sendo construído. Enquanto isso, você pode arrumar sua bancada do seu jeito!'); return; }
  if (J.fase === 'setor1') { abreSetor(); return; }
  J.fase = 'missao1'; J.passo = 0; salvaJ(); abrePosto();
};
hud();
function inicio0() {
  if (J.fase === 'abertura') abertura(() => { J.fase = 'carta'; salvaJ(); inicio0(); }, true);
  else if (J.fase === 'carta') { M().inicia(); M().cena('calmo'); carta(() => { J.fase = 'prologo1'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'prologo1') { M().inicia(); M().cena('calmo'); cenasPrologo(0, 2, () => { J.fase = 'conversa'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'conversa') { M().inicia(); M().cena('calmo'); conversa(() => { J.fase = 'zerog'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'zerog') { M().inicia(); reatorZeroG(() => { J.fase = 'prologo2'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'prologo2') { M().inicia(); M().cena('calmo'); videoAbertura(() => { J.fase = 'setor1'; J.setorPasso = 3; J.nec = J.nec || { o2: 95, comida: 70, saude: 80 }; J.nec.o2 = 95; salvaJ(); inicio0(); }); }
  else if (J.fase === 'setor1') abreSetor();
  else if (J.fase === 'missao1') abrePosto();
  else if (!ehCientista()) abreSetor();
  else passoMissao();
}
// tela de abertura com o logo Seed Station (toque para pular)
function abertura(fim) {
  const ov = document.createElement('div'); ov.id = 'logo-abre';
  ov.style.cssText = 'position:absolute;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(120% 80% at 50% 40%,#fbf6ea 0%,#f1e6cf 60%,#e4d3b0 100%);transition:opacity .6s';
  ov.innerHTML = '<img src="img/seed-station-logo.webp" alt="Seed Station" style="width:min(82%,420px);filter:drop-shadow(0 10px 18px rgba(120,80,30,.25));animation:logoEntra 1.1s ease-out both"><div style="font:700 13px Nunito,system-ui;color:#8a6a3a;letter-spacing:.5px;opacity:.85">por MEG</div><style>@keyframes logoEntra{from{opacity:0;transform:translateY(18px) scale(.92)}to{opacity:1;transform:none}}</style>';
  app.appendChild(ov); let foi = false; const sai = () => { if (foi) return; foi = true; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 600); };
  ov.onclick = sai; setTimeout(sai, 2600);
}
// capa escura por cima da bancada: quem não é cientista nunca vê a bancada piscar entre as telas
const capa = document.createElement('div'); capa.id = 'capa-fundo';
if (!(ehCientista() && J.fase === 'fim1')) app.appendChild(capa); else if (window.carregaBancada) window.carregaBancada();
function tiraCapa() { capa.remove(); if (window.carregaBancada) window.carregaBancada(); }
function inicio() { abertura(inicio0); }
inicio();   // o módulo 3D (three.js) saiu: as cenas são pintadas e o mapa usa PixiJS
// ---------- tempo real: as barras caem com as horas (relógio universal) ----------
const TURNO = 2 * 3600000;
const CONSUMO = { o2: 4, comida: 2, saude: 1.5 }; // por hora, para 12 pessoas
function taxas() {
  const m = J.mods || [], hr = J.herois || [], k = (J.sobreviventes || 12) / 12, reat = (J.setorPasso || 0) >= 3;
  const prod = { o2: (reat ? 3 + (nv('reator') - 1) : 0) + (m.includes('estufa') ? 1 : 0), comida: (m.includes('estufa') ? 3 + (nv('estufa') - 1) : 0) + (hr.includes('damiao') ? 1 : 0), saude: (m.includes('enfermaria') ? 1.5 + (nv('enfermaria') - 1) * .5 : 0) + (hr.includes('tome') ? .5 : 0) };
  const ag = agroEst(); prod.comida += [0, .5, 1, 2][ag.C]; prod.o2 += [0, .3, .6, 1][ag.D] + [0, .2, .4, .6][ag.C]; prod.saude += [0, .2, .5, 1][ag.A];
  if (J.florDistrito) for (const c in prod) prod[c] *= 1.05;
  if (typeof cxLib === 'function' && cxLib() && satisfacao() >= 75) for (const c in prod) prod[c] *= 1.1;
  const r = {}; for (const c in CONSUMO) r[c] = Math.round((prod[c] - CONSUMO[c] * k * (c === 'comida' && m.includes('refeitorio') ? 1 - (.1 + .05 * (nv('refeitorio') - 1)) * (hr.includes('bento') ? 1.5 : 1) : 1)) * 10) / 10; return r;
}
function perde1() {
  const g = J.grupo || {}; const k = Object.keys(g).sort((a, b) => g[b] - g[a])[0];
  if (k && g[k] > 0) g[k]--; J.sobreviventes = Math.max(0, (J.sobreviventes || 12) - 1);
}
function passaTempo() {
  const agora = Date.now();
  if (J.fase !== 'fim1' || !J.nec) { J.necT = agora; return null; }
  if (!J.necT) { J.necT = agora; salvaJ(); return null; }
  let h = (agora - J.necT) / 3600000; if (h < 1 / 360) return null; h = Math.min(h, 48);
  const antes = { ...J.nec }, tx = taxas();
  // quanto tempo, dentro deste intervalo, alguma barra passou zerada
  let zerado = 0; for (const c in CONSUMO) { const v = J.nec[c]; if (tx[c] < 0) zerado = Math.max(zerado, h - v / -tx[c]); }
  for (const c in CONSUMO) J.nec[c] = Math.max(0, Math.min(100, J.nec[c] + tx[c] * h));
  let perdas = 0;
  if (zerado > 0) { J.semT = (J.semT || 0) + zerado; while (J.semT >= 6 && (J.sobreviventes || 12) > 4) { J.semT -= 6; perdas++; perde1(); } } else J.semT = 0;
  J.necT = agora; salvaJ();
  return { h, antes, perdas };
}
function alerta() {
  const n = J.nec || {}, b = Object.keys(CONSUMO).filter(c => n[c] < 25);
  if (!b.length) return '';
  const nm = { o2: 'o oxigênio', comida: 'a comida', saude: 'a saúde' };
  return `Atenção: ${b.map(c => nm[c]).join(' e ')} está acabando! Faça turnos nos prédios, mande drones atrás de suprimentos ou compre na Loja.`;
}
setInterval(() => { checaResgate(); const r = passaTempo(); if (r && document.getElementById('setor')) { necessidades(); if (r.perdas) dialogo('robo', alerta() || 'Perdemos alguém por falta de recursos.'); } }, 30000);

// ---------- evolução dos prédios (níveis 1 a 7) ----------
const NOMEP = { escola: 'Escola de Pilotos', reator: 'Reator', laboratorio: 'Laboratório', enfermaria: 'Enfermaria', oficina: 'Oficina', estufa: 'Estufa', alojamento: 'Alojamento', comunicacao: 'Central de comunicação', hangar: 'Hangar', escuta: 'Sala de Escuta', refeitorio: 'Refeitório' };
const nv = id => (J.pred || {})[id] || 1;
// nível em que cada lote recebe oxigênio (depende da profissão do líder)
const LIBERA = () => { const meu = meuPosto().mod, o = ['estufa', 'enfermaria', 'oficina', 'laboratorio'].filter(x => x !== meu); return { reator: 1, alojamento: 1, [meu]: 1, [o[0]]: 2, [o[1]]: 2, [o[2]]: 3, hangar: 3, comunicacao: 4, escuta: 4, refeitorio: 3 }; };
const bloqueados = () => { const L = LIBERA(), n = nivelJog(), m = {}; for (const [id, v] of Object.entries(L)) if (v > n && !(J.mods || []).includes(id)) m[id] = v; return m; };
const custoNovo = () => { const meu = meuPosto().mod, extra = (J.mods || []).filter(x => x !== 'alojamento' && x !== meu).length; return Math.min(320, 20 * 2 ** extra); };
const atualizaO2 = () => { try { if (setorCtl && setorCtl.bloqueio) setorCtl.bloqueio(bloqueados()); } catch (e) {} };
const nivelJog = () => Math.min(NV_MAX, Math.max(J.nivel || 1, 1 + Math.floor((J.xp || 0) / 250)));
// alojamento: nível 1 = 6 beliches (2 por quarto) = 12 vagas; cada nível acrescenta 2 beliches
const nBeliches = (n = nv('alojamento')) => 6 + 2 * (n - 1);
const capAloj = () => (J.mods || []).includes('alojamento') ? 2 * nBeliches() : 12;
const beliches = () => { J.beliches = J.beliches || []; while (J.beliches.length < nBeliches()) J.beliches.push(1); return J.beliches; };
// mobília do alojamento N1 (kit modular do GPT): 0 = não montado, 1 = montado, 2 = melhorado
const MOBILIA = [
  ['beliche-1', 'Beliche 1', '🛏️', 1], ['beliche-2', 'Beliche 2', '🛏️', 1], ['beliche-3', 'Beliche 3', '🛏️', 1], ['beliche-4', 'Beliche 4', '🛏️', 1], ['beliche-5', 'Beliche 5', '🛏️', 1], ['beliche-6', 'Beliche 6', '🛏️', 1],
  ['tapete', 'Tapete', '🧶', 1], ['convivencia', 'Sofá e mesa de descanso', '🛋️', 1], ['higiene', 'Banheiro', '🚿', 1], ['decoracao', 'Plantas e lembranças', '🪴', 0]];
const MOB_UP = { 'beliche': 'enxoval novo', tapete: 'tapete macio', convivencia: 'sofá confortável', higiene: 'banheiro reformado' };
const MOB_REF = [['mesa-1', 'Mesa 1 (4 lugares)', '🍽️', 1], ['mesa-2', 'Mesa 2 (4 lugares)', '🍽️', 1], ['cozinha', 'Cozinha', '🍳', 1], ['balcao', 'Balcão de servir', '🥗', 1], ['despensa', 'Despensa', '🥫', 1], ['conforto', 'Plantas e passadeira', '🪴', 0]];
const MOB_UP_REF = { mesa: 'almofadas e refeição na mesa', cozinha: 'panelas e temperos', balcao: 'bandejas de comida', despensa: 'caixas e frutas' };
const mobRef = () => { if (!J.mobRef) { J.mobRef = {}; for (const [k] of MOB_REF) J.mobRef[k] = 0; } if (!J.mobRefOk && (J.mods || []).includes('refeitorio')) { J.mobRef['mesa-1'] = Math.max(1, J.mobRef['mesa-1'] || 0); J.mobRefOk = true; } return J.mobRef; };
const mobRefPronta = () => { const m = mobRef(); return MOB_REF.every(([k, , , req]) => !req || m[k] >= 2); };
const mob = () => { if (!J.mob) { J.mob = {}; for (const [k] of MOBILIA) J.mob[k] = 0; } if (!J.mobOk && (J.mods || []).includes('alojamento')) { for (const [k] of MOBILIA) if (k.startsWith('beliche')) J.mob[k] = Math.max(1, J.mob[k] || 0); J.mobOk = true; } return J.mob; };
const custoMob = (k, e) => k === 'decoracao' ? { madeira: 2, metal: 0, cred: 30 } : e === 1 ? { madeira: k.startsWith('beliche') ? 3 : 4, metal: 1, cred: 10 } : { madeira: k.startsWith('beliche') ? 4 : 5, metal: 2, cred: 25 };
const mobPronta = () => { const m = mob(); return MOBILIA.every(([k, , , req]) => !req || m[k] >= 2); };
const descanso = () => { if (!(J.mods || []).includes('alojamento')) return 0; const m = mob(); return MOBILIA.reduce((a, [k]) => a + (k === 'decoracao' ? (m[k] ? 3 : 0) : k.startsWith('beliche') ? (m[k] >= 2 ? 2 : 0) : [0, 2, 4][m[k] || 0]), 0); };   // % a mais nos turnos
const mobStr = () => JSON.stringify(mob());
const custoBeliche = l => { const f = pq('mais-vagas') ? .8 : 1; return { madeira: Math.ceil(2 * l * f), metal: Math.ceil(l * f), cred: Math.ceil(10 * l * f) }; };
const NV_MAX = 10;
const TEMPO_OBRA = [0, 0, .1, 1, 2, 5, 10, 20, 40, 90, 180]; // minutos para chegar ao nível N (começo rápido, como no WOS)
const GRATIS_MS = 0;   // sem "concluir grátis": a obra termina no tempo dela ou com aceleradores
const custoObra = n => ({ kit: kitsNivel(n), metal: 4 * (n - 1), madeira: 3 * (n - 1), cred: 25 * (n - 1), min: TEMPO_OBRA[n] * Math.max(.5, 1 - .07 * (nv('oficina') - 1)) * ((J.herois || []).includes('jaci') ? .7 : 1) * (pq('obras-rapidas') ? .9 : 1) });
const obrasMax = () => (nv('reator') >= 3 ? 2 : 1) + ((J.filaExtra || 0) > Date.now() ? 1 : 0) + (J.solar && J.solar.ok ? 1 : 0);   // a tempestade solar (cap. 5) libera a segunda fila
function efeito(id, n) {
  switch (id) {
    case 'reator': return `Oxigênio +${2 + n}/h · prédios até o nível ${n}${n >= 3 ? ' · 2 obras ao mesmo tempo' : ''}`;
    case 'estufa': return `Comida +${2 + n}/h · turno +${15 + 5 * n} de comida`;
    case 'enfermaria': return `Saúde +${(1 + .5 * n).toString().replace('.', ',')}/h · turno +${15 + 5 * n} de saúde`;
    case 'laboratorio': return `Turno +${15 + 5 * n} · descobertas mais ricas`;
    case 'oficina': return `${n > 1 ? `Obras ${Math.min(50, 7 * (n - 1))}% mais rápidas` : 'Obras no ritmo normal'} · turno +${15 + 5 * n}`;
    case 'alojamento': return `${nBeliches(n)} beliches · ${2 * nBeliches(n)} vagas`;
    case 'comunicacao': return `+${Math.min(5, n - 1)} sinais extras por dia no mapa`;
    case 'refeitorio': return `Refeições: a turma gasta ${10 + 5 * (n - 1)}% menos comida${n >= 3 ? ' · mais conversa e bem-estar' : ''}`;
    case 'escuta': return n >= 3 ? 'Atendimento, café e convivência para os moradores' : 'Atendimento individual e acolhimento dos moradores';
    case 'hangar': return `${2 + Math.floor((n - 1) / 2)} drones · tanque de ${6 + n - 1} · +1 combustível a cada 90 min`;
  }
  return '';
}
function aviso(t) { const g = document.createElement('div'); g.className = 'aviso'; if (/<img class="ic/.test(t) && !/<(?!img class="ic)/.test(t.replace(/<img class="ic[^>]*>/g, ""))) g.innerHTML = t; else g.textContent = t; app.appendChild(g); setTimeout(() => g.remove(), 3800); }
function conta(k, n = 1) {
  J.stats = J.stats || {}; J.stats[k] = (J.stats[k] || 0) + n;
  const d = hoje(); if (!J.diario || J.diario.dia !== d) J.diario = { dia: d, pegos: [] };
  J.diario[k] = (J.diario[k] || 0) + n; salvaJ(); pontoEventos();
}
// ---------- agrofloresta em sucessão (4 áreas em volta do deck, estágios 0 a 3) ----------
const AGRO = {
  A: { nome: 'Lagoa e margem', ic: '💧', ef: e => e ? `Saúde +${[0, .2, .5, 1][e].toString().replace('.', ',')}/h · ${['', 'brejo com plantas pioneiras', 'lagoa com água: chegam capivaras e peixes', 'lagoa madura com vitórias-régias'][e]}` : 'Depressão seca, solo exposto' },
  B: { nome: 'Viveiro de mudas', ic: '🌱', ef: e => e ? `Mudas para o plantio: libera o estágio ${e + 1} das outras áreas · plantio ${15 * e}% mais rápido${e >= 2 ? ' · as araras passam a visitar' : ''}` : 'Sem mudas: nada pode ser plantado além do primeiro estágio' },
  C: { nome: 'Agrofloresta produtiva', ic: '🍌', ef: e => e ? `Comida +${[0, .5, 1, 2][e].toString().replace('.', ',')}/h · oxigênio +${[0, .2, .4, .6][e].toString().replace('.', ',')}/h · ${['', 'adubação verde e mudas', 'bananas, mamões e canteiros', 'cacau, frutíferas e sombra'][e]}` : 'Terra degradada' },
  D: { nome: 'Recuperação ambiental', ic: '🦋', ef: e => e ? `Oxigênio +${[0, .3, .6, 1][e].toString().replace('.', ',')}/h · ${['', 'pioneiras segurando o solo', 'mata jovem: voltam pássaros e insetos', 'mata recuperada, cheia de vida'][e]}` : 'Solo erodido' } };
const ESTAGIO = ['vazio', 'pioneiras', 'secundárias', 'madura'];
const agroEst = () => { J.agro = J.agro || { A: 0, B: 0, C: 0, D: 0 }; return J.agro; };
const agroStr = () => { const a = agroEst(); return 'ABCD'.split('').map(k => k + (a[k] || 0)).join(''); };
const custoAgro = (k, e) => ({ madeira: [0, 3, 8, 16][e], metal: [0, 0, 3, 8][e], cred: [0, 15, 50, 140][e], min: [0, .5, 3, 30][e] * (1 - (k === 'B' ? 0 : .15 * agroEst().B)) * ((J.herois || []).includes('damiao') ? .7 : 1) * (pq('mudas-fortes') ? .75 : 1) });
let nevUlt = '';
const nevoaAgro = () => { if (!setorCtl || !setorCtl.nevoa) return; const A = agroEst(), m = {}; for (const k of 'ABCD') m[k] = J.fase !== 'fim1' || (!(A[k] > 0) && !!agroLib(k, 1) && !(J.obras || []).some(o => o.id === 'agro-' + k)); const sg = JSON.stringify(m); if (sg !== nevUlt) { nevUlt = sg; setorCtl.nevoa(m); } };
const obraAgro = () => (J.obras || []).find(o => String(o.id).startsWith('agro-'));
const obrasPred = () => (J.obras || []).filter(o => !String(o.id).startsWith('agro-'));
// liberação da agrofloresta por etapas (a "ilha" do distrito)
const agroLib = (k, e) => { const r = nv('reator'), m = J.mods || [], A = agroEst(), dr = (J.stats || {}).drones || 0;
  if (e === 1 && A[k] >= 1) return '';
  if (k === 'B') { if (!m.includes('estufa')) return 'O viveiro precisa da estufa funcionando: é de lá que saem as primeiras mudas.'; if (r < 2) return 'Libera com o Reator no nível 2.'; }
  if (k === 'C' && e === 1) { if (r < 3) return 'Libera com o Reator no nível 3.'; if (A.B < 1) return 'Plante primeiro o viveiro: sem mudas não tem agrofloresta.'; }
  if (k === 'A' && e === 1) { if (r < 5) return 'Libera com o Reator no nível 5. A água da lagoa vem do gelo que os drones trazem de fora.'; if (!m.includes('hangar') || dr < 1) return 'Mande os drones do hangar buscar gelo: é dessa água que a lagoa vai encher.'; }
  if (k === 'D' && e === 1) { if (r < 6) return 'Libera com o Reator no nível 6, quando a estação começa a receber espécies resgatadas.'; if (!m.includes('laboratorio')) return 'Precisa do laboratório monitorando a área por DNA ambiental.'; }
  if (e === 3 && r < 6) return 'O estágio maduro libera com o Reator no nível 6.';
  return ''; };
function painelAgro(id) {
  const k = id.slice(5), A = AGRO[k], e = agroEst()[k] || 0, prox = e + 1, c = prox <= 3 ? custoAgro(k, prox) : null, M = J.mochila || {};
  const obra = (J.obras || []).find(o => o.id === id), outra = obraAgro();
  let trava = '';
  if (!c) trava = 'Estágio máximo: área recuperada!';
  else if (agroLib(k, prox)) trava = agroLib(k, prox);
  else if (k !== 'B' && prox > 1 && agroEst().B < prox - 1) trava = `Precisa do Viveiro de mudas no estágio ${prox - 1} para ter mudas.`;
  else if (!obra && outra) trava = 'A equipe de plantio já está trabalhando em outra área. Espere terminar.';
  const falta = c && (M.madeira || 0) < c.madeira ? 'madeira' : c && (M.metal || 0) < c.metal ? 'metal' : c && J.cred < c.cred ? 'créditos' : '';
  const chip = (ic, v, tem) => v ? `<span class="pr-c ${tem < v ? 'falta' : ''}"><img src="img/ic/${ic}.webp" alt="">${tem}/${v}</span>` : '';
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio';
  ov.innerHTML = `<div class="pr-cx"><button class="pr-x">×</button>
    <div class="pr-cab"><div style="font-size:34px">${A.ic}</div><div><b>${A.nome}</b><span>Estágio ${e} de 3 · ${ESTAGIO[e]}</span></div></div>
    <div class="pr-ef"><div><small>Agora</small>${A.ef(e)}</div>${c ? `<div class="pr-nx"><small>Estágio ${prox} · ${ESTAGIO[prox]}</small>${A.ef(prox)}</div>` : ''}</div>
    ${obra ? `<div class="pr-obra">🌱 Plantando o estágio ${obra.para} · termina em <b class="pr-t">${fmt(obra.fim - Date.now())}</b></div><button class="btn pr-acel">${obra.fim - Date.now() <= GRATIS_MS ? '✨ Concluir grátis' : '⏩ Acelerar plantio'}</button>`
      : c ? `<div class="pr-custo">${chip('madeira', c.madeira, M.madeira || 0)}${chip('metal', c.metal, M.metal || 0)}${chip('moeda', c.cred, J.cred)}<span class="pr-c">⏱️ ${c.min < 60 ? Math.round(c.min) + ' min' : (c.min / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h'}</span></div>
      ${trava ? `<p class="pr-trava">🔒 ${trava}</p>` : falta ? `<p class="pr-trava">Falta ${falta}. Ela vem dos turnos, dos drones e da Loja.</p>` : ''}
      <button class="btn pr-sobe" ${trava || falta ? 'disabled' : ''}>🌱 Plantar estágio ${prox}</button>` : `<p class="pr-trava">🌳 ${trava}</p>`}
    <p style="font-size:12px;opacity:.75;margin:8px 0 0">A agrofloresta é do lote: se o distrito se mudar, ela fica e vira área de regeneração.</p></div>`;
  if (obra) ov.dataset.obra = obra.fim;
  document.getElementById('setor').appendChild(ov);
  const fecha = () => ov.remove();
  ov.querySelector('.pr-x').onclick = fecha; ov.onclick = ev => { if (ev.target === ov) fecha(); };
  const sb = ov.querySelector('.pr-sobe');
  if (sb && !sb.disabled) sb.onclick = () => {
    J.mochila.madeira = (J.mochila.madeira || 0) - c.madeira; J.mochila.metal = (J.mochila.metal || 0) - c.metal; J.cred -= c.cred;
    J.obras = J.obras || []; J.obras.push({ id, para: prox, fim: Date.now() + c.min * 60000 }); salvaJ(); hud(); fecha(); verificaObras();
    if ((J.herois || []).includes('damiao')) dialogo('damiao', `Bora plantar! ${A.nome}: estágio ${prox} vem aí. Terra boa é terra coberta.`); else aviso(`🌱 Plantio iniciado: ${A.nome}`);
  };
  const ac = ov.querySelector('.pr-acel'); if (ac) ac.onclick = () => { fecha(); if (obra.fim - Date.now() <= GRATIS_MS) { obra.fim = Date.now(); verificaObras(); } else acelerar(obra, `${A.nome} · estágio ${obra.para}`); };
}
function verificaObras() {
  J.obras = J.obras || []; let mud = false; const f0 = typeof forcaDistrito === 'function' ? forcaDistrito() : 0, feitas = [];
  for (const o of J.obras.slice()) if (Date.now() >= o.fim) {
    J.obras = J.obras.filter(x => x !== o); mud = true;
    if (String(o.id).startsWith('agro-')) { const k = o.id.slice(5); agroEst()[k] = o.para; ganha(8 * o.para, 5); conta('plantios'); somConquista(true); feitas.push(`🌳 ${AGRO[k].nome}: estágio ${o.para}`); if (setorCtl && setorCtl.agro) setorCtl.agro(agroStr()); continue; }
    J.pred = J.pred || {}; J.pred[o.id] = o.para;
    ganha(10 * o.para, 5); conta('melhorias'); somConquista(true); feitas.push(`🏗️ ${NOMEP[o.id]} chegou ao nível ${o.para}`); correio('relatorios', `Obra concluída: ${NOMEP[o.id]}`, `${NOMEP[o.id]} chegou ao nível ${o.para}.`); if (setorCtl && setorCtl.flash) setorCtl.flash(o.id);
  }
  if (mud) { salvaJ(); if (document.getElementById('setor')) necessidades(); }
  if (feitas.length) faixa(feitas.join(' · '), typeof forcaDistrito === 'function' ? forcaDistrito() - f0 : 0);
  if (setorCtl && setorCtl.badge && document.getElementById('setor') && J.fase === 'fim1')
    for (const id of Object.keys(NOMEP)) {
      const o = J.obras.find(x => x.id === id), ativo = id === 'reator' || (J.mods || []).includes(id);
      setorCtl.badge(id, o ? `🔨 ${fmt(o.fim - Date.now())}` : ativo ? `Nv ${nv(id)}` : '');
      if (ativo && setorCtl.visual) setorCtl.visual(id, nv(id));
    }
  if (setorCtl && setorCtl.badge && document.getElementById('setor') && J.fase === 'fim1') for (const k of 'ABCD') { const o = J.obras.find(x => x.id === 'agro-' + k); setorCtl.badge('agro-' + k, o ? `🔨 ${fmt(o.fim - Date.now())}` : ''); }
  if (document.getElementById('setor')) nevoaAgro();
  const pp = document.getElementById('predio'); if (pp && pp.dataset.obra) pp.querySelector('.pr-t').textContent = fmt(+pp.dataset.obra - Date.now());
}
setInterval(verificaObras, 1000);
function painelPredio(id, entrar) {
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio';
  const n = nv(id), prox = n + 1, c = prox <= NV_MAX ? custoObra(prox) : null, M = J.mochila || {};
  const chefe = Object.keys(HEROIS).find(k => HEROIS[k].mod === id && (J.herois || []).includes(k));
  const obra = (J.obras || []).find(o => o.id === id);
  let trava = '';
  if (!c) trava = 'Nível máximo!';
  else if (id === 'reator' && prox > nivelJog()) trava = `Precisa do jogador no nível ${prox} (você está no ${nivelJog()}). Ganhe XP jogando!`;
  else if (id !== 'reator' && prox > nv('reator')) trava = `Precisa do Reator no nível ${prox}.`;
  else if (id === 'refeitorio' && prox === 3 && !mobRefPronta()) trava = 'Mobilie o refeitório: mesas com almofadas e refeição, cozinha, balcão e despensa melhorados.';
  else if (id === 'alojamento' && prox === 3 && !mobPronta()) trava = 'Mobilie o alojamento: todos os beliches com enxoval novo, tapete, sofá e banheiro melhorados.';
  else if (!obra && obrasPred().length >= obrasMax()) trava = `Sua equipe já está numa obra${obrasMax() > 1 ? 's' : ''}. Espere terminar.`;
  const falta = c && (M.metal || 0) < c.metal ? 'metal' : c && (M.madeira || 0) < c.madeira ? 'madeira' : c && J.cred < c.cred ? 'créditos' : '';
  const chip = (ic, v, tem) => `<span class="pr-c ${tem < v ? 'falta' : ''}"><img src="img/ic/${ic}.webp" alt="">${tem}/${v}</span>`;
  ov.innerHTML = `<div class="pr-cx"><button class="pr-x">×</button>
    <div class="pr-cab">${chefe ? `<img src="img/heroi-${chefe}.webp?v=2" alt="">` : ''}<div><b>${NOMEP[id]}</b><span>Nível ${n}${chefe ? ` · chefe: ${HEROIS[chefe].nome.split(' ')[0]}` : ''}</span></div></div>
    <div class="pr-ef"><div><small>Agora</small>${efeito(id, n)}</div>${c ? `<div class="pr-nx"><small>Nível ${prox}</small>${efeito(id, prox)}</div>` : ''}</div>
    ${obra ? `<div class="pr-obra">🔨 Em obra para o nível ${obra.para} · termina em <b class="pr-t">${fmt(obra.fim - Date.now())}</b></div><button class="btn pr-acel">${obra.fim - Date.now() <= GRATIS_MS ? '✨ Concluir grátis' : '⏩ Acelerar obra'}</button>`
      : c ? `<div class="pr-custo">${chip('metal', c.metal, M.metal || 0)}${chip('madeira', c.madeira, M.madeira || 0)}${chip('moeda', c.cred, J.cred)}<span class="pr-c">⏱️ ${c.min < 60 ? Math.round(c.min) + ' min' : (c.min / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h'}</span></div>
      ${trava ? `<p class="pr-trava">🔒 ${trava}</p>` : falta ? `<p class="pr-trava">Falta ${falta}. Metal e madeira vêm dos drones de sucata, dos turnos e da Loja.</p>` : ''}
      <button class="btn pr-sobe" ${trava || falta ? 'disabled' : ''}>Melhorar para o nível ${prox}</button>` : ''}
    ${id === 'alojamento' && (J.mods || []).includes('alojamento') && nv('alojamento') <= 2 ? (() => { const m = mob();
      return `<div class="pr-bel"><b>🛏️ Mobília do alojamento</b><span>Descanso: +${descanso()}% nos turnos · ${mobPronta() ? 'pronto para crescer!' : 'melhore tudo para liberar o nível 3'}</span><button class="btn claro pr-dentro">👀 Ver por dentro</button>
        <div class="pr-mob">${MOBILIA.map(([k, nome, ic, req]) => { const e = m[k] || 0, max = req ? 2 : 1, cm = e < max ? custoMob(k, e + 1) : null, tem = cm && (M.madeira || 0) >= cm.madeira && (M.metal || 0) >= cm.metal && J.cred >= cm.cred;
          return `<div class="pr-mi"><span>${ic} ${nome}${req ? '' : ' <small>(opcional)</small>'}<br><small>${'●'.repeat(e)}${'○'.repeat(max - e)} ${e === 0 ? 'não montado' : e === max ? 'completo' : 'montado'}</small></span>${cm ? `<button class="btn claro pr-mb" data-k="${k}" ${tem ? '' : 'disabled'}>${e === 0 ? 'Montar' : 'Melhorar'}<small>${cm.madeira}🪵${cm.metal ? ' ' + cm.metal + '⚙️' : ''} ${cm.cred}🪙</small></button>` : '<i>✅</i>'}</div>`; }).join('')}</div></div>`; })() : ''}
    ${id === 'refeitorio' && (J.mods || []).includes('refeitorio') && nv('refeitorio') <= 2 ? (() => { const m = mobRef();
      return `<div class="pr-bel"><b>🍽️ Mobília do refeitório</b><span>${mobRefPronta() ? 'Pronto para crescer!' : 'Monte e melhore tudo para liberar o nível 3'}</span><button class="btn claro pr-dentro">👀 Ver por dentro</button>
        <div class="pr-mob">${MOB_REF.map(([k, nome, ic, req]) => { const e = m[k] || 0, max = req ? 2 : 1, cm = e < max ? custoMob(k, e + 1) : null, tem = cm && (M.madeira || 0) >= cm.madeira && (M.metal || 0) >= cm.metal && J.cred >= cm.cred;
          return `<div class="pr-mi"><span>${ic} ${nome}${req ? '' : ' <small>(enfeite)</small>'}<br><small>${'●'.repeat(e)}${'○'.repeat(max - e)} ${e === 0 ? 'não montado' : e === max ? 'completo' : 'montado'}</small></span>${cm ? `<button class="btn claro pr-mb" data-k="${k}" data-b="refeitorio" ${tem ? '' : 'disabled'}>${e === 0 ? 'Montar' : 'Melhorar'}<small>${cm.madeira}🪵${cm.metal ? ' ' + cm.metal + '⚙️' : ''} ${cm.cred}🪙</small></button>` : '<i>✅</i>'}</div>`; }).join('')}</div></div>`; })() : ''}
    <div class="pr-acoes">${entrar ? `<button class="btn claro pr-ent">${id === 'hangar' ? 'Entrar no hangar' : MOD2K[id] ? ((J.turnoAt || {})[MOD2K[id]] ? '👷 Equipe trabalhando' : descansaAte(MOD2K[id]) > Date.now() ? '😴 Equipe descansando' : '🛠️ Trabalhar ' + POSTO[MOD2K[id]].no + (MOD2K[id] === (J.profissao || 'pesq') ? ' ⭐' : '')) : 'Entrar'}</button>` : ''}${chefe ? `<button class="btn claro pr-fala">Falar com ${HEROIS[chefe].nome.split(' ')[0]}</button>` : ''}</div></div>`;
  if (obra) ov.dataset.obra = obra.fim;
  document.getElementById('setor').appendChild(ov);
  const fecha = () => ov.remove();
  ov.querySelector('.pr-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  const sb = ov.querySelector('.pr-sobe');
  if (sb && !sb.disabled) sb.onclick = () => {
    J.mochila.metal -= c.metal; J.mochila.madeira -= c.madeira; J.cred -= c.cred;
    J.obras = J.obras || []; J.obras.push({ id, para: prox, fim: Date.now() + c.min * 60000 }); salvaJ(); hud(); fecha(); verificaObras();
    if ((J.herois || []).includes('jaci')) dialogo('jaci', `Deixa comigo! ${NOMEP[id]} nível ${prox} saindo do forno.`); else aviso(`🔨 Obra iniciada: ${NOMEP[id]} nível ${prox}`);
  };
  const vd = ov.querySelector('.pr-dentro'); if (vd) vd.onclick = () => { fecha(); if (setorCtl && setorCtl.zoomEm) setorCtl.zoomEm(id, 1.7); else alojamentoDentro(); };
  ov.querySelectorAll('.pr-mb[data-b="refeitorio"]').forEach(b => { if (!b.disabled) b.onclick = () => { const k = b.dataset.k, m = mobRef(), e = (m[k] || 0) + 1, cm = custoMob(k, e);
    J.mochila.madeira = (J.mochila.madeira || 0) - cm.madeira; J.mochila.metal = (J.mochila.metal || 0) - cm.metal; J.cred -= cm.cred; m[k] = e; salvaJ(); hud(); somConquista();
    if (setorCtl && setorCtl.mob) setorCtl.mob('refeitorio', mobRef()); const nome = MOB_REF.find(x => x[0] === k)[1];
    aviso(e === 1 ? `🛠️ ${nome} montado!` : `✨ ${nome}: ${MOB_UP_REF[k.startsWith('mesa') ? 'mesa' : k] || 'melhorado'}!`); if (mobRefPronta() && e === 2 && (J.herois || []).includes('bento')) dialogo('bento', 'Agora sim, isso é um refeitório de verdade! Dá pra crescer e servir mais gente.'); painelPredio(id, entrar); }; });
  ov.querySelectorAll('.pr-mb:not([data-b])').forEach(b => { if (!b.disabled) b.onclick = () => { const k = b.dataset.k, m = mob(), e = (m[k] || 0) + 1, cm = custoMob(k, e);
    J.mochila.madeira = (J.mochila.madeira || 0) - cm.madeira; J.mochila.metal = (J.mochila.metal || 0) - cm.metal; J.cred -= cm.cred; m[k] = e; salvaJ(); hud(); somConquista();
    if (setorCtl && setorCtl.aloj) setorCtl.aloj(mob()); const nome = MOBILIA.find(x => x[0] === k)[1];
    aviso(e === 1 ? `🛠️ ${nome} montado!` : `✨ ${nome}: ${MOB_UP[k.startsWith('beliche') ? 'beliche' : k] || 'melhorado'}!`); if (mobPronta() && e === 2) dialogo('robo', 'O alojamento ficou aconchegante de verdade! Agora dá para subir para o nível 3 e abrir mais vagas para os resgatados.'); painelPredio(id, entrar); }; });
  const en = ov.querySelector('.pr-ent'); if (en) en.onclick = () => { fecha(); entrar(); };
  const ac = ov.querySelector('.pr-acel'); if (ac) ac.onclick = () => { fecha(); if (obra.fim - Date.now() <= GRATIS_MS) { obra.fim = Date.now(); verificaObras(); } else acelerar(obra, `${NOMEP[id]} nível ${obra.para}`); };
  const fl = ov.querySelector('.pr-fala'); if (fl) fl.onclick = () => { fecha(); dialogo(chefe, HEROIS[chefe].fala); };
}

// alojamento por dentro: 3 quartos com 2 beliches cada (nível 1)
function alojamentoDentro() {
  const B = beliches(), V = [[31, 60], [41, 66], [44, 44], [56, 44], [59, 66], [69, 60]];  // % do centro da base de cada beliche
  const ov = document.createElement('div'); ov.id = 'aloj-in';
  ov.innerHTML = `<div class="ai-cx"><button class="ai-x">×</button><b>Alojamento por dentro</b><span>${B.length} beliches · ${capAloj()} vagas · descanso +${descanso()}%</span>
    <div class="ai-cena"><img class="ai-f" src="img/setor7/alojamento-dentro.webp" alt="">${B.slice(0, 6).map((l, i) => `<img class="ai-b" src="img/beliche/b${l}.webp?v=2" style="left:${V[i][0]}%;top:${V[i][1]}%;z-index:${V[i][1]}" alt="">`).join('')}</div>
    ${B.length > 6 ? `<p>+${B.length - 6} beliches nos módulos novos</p>` : ''}</div>`;
  document.getElementById('setor').appendChild(ov);
  ov.onclick = e => { if (e.target === ov || e.target.classList.contains('ai-x')) ov.remove(); };
}


// faixa de conclusão no meio da tela (como no WOS: "Aprimoramento concluído… Poder +40")
function faixa(txt, forca) {
  const st = document.getElementById('setor'); if (!st) { aviso(txt); return; }
  const f = document.createElement('div'); f.className = 's-faixa';
  f.innerHTML = `<b>${txt}</b><span>Aguardando sua próxima ordem.</span>${forca > 0 ? `<em>⚡ Força +${forca.toLocaleString('pt-BR')}</em>` : ''}`;
  st.appendChild(f); setTimeout(() => f.classList.add('sai'), 2600); setTimeout(() => f.remove(), 3200);
}
// ---------- produção parada dos prédios (bolhas de coleta no mapa, como no WOS) ----------
// por hora, pelo nível do prédio (índice = nível); acumula até 8 h
const PROD = {
  reator: { rec: 'metal', ic: '🔩', nome: 'Reciclador do reator', por: [0, 3, 4, 6, 8, 10, 13, 16], txt: 'sobras da obra da estação' },
  estufa: { rec: 'madeira', ic: '🪵', nome: 'Estufa', por: [0, 6, 9, 13, 18, 24, 30, 38], txt: 'biocompósito de fibras' },
  oficina: { rec: 'metal', ic: '⚙️', nome: 'Oficina', por: [0, 6, 9, 13, 18, 23, 29, 36], txt: 'metal reciclado' },
  laboratorio: { rec: 'cred', ic: '🪙', nome: 'Laboratório', por: [0, 12, 20, 30, 42, 56, 72, 90], txt: 'créditos de pesquisa' }
};
const PROD_MAX_H = 8, prodMaxH = () => pq('armazenamento') ? 10 : PROD_MAX_H;
const PQ_PROD = { estufa: 'estufa-produtiva', oficina: 'oficina', reator: 'reciclagem-metal', laboratorio: 'eficiencia-energia' };
const prodMult = id => (pq(PQ_PROD[id]) ? 1.15 : 1) * (id === 'estufa' && pq('captacao-chuva') && /chuva/.test(String(typeof tempoAgora === 'function' ? tempoAgora() : '')) ? 1.2 : 1);
function prodEst() { J.prod = J.prod || {}; for (const id in PROD) if ((J.mods || []).includes(id) && !J.prod[id]) J.prod[id] = Date.now(); return J.prod; }
function prodTem(id) { const P = prodEst(); if (!P[id] || !(J.mods || []).includes(id) || (J.obras || []).some(o => o.id === id)) return 0;
  const h = Math.min(prodMaxH(), (Date.now() - P[id]) / 3600e3); return Math.floor(h * PROD[id].por[Math.min(7, nv(id))] * (J.florDistrito ? 1.05 : 1) * prodMult(id)); }
function coletaProd(id) {
  const n = prodTem(id); if (!n) return; const R = PROD[id];
  if (R.rec === 'cred') J.cred += n; else { J.mochila = J.mochila || {}; J.mochila[R.rec] = (J.mochila[R.rec] || 0) + n; }
  prodEst()[id] = Date.now(); conta('coletas'); salvaJ(); hud(); bolhasProd(); somConquista && somConquista();
  aviso(`${R.ic} +${n} ${R.rec === 'cred' ? 'créditos' : R.rec} (${R.nome})`);
}
let bolhasProd = function () {
  if (!setorCtl || !setorCtl.coleta || J.fase !== 'fim1') return;
  for (const id in PROD) { const n = prodTem(id), min = Math.max(2, Math.ceil(PROD[id].por[Math.min(7, nv(id))] / 4)); setorCtl.coleta(id, n >= min ? PROD[id].ic : ''); }
};
setInterval(() => { try { bolhasProd(); } catch (e) { } }, 20e3);
// kit de chegada: quem já estava jogando recebe um empurrão de recursos uma vez
function kitChegada() {
  if (J.kitRec || J.fase !== 'fim1') return; J.kitRec = true;
  correio('sistema', 'Kit de chegada do Comando Central', 'Liderança, segue um kit para as primeiras obras. A partir de agora, a estufa, a oficina, o laboratório e o reciclador do reator produzem sozinhos: toque nas bolhas em cima dos prédios para coletar (acumula até 8 h).', { metal: 30, madeira: 30, cred: 150 });
  salvaJ();
}
// coleta fora do distrito: cargueiros buscam recursos em pontos próximos (como juntar recursos no mapa do WOS)
const PONTOS = [
  { id: 'porto', nome: 'Entulho do porto', ic: '🔩', rec: 'metal', min: 5, base: 8, txt: 'Restos da obra da estação, empilhados perto do elevador.' },
  { id: 'poda', nome: 'Poda da zona de amortecimento', ic: '🪵', rec: 'madeira', min: 5, base: 10, txt: 'Galhos e fibras da manutenção das trilhas.' },
  { id: 'feira', nome: 'Feira do anel', ic: '🪙', rec: 'cred', min: 15, base: 60, txt: 'Levar excedentes para trocar com outros distritos.' }
];
function coletaLivre() { J.colFora = J.colFora || null; return J.colFora; }
function abaColeta(ov, pinta) {
  const T = tropas(), C = coletaLivre(), n = T.car;
  let h = `<p class="ph-txt">Cargueiros buscam recursos perto do distrito. Mais cargueiros, mais carga. Você tem <b>${n}</b> cargueiro${n === 1 ? '' : 's'}.</p>`;
  if (C) { const ok = Date.now() >= C.fim, P = PONTOS.find(p => p.id === C.id);
    h += `<div class="xp-tr">${P.ic} ${P.nome}: ${ok ? `<b>voltaram com ${C.qtd} ${P.rec === 'cred' ? 'créditos' : P.rec}!</b>` : `drones voltam em <b class="fa-r">${fmtSeg(C.fim - Date.now())}</b>`}</div>${ok ? '<button class="btn fa-pega">Receber carga</button>' : ''}`; }
  h += `<div class="xp-l">${PONTOS.map(P => { const q = Math.round(P.base * (1 + n * .5)); return `<div class="xp-d"><i>${P.ic}</i><div><b>${P.nome}</b><span>${P.txt} ~${q} ${P.rec === 'cred' ? 'créditos' : P.rec} · ${P.min} min</span></div><button class="btn" data-p="${P.id}" ${C || !n ? 'disabled' : ''}>Ir</button></div>`; }).join('')}</div>`;
  if (!n) h += '<p class="cx-dica">Treine cargueiros na Escola para poder coletar.</p>';
  setTimeout(() => {
    ov.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const P = PONTOS.find(p => p.id === b.dataset.p); J.colFora = { id: P.id, fim: Date.now() + P.min * 60e3 * (pq('cartografia') ? .85 : 1), qtd: Math.round(P.base * (1 + tropas().car * .5) * (pq('logistica') ? 1.15 : 1)) }; salvaJ(); pinta(); });
    const pg = ov.querySelector('.fa-pega'); if (pg) pg.onclick = () => { const C2 = J.colFora, P = PONTOS.find(p => p.id === C2.id); daPremio({ [P.rec]: C2.qtd }); J.colFora = null; conta('coleta_fora'); salvaJ(); hud(); aviso(`${P.ic} +${C2.qtd}`); pinta(); };
  }, 0);
  return h;
}
// ---------- turno automático: a equipe trabalha sozinha e o líder só recolhe ----------
const TURNO_MIN = 3;
function turnosAt() { J.turnoAt = J.turnoAt || {}; return J.turnoAt; }
const k2mod = k => POSTO[k].mod;
function turnoDo(mod) { const A = turnosAt(); const k = Object.keys(A).find(x => k2mod(x) === mod); return k ? { k, ...A[k] } : null; }
function turnoAuto(k) {
  const PT = POSTO[k], M1 = POSTO_MISSAO[k], A = turnosAt();
  if (A[k]) { const f = A[k].fim - Date.now(); if (f <= 0) recebeTurno(k); else aviso(`👷 A equipe ${PT.no} está trabalhando: termina em ${fmtSeg(f)}.`); return; }
  const prim = !((J.stats || {}).turnosAuto), minT = prim ? .67 : TURNO_MIN;   // o primeiro turno automático é curto (40 s): ensina sem travar o início
  const espec = k === (J.profissao || 'pesq'), bonus = Math.round((20 + 5 * (nv(M1.mod) - 1)) * (1 + descanso() / 100) * (espec ? 1.2 : 1));
  const nb = { o2: 'oxigênio', comida: 'comida', saude: 'saúde' }[M1.bar];
  document.querySelectorAll('.ta-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'cfg-ov ta-ov';
  ov.innerHTML = `<div class="cfg-cx"><div class="ph-tit">👷 Turno ${PT.no}</div>
    <p class="ta-t">A equipe trabalha sozinha por <b>${prim ? '40 s' : TURNO_MIN + ' min'}</b>. Depois, toque na bolha ✅ em cima do prédio para recolher.</p>
    <div class="ta-pr"><span>+${bonus} de ${nb}</span><span>+${prim ? 8 : 3} metal</span><span>+${prim ? 8 : 3} madeira</span><span>+${MOEDA} 15</span><span>pista de herói</span></div>
    ${descanso() ? `<p class="ta-t">🛏️ Descanso no alojamento: +${descanso()}%</p>` : ''}
    <p class="ta-t ta-s">Depois a equipe descansa 2 h.</p>
    <button class="btn ta-ir">▶️ Começar turno</button><button class="btn claro ta-x">Agora não</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.style.zIndex = 40;
  ov.querySelector('.ta-x').onclick = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.querySelector('.ta-ir').onclick = () => { A[k] = { ini: Date.now(), fim: Date.now() + minT * 60e3, bonus, prim }; try { setorCtl && setorCtl.focar && setorCtl.focar(k2mod(k)); } catch (e) { } J.turnos = J.turnos || {}; J.turnos[k] = Date.now(); if (espec) J.turnoT = Date.now(); salvaJ(); ov.remove(); faixa(`👷 Turno começou ${PT.no}`, 0); bolhasProd(); };
}
function recebeTurno(k) {
  const A = turnosAt(), T = A[k]; if (!T || Date.now() < T.fim) return false;
  const M1 = POSTO_MISSAO[k], espec = k === (J.profissao || 'pesq'); delete A[k];
  J.nec = J.nec || {}; J.nec[M1.bar] = Math.min(100, (J.nec[M1.bar] || 50) + T.bonus);
  daPremio({ metal: T.prim ? 8 : 3, madeira: T.prim ? 8 : 3, cred: 15 }); conta('turnosAuto');
  ganha(20, Math.round(15 * (1 + descanso() / 100))); ganhaAf(meuPosto().heroi, 2); conta('turnos'); salvaJ(); somConquista();
  setTimeout(() => { ganhaPista(HEROI_DO(M1.mod), espec ? 2 : 1); if ((J.mods || []).includes('escuta')) ganhaPista('cida', 1, true); if (M1.mod === 'estufa' && (J.mods || []).includes('refeitorio')) ganhaPista('bento', 1, true); }, 1500);
  aviso(`✅ Turno ${POSTO[k].no}: +${T.bonus} ${{ o2: 'O₂', comida: 'comida', saude: 'saúde' }[M1.bar]}, +3 metal, +3 madeira, ${MOEDA} 15`);
  necessidades(); bolhasProd(); return true;
}
function coletaGeral(id) { const t = turnoDo(id); if (t) { if (Date.now() >= t.fim) recebeTurno(t.k); else aviso(`👷 Equipe trabalhando: termina em ${fmtSeg(t.fim - Date.now())}.`); return; } coletaProd(id); }
// bolha do turno tem prioridade sobre a da produção
const _bolhasProd = bolhasProd;
bolhasProd = function () { _bolhasProd(); if (!setorCtl || !setorCtl.coleta || J.fase !== 'fim1') return;
  for (const k of Object.keys(POSTO)) { const m = k2mod(k); if (!turnosAt()[k] && !PROD[m]) setorCtl.coleta(m, ''); }   // prédio sem produção própria (enfermaria): a bolha do turno some ao recolher
  for (const k in turnosAt()) setorCtl.coleta(k2mod(k), Date.now() >= turnosAt()[k].fim ? '✅' : '👷'); };
setInterval(() => { try { if (J.fase === 'fim1' && Object.values(turnosAt()).some(t => Date.now() >= t.fim && !t.av)) { for (const t of Object.values(turnosAt())) if (Date.now() >= t.fim) t.av = 1; bolhasProd(); faixa('✅ Turno concluído! Toque na bolha para recolher.', 0); } } catch (e) { } }, 5e3);

// estufa viva: avisa o mapa se há turno na estufa e quanto já cresceu
setInterval(() => { try { if (J.fase !== 'fim1' || !setorCtl || !setorCtl.estufa) return; const k = Object.keys(POSTO).find(x => POSTO[x].mod === 'estufa'), T = k && turnosAt()[k];
  setorCtl.estufa({ turno: !!T, prog: T ? Math.min(1, (Date.now() - T.ini) / (T.fim - T.ini)) : 0, damiao: (J.herois || []).includes('damiao') }); } catch (e) { } }, 3e3);
// ---------- Jardins da cidade: mudas do viveiro plantadas pelo jogador (9 lugares no Deck 0) ----------
// o viveiro (zona B) libera as mudas: estágio 1 árvore verde, 2 ipê-rosa, 3 acácia-amarela
const ARTE_M = { copa: ['copa-tropical-refino'], ipe: ['ipe-folhas', 'ipe-flores'], acacia: ['acacia-folhas', 'acacia-flores'] };
const imgMuda = k => `<span class="jd-img">${ARTE_M[k].map(f => `<img src="planta/v3/px/v2/${f}.webp" alt="">`).join('')}</span>`;
const MUDAS = {
  copa: { nome: 'Árvore verde', ic: '🌳', B: 1, custo: { madeira: 4, cred: 20 }, txt: 'Copa larga, sombra fresca para os bancos.' },
  ipe: { nome: 'Ipê-rosa', ic: '🌸', B: 2, custo: { madeira: 6, cred: 40 }, txt: 'Floresce em rosa e atrai abelhas e beija-flores.' },
  acacia: { nome: 'Acácia-amarela', ic: '🌼', B: 3, custo: { madeira: 8, cred: 60 }, txt: 'Cachos amarelos; os moradores adoram descansar embaixo.' }
};
const NOME_JARD = { L01: 'Jardim dos polinizadores', L07: 'Jardim botânico', L09: 'Jardim de lazer', G01: 'Jardim da chegada', G02: 'Bosque de convivência', G03: 'Jardim do mirante', G04: 'Piquenique do nascente', G05: 'Recanto de leitura', G06: 'Jardim dos sonhos' };
const mudasLib = () => (agroEst().B || 0) >= 1;
function jardins() { J.jardins = J.jardins || {}; return J.jardins; }
const estJard = e => { const m = (Date.now() - e.t0) / 60e3; return m < 10 ? 1 : m < 60 ? 2 : 3; };
function mandaJardins() { if (!setorCtl || !setorCtl.jardins) return; const o = {}; for (const [id, e] of Object.entries(jardins())) { const m = (Date.now() - e.t0) / 60e3; o[id] = { k: e.k, st: estJard(e), tam: Math.round(m < 10 ? 30 + 25 * m / 10 : m < 60 ? 55 + 40 * (m - 10) / 50 : Math.min(140, 95 + 45 * (m - 60) / 60)) }; } setorCtl.jardins(o, mudasLib()); }
setInterval(() => { try { if (J.fase === 'fim1') mandaJardins(); } catch (e) { } }, 4e3);
// árvores adultas deixam os moradores mais felizes
const _satJ = satisfacao; satisfacao = function () { const n = Object.values(jardins()).filter(e => estJard(e) === 3).length; return Math.min(100, _satJ() + Math.round(n * 1.5)); };
function painelJardim(id) {
  document.querySelectorAll('.ta-ov').forEach(x => x.remove());
  const e = jardins()[id], B = agroEst().B || 0, ov = document.createElement('div'); ov.className = 'cfg-ov ta-ov';
  let corpo;
  if (e) { const M = MUDAS[e.k], st = estJard(e), fal = st === 1 ? 10 - (Date.now() - e.t0) / 60e3 : st === 2 ? 60 - (Date.now() - e.t0) / 60e3 : 0;
    corpo = `<div class="jd-top">${imgMuda(e.k)}<p class="ta-t"><b>${M.nome}</b> · ${['', 'muda', 'árvore jovem', 'árvore adulta'][st]}</p></div>${fal > 0 ? `<p class="ta-t ta-s">Cresce de novo em ${fmtResta(fal * 60e3)}.</p>` : '<p class="ta-t">🌿 Adulta: deixa os moradores mais felizes.</p>'}
      ${['G01', 'G02', 'G03', 'G04', 'G05', 'G06'].includes(id) ? `<p class="ta-t ta-s">${st >= 2 ? 'O recanto já está montado: os moradores vêm aqui no tempo livre.' : 'Quando a árvore crescer, os moradores montam um recanto aqui.'}</p>` : ''}`; }
  else if (!B) corpo = '<p class="ta-t">As mudas vêm do <b>viveiro</b> (zona B da agrofloresta). Plante o viveiro para liberar.</p>';
  else corpo = `<p class="ta-t">Escolha uma muda do viveiro:</p><div class="xp-l">${Object.entries(MUDAS).map(([k, M]) => `<div class="xp-d ${B >= M.B ? '' : 'trava'}">${imgMuda(k)}<div><b>${M.nome}</b><span>${B >= M.B ? M.txt : `Libera com o viveiro no estágio ${M.B}.`}</span></div><button class="btn" data-k="${k}" ${B >= M.B ? '' : 'disabled'}>Plantar<small>🪵 ${M.custo.madeira} · ${MOEDA} ${M.custo.cred}</small></button></div>`).join('')}</div>`;
  ov.innerHTML = `<div class="cfg-cx"><div class="ph-tit">🌳 Cultivar jardim</div><p class="ta-t ta-s">${NOME_JARD[id] || 'Jardim'}</p>${corpo}<div class="jd-bt"><button class="btn claro jd-perto">🔍 Ver de perto</button><button class="btn claro ta-x">Fechar</button></div></div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.style.zIndex = 40;
  ov.querySelector('.jd-perto').onclick = () => { ov.remove(); if (setorCtl && setorCtl.focar) setorCtl.focar('jardim-' + id); };
  ov.querySelector('.ta-x').onclick = () => ov.remove(); ov.onclick = ev => { if (ev.target === ov) ov.remove(); };
  ov.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const M = MUDAS[b.dataset.k], Mo = J.mochila = J.mochila || {};
    if ((Mo.madeira || 0) < M.custo.madeira || J.cred < M.custo.cred) { aviso('Faltam madeira ou créditos.'); return; }
    Mo.madeira -= M.custo.madeira; J.cred -= M.custo.cred; jardins()[id] = { k: b.dataset.k, t0: Date.now() }; conta('mudas'); salvaJ(); hud(); ov.remove(); faixa(`${M.ic} ${M.nome} plantada no ${NOME_JARD[id] || 'jardim'}!`, 0); mandaJardins(); });
}
// ---------- Clima e estações (arte do estúdio V25/V26): só visual, sem efeito na economia ----------
// O ano do jogo dura 30 dias reais (relógio dos 7 anos); 4 estações amazônicas: início das chuvas, cheia, vazante, seca.
const ESTACOES = [['chuvas', 'Início das chuvas', .84], ['cheia', 'Cheia', .70], ['vazante', 'Vazante', .35], ['seca', 'Seca relativa', .15]];
function estacaoAgora() { const t0 = (J.resg && J.resg.t0) || J.criado || Date.now(), f = (((Date.now() - t0) / (30 * 864e5)) % 1 + 1) % 1; return ESTACOES[Math.floor(f * 4)]; }
function tempoAgora() {   // muda a cada 3 horas reais; mais chuva na estação chuvosa
  const E = estacaoAgora(), i = Math.floor(Date.now() / (3 * 36e5)), r = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1, chuva = E[2];
  return r < chuva * .08 ? 'chuva-forte' : r < chuva * .32 ? 'chuva' : r < chuva * .32 + .14 ? 'vento' : 'sol';   // menos chuva (pedido da mãe da Duda): ~27% do tempo na estação chuvosa
}
let tempoAnt = null;
setInterval(() => { try { if (J.fase !== 'fim1' || !setorCtl || !setorCtl.clima) return; const E = estacaoAgora(), tp = tempoAgora(); setorCtl.clima(tp, E[0]);
  if (tempoAnt && tp !== tempoAnt) faixa({ sol: '☀️ O tempo abriu', vento: '🌬️ Ventania na reserva', chuva: '🌧️ Começou a chover', 'chuva-forte': '⛈️ Chuva forte com vento' }[tp], 0); tempoAnt = tp; } catch (e) { } }, 15e3);
// ---------- Cristais Semente: moeda especial, loja com limite semanal ----------
const LOJA_CR = [
  { id: 'c_acel60', ic: '⏩', nome: '2 aceleradores de 1 hora', txt: 'Para obras e drones', preco: 15, lim: 2, efeito: () => { J.mochila.acel60 = (J.mochila.acel60 || 0) + 2; } },
  { id: 'c_mat', ic: '<img class="ic" src="img/ic/metal.webp" alt="">', nome: 'Carga de materiais', txt: '+10 metal e +10 madeira', preco: 20, lim: 1, efeito: () => { J.mochila.metal = (J.mochila.metal || 0) + 10; J.mochila.madeira = (J.mochila.madeira || 0) + 10; } },
  { id: 'c_drone', ic: '<img class="ic" src="img/ic/drone.webp" alt="">', nome: 'Drone extra por 7 dias', txt: 'Mais um drone voando ao mesmo tempo', preco: 30, lim: 1, efeito: () => { J.droneExtra = Math.max(Date.now(), J.droneExtra || 0) + 7 * 864e5; } },
  { id: 'c_fila', ic: '🏗️', nome: 'Fila de obra extra por 7 dias', txt: 'Uma obra a mais ao mesmo tempo', preco: 40, lim: 1, efeito: () => { J.filaExtra = Math.max(Date.now(), J.filaExtra || 0) + 7 * 864e5; } }
];
const semana = () => { const d = new Date(); const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); return Math.floor((t / 864e5 + 3) / 7); };
function lojaCristais() {
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'lcr';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    if (!J.compraCr || J.compraCr.sem !== semana()) J.compraCr = { sem: semana() };
    const ativo = (t, n) => t > Date.now() ? `<small class="lcr-at">Ativo: ${n} · faltam ${Math.ceil((t - Date.now()) / 864e5)} dia(s)</small>` : '';
    ov.innerHTML = `<div class="ph-tit">${CRISTAL} Loja dos Cristais</div>${saldoHTML()}
      <p class="ph-txt">Cristais Semente vêm do baú diário, de subir de nível e de eventos. Cada item tem limite por semana, para ninguém disparar na frente.</p>
      ${ativo(J.droneExtra || 0, 'drone extra')}${ativo(J.filaExtra || 0, 'fila extra')}
      <div class="lj">${LOJA_CR.map(it => { const usado = J.compraCr[it.id] || 0, acabou = usado >= it.lim;
        return `<div class="lj-i"><i>${it.ic}</i><div><b>${it.nome}</b><span>${it.txt} · ${usado}/${it.lim} esta semana</span></div><button data-id="${it.id}" ${acabou ? 'disabled' : ''}>${acabou ? 'Esgotado' : CRISTAL + ' ' + it.preco}</button></div>`; }).join('')}</div>
      <p class="ph-txt lcr-em">Em breve: roupas para os heróis, visuais do Faísca e decorações.</p>
      <button class="btn claro">Fechar</button>`;
    ov.querySelector('.btn.claro').onclick = () => ov.remove();
    ov.querySelectorAll('.lj-i button[data-id]').forEach(b => b.onclick = () => {
      const it = LOJA_CR.find(x => x.id === b.dataset.id);
      if ((J.cristais || 0) < it.preco) { b.textContent = 'Faltam cristais'; setTimeout(pinta, 1200); return; }
      J.mochila = J.mochila || {}; J.cristais -= it.preco; J.compraCr[it.id] = (J.compraCr[it.id] || 0) + 1; it.efeito(); salvaJ(); hud(); somConquista(); pinta();
    });
  };
  pinta();
}

// ---------- aceleradores: grátis nas missões, ou ${MOEDA} para terminar na hora ----------
const PRECO_MIN = 2; // ${MOEDA} por minuto restante
function acelerar(alvo, nome, depois) {
  const ov = document.createElement('div'); ov.id = 'acel';
  const pinta = () => {
    const M = J.mochila = J.mochila || {}, resta = Math.max(0, alvo.fim - Date.now()), min = Math.ceil(resta / 60000), preco = Math.max(1, min * PRECO_MIN);
    if (resta <= 0) { ov.remove(); depois && depois(); return; }
    ov.innerHTML = `<div class="ac-cx"><b>⏩ Acelerar</b><span>${nome} · faltam ${fmt(resta)}</span>
      ${[['acel5', 5, '5 min'], ['acel15', 15, '15 min'], ['acel60', 60, '1 hora']].map(([k, m, n]) => `<button class="btn claro" data-k="${k}" data-m="${m}" ${M[k] ? '' : 'disabled'}>Usar acelerador de ${n} (você tem ${M[k] || 0})</button>`).join('')}
      <button class="btn ac-ja" ${J.cred >= preco ? '' : 'disabled'}>Terminar agora · ${MOEDA} ${preco}</button>
      <small>Aceleradores grátis vêm das missões diárias, do baú e do progresso do novato.</small>
      <button class="btn claro ac-x">Fechar</button></div>`;
    ov.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { M[b.dataset.k]--; alvo.fim -= +b.dataset.m * 60000; salvaJ(); fim(); });
    ov.querySelector('.ac-ja').onclick = () => { J.cred -= preco; alvo.fim = Date.now(); salvaJ(); hud(); fim(); };
    ov.querySelector('.ac-x').onclick = () => ov.remove();
  };
  const fim = () => { verificaObras(); atualizaSinais(); somConquista(); pinta(); depois && depois(); };
  app.appendChild(ov); pinta();
}

// ---------- eventos: progresso do novato e missões diárias ----------
const NOVATO = [
  { ir: 'religar', t: 'Religar 3 prédios do setor', v: () => (J.mods || []).length, meta: 3, r: { cred: 30 } },
  { ir: 'turnos', t: 'Fazer 1 turno no seu posto', cr: 1, v: () => (J.stats || {}).turnos || 0, meta: 1, r: { metal: 3, madeira: 3 } },
  { get ir() { return dronesLib() ? 'drones' : 'coleta'; }, get t() { return dronesLib() ? 'Mandar 3 drones atrás de sinais' : 'Recolher a produção 3 vezes'; }, v: () => (J.stats || {})[dronesLib() ? 'drones' : 'coletas'] || 0, meta: 3, r: { reparo: 1, acel15: 2 } },
  { ir: 'conversas', t: 'Conversar com heróis 2 vezes', v: () => (J.stats || {}).conversas || 0, meta: 2, r: { cred: 40 } },
  { ir: 'reator', t: 'Melhorar o reator para o nível 2', v: () => nv('reator'), meta: 2, r: { metal: 5, madeira: 5 } },
  { ir: 'freezer', t: 'Guardar 3 amostras no freezer', v: () => (J.freezer || []).length, meta: 3, r: { cred: 50 } },
  { ir: 'melhorias', t: 'Concluir 3 melhorias de prédios', v: () => (J.stats || {}).melhorias || 0, meta: 3, r: { cred: 60, metal: 4, acel60: 1 } },
  { ir: 'nivel', t: 'Chegar ao nível 4', v: () => J.nivel || 1, meta: 4, r: { cred: 150, reparo: 2, cristais: 40 } },
  // dias 2 a 7 (evento de 7 dias; os índices acima não mudam por causa dos saves)
  { dia: 2, ir: 'agroB', t: 'Plantar o viveiro (estágio 1)', v: () => (J.agro || {}).B || 0, meta: 1, r: { cred: 40, polen: 5 } },
  { dia: 2, ir: 'estufa', t: 'Estufa no nível 2', v: () => (J.mods || []).includes('estufa') ? nv('estufa') : 0, meta: 2, r: { metal: 4, madeira: 4 } },
  { dia: 2, ir: 'turnos', t: 'Fazer 3 turnos de trabalho', v: () => (J.stats || {}).turnos || 0, meta: 3, r: { acel15: 2 } },
  { dia: 2, ir: 'conversas', t: 'Conversar com heróis 4 vezes', v: () => (J.stats || {}).conversas || 0, meta: 4, r: { cred: 40 } },
  { dia: 3, ir: 'religar', t: 'Ter 5 prédios funcionando', v: () => (J.mods || []).length, meta: 5, r: { cred: 60 } },
  { dia: 3, ir: 'agroC', t: 'Agrofloresta produtiva (estágio 1)', v: () => (J.agro || {}).C || 0, meta: 1, r: { metal: 5, madeira: 5 } },
  { dia: 3, ir: 'mercador', t: 'Comprar 1 item no Mercador do Porto', v: () => (J.stats || {}).merc || 0, meta: 1, r: { polen: 20 } },
  { dia: 3, ir: 'freezer', t: 'Guardar 4 amostras no freezer', v: () => (J.freezer || []).length, meta: 4, r: { cred: 50 } },
  { dia: 4, ir: 'reator', t: 'Melhorar o reator para o nível 3', v: () => nv('reator'), meta: 3, r: { metal: 6, madeira: 6, acel60: 1 } },
  { dia: 4, ir: 'alojamento', t: 'Mobiliar o alojamento', v: () => mobPronta() ? 1 : 0, meta: 1, r: { cred: 60 } },
  { dia: 4, ir: 'melhorias', t: 'Concluir 6 melhorias de prédios', v: () => (J.stats || {}).melhorias || 0, meta: 6, r: { reparo: 2 } },
  { dia: 4, ir: 'eventos', t: 'Abrir o baú do dia 2 vezes', v: () => (J.stats || {}).baus || 0, meta: 2, r: { cristais: 10 } },
  { dia: 5, ir: 'drones', t: 'Mandar 6 drones', v: () => (J.stats || {}).drones || 0, meta: 6, r: { acel15: 3 } },
  { dia: 5, ir: 'religar', t: 'Construir o refeitório', v: () => (J.mods || []).includes('refeitorio') ? 1 : 0, meta: 1, r: { cred: 60 } },
  { dia: 5, ir: 'resgate', t: 'Acolher uma onda de resgate', v: () => J.resg ? J.resg.salvos : 0, meta: 1, r: { polen: 20, cred: 50 } },
  { dia: 5, ir: 'freezer', t: 'Guardar 6 amostras no freezer', v: () => (J.freezer || []).length, meta: 6, r: { cred: 60 } },
  { dia: 6, ir: 'agroB', t: 'Viveiro no estágio 2', v: () => (J.agro || {}).B || 0, meta: 2, r: { metal: 6, madeira: 8 } },
  { dia: 6, ir: 'conversas', t: 'Ter 2 heróis na equipe', v: () => (J.herois || []).length, meta: 2, r: { cristais: 15 } },
  { dia: 6, ir: 'melhorias', t: 'Concluir 10 melhorias de prédios', v: () => (J.stats || {}).melhorias || 0, meta: 10, r: { acel60: 2 } },
  { dia: 6, ir: 'turnos', t: 'Fazer 10 turnos de trabalho', v: () => (J.stats || {}).turnos || 0, meta: 10, r: { cred: 80 } },
  { dia: 7, ir: 'reator', t: 'Melhorar o reator para o nível 4', v: () => nv('reator'), meta: 4, r: { metal: 8, madeira: 8, acel60: 2 } },
  { dia: 7, ir: 'nivel', t: 'Chegar ao nível 6', v: () => J.nivel || 1, meta: 6, r: { cristais: 30 } },
  { dia: 7, ir: 'resgate', t: 'Chegar a 20 moradores', v: () => J.sobreviventes || 12, meta: 20, r: { polen: 30 } },
  { dia: 7, ir: 'drones', t: 'Mandar 12 drones', v: () => (J.stats || {}).drones || 0, meta: 12, r: { reparo: 3 } }
];
const NOV_DIA = 24 * 3600e3, PTS_MIS = 10;
const NOV_MARCOS = [
  { p: 40, r: { cred: 80, acel15: 2 } }, { p: 100, r: { polen: 40, metal: 8, madeira: 8 } },
  { p: 160, heroi: true, r: { cristais: 30 } }, { p: 240, r: { polen: 60, acel60: 3 } },
  { p: 320, flor: true, r: { cristais: 60, polen: 80 } }
];
function novIni() { if (!J.novIni) { J.novIni = Date.now(); salvaJ(); } return J.novIni; }
const diaNov = () => Math.floor((Date.now() - novIni()) / NOV_DIA) + 1;
const novAtivo = () => J.fase === 'fim1' && (diaNov() <= 7 || NOV_MARCOS.some((m, i) => ptsNov() >= m.p && !(J.novMarcos || []).includes(i)) || NOVATO.some((m, i) => (m.dia || 1) <= 7 && !(J.novato || []).includes(i) && m.v() >= m.meta && diaNov() <= 8));
const ptsNov = () => (J.novato || []).length * PTS_MIS;
function heroiDoMarco() { return ['lia', 'tome', 'jaci', 'damiao'].find(h => !(J.herois || []).includes(h)); }
const IR = {
  religar: () => { const bl = bloqueados(), id = ['alojamento', 'estufa', 'enfermaria', 'oficina', 'laboratorio', 'refeitorio', 'hangar', 'comunicacao', 'escuta'].find(m => !(J.mods || []).includes(m) && !bl[m]); if (!id) { aviso('Os próximos lotes estão sem oxigênio. Suba de nível para liberar!'); return; } if (id) { apontaLote(id, `Toque no lote com 🔨 para construir (${MOEDA} ${custoNovo()}).`); } },
  turnos: () => { if (!irPosto) return; const ks = [J.profissao || 'pesq', 'pesq', 'med', 'eng', 'agr'].filter(k => (J.mods || []).includes(POSTO[k].mod)); irPosto(ks.find(k => descansaAte(k) <= Date.now()) || ks[0]); },
  agroB: () => { painelAgro('agro-B'); }, agroC: () => { painelAgro('agro-C'); },
  estufa: () => (J.mods || []).includes('estufa') ? painelPredio('estufa', null) : apontaLote('estufa', 'Toque no lote com 🔨 para construir a estufa.'),
  alojamento: () => painelPredio('alojamento', null), mercador: () => mercador(), eventos: () => painelEventos('diarias'), resgate: () => painelResgate(),
  coleta: () => aviso('Toque nas bolhas sobre os prédios para recolher a produção.'),
  coletas: () => aviso('Toque nas bolhas sobre os prédios para recolher a produção.'),
  drones: () => (J.mods || []).includes('hangar') ? abreMapa() : apontaLote('hangar', 'Construa o hangar para mandar drones.'),
  conversas: () => painelHerois(),
  reator: () => painelPredio('reator', null),
  freezer: () => IR.drones(),
  melhorias: () => painelPredio('reator', null),
  nivel: () => aviso('Ganhe XP com turnos, drones, obras e missões para subir de nível!')
};
const DIARIAS = [
  { k: 'turnos', t: 'Fazer 1 turno no seu posto', meta: 1, r: { cred: 15, polen: 5 } },
  { k: 'drones', t: 'Mandar 2 drones', meta: 2, r: { cred: 10, acel5: 2, polen: 5 } },   // antes do hangar vira 'Recolher a produção' (ver diario())
  { k: 'conversas', t: 'Conversar com 1 herói', meta: 1, r: { cred: 10, polen: 5 } }
];
const txtPremio = r => [r.cred && `${MOEDA} ${r.cred}`, r.metal && `${r.metal} metal`, r.madeira && `${r.madeira} madeira`, r.reparo && `${r.reparo} kit${r.reparo > 1 ? 's' : ''} de reparo`, r.acel5 && `${r.acel5}× ⏩5min`, r.acel15 && `${r.acel15}× ⏩15min`, r.acel60 && `${r.acel60}× ⏩1h`, r.cristais && `${CRISTAL} ${r.cristais}`, r.polen && `${POLEN} ${r.polen}`].filter(Boolean).join(' · ');
function daPremio(r) { J.mochila = J.mochila || {}; if (r.polen && pq('polinizacao')) r = Object.assign({}, r, { polen: Math.round(r.polen * 1.2) }); if (r.cred) J.cred += r.cred; if (r.cristais) J.cristais = (J.cristais || 0) + r.cristais; if (r.polen) J.polen = (J.polen || 0) + r.polen; for (const k of ['metal', 'madeira', 'reparo', 'acel5', 'acel15', 'acel60']) if (r[k]) J.mochila[k] = (J.mochila[k] || 0) + r[k]; salvaJ(); hud(); somConquista(); }
// drones só existem depois do hangar: antes disso a missão diária é recolher produção
const dronesLib = () => (J.mods || []).includes('hangar');
const DIA_DRONE = { k: 'drones', t: 'Mandar 2 drones', meta: 2, r: { cred: 10, acel5: 2, polen: 5 } }, DIA_COLETA = { k: 'coletas', t: 'Recolher a produção 3 vezes', meta: 3, r: { cred: 10, acel5: 2, polen: 5 } };
function diario() { DIARIAS[1] = dronesLib() ? DIA_DRONE : DIA_COLETA; const d = hoje(); if (!J.diario || J.diario.dia !== d) J.diario = { dia: d, pegos: [] }; return J.diario; }
function temPremio() {
  const nov = J.novato || [], D = diario();
  return (novAtivo() && (NOVATO.some((m, i) => (m.dia || 1) <= diaNov() && !nov.includes(i) && m.v() >= m.meta) || NOV_MARCOS.some((m, i) => ptsNov() >= m.p && !(J.novMarcos || []).includes(i)))) || DIARIAS.some(m => !D.pegos.includes(m.k) && (D[m.k] || 0) >= m.meta) || (DIARIAS.every(m => D.pegos.includes(m.k)) && !D.bau);
}
function pontoEventos() { const b = document.querySelector('#setor .s-ev'); if (b) b.classList.toggle('tem', temPremio()); pontoCorreio(); barraMissao(); }
function painelEventos(aba) {
  if (!aba) { const D = diario(); aba = (DIARIAS.some(m => !D.pegos.includes(m.k) && (D[m.k] || 0) >= m.meta) || (DIARIAS.every(m => D.pegos.includes(m.k)) && !D.bau)) && !NOVATO.some((m, i) => !(J.novato || []).includes(i) && m.v() >= m.meta) ? 'diarias' : 'novato'; }
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const nov = J.novato = J.novato || [], D = diario();
    const linha = (t, v, meta, r, pego, id, ir) => `<div class="ev-i ${pego ? 'ok' : v >= meta ? 'pronto' : ''}"><div class="ev-t"><b>${t}</b><div class="ev-b"><i style="width:${Math.min(100, v / meta * 100)}%"></i></div><span>${Math.min(v, meta)}/${meta} · ${txtPremio(r)}</span></div>${pego ? '<em>✓</em>' : v >= meta ? `<button class="btn" data-id="${id}">Pegar</button>` : `<button class="btn ir" data-ir="${ir}">Ir</button>`}</div>`;
    const dotN = NOVATO.some((m, i) => !nov.includes(i) && m.v() >= m.meta), dotD = DIARIAS.some(m => !D.pegos.includes(m.k) && (D[m.k] || 0) >= m.meta) || (DIARIAS.every(m => D.pegos.includes(m.k)) && !D.bau);
    if (!novAtivo() && aba === 'novato') aba = 'diarias';
    const hoje7 = Math.min(7, diaNov()), dSel = ov.dSel = Math.min(ov.dSel || hoje7, 7), pts = ptsNov(), mx = NOV_MARCOS[NOV_MARCOS.length - 1].p, pegM = J.novMarcos = J.novMarcos || [];
    const resta = novIni() + 7 * NOV_DIA - Date.now();
    const corpo = aba === 'novato'
      ? `<div class="nv-top"><span>🌸 <b>${pts}</b> pontos de florescer</span><small>${resta > 0 ? 'Termina em ' + fmtResta(resta) : 'Último dia para pegar os prêmios'}</small></div>
         <div class="nv-barra"><i style="width:${Math.min(100, pts / mx * 100)}%"></i>${NOV_MARCOS.map((m, i) => `<button class="nv-m${pts >= m.p ? ' ok' : ''}${pegM.includes(i) ? ' pego' : ''}" data-m="${i}" style="left:${m.p / mx * 100}%">${m.flor ? '🌺' : m.heroi ? '🦸' : '🎁'}<small>${m.p}</small></button>`).join('')}</div>
         <div class="nv-fim">🌺 <div><b>Prêmio final: Distrito em Flor</b><span>Flores e trepadeiras nos prédios e +5% de produção para sempre. Só sai neste evento!</span></div></div>
         <div class="nv-dias">${[1, 2, 3, 4, 5, 6, 7].map(d => { const ab = d <= hoje7, pend = ab && NOVATO.some((m, i) => (m.dia || 1) === d && !nov.includes(i) && m.v() >= m.meta);
           return `<button data-d="${d}" class="${d === dSel ? 'on' : ''}${ab ? '' : ' tr'}${pend ? ' dot' : ''}">${ab ? '' : '🔒'}Dia ${d}</button>`; }).join('')}</div>
         ${dSel <= hoje7 ? NOVATO.map((m, i) => (m.dia || 1) === dSel ? linha(m.t, m.v(), m.meta, m.r, nov.includes(i), 'n' + i, m.ir) : '').join('') : `<p class="ph-txt">🔒 Abre em ${fmtResta(novIni() + (dSel - 1) * NOV_DIA - Date.now())}. Quem perder um dia pode fazer as tarefas atrasadas até o fim do evento.</p>`}`
      : `<p class="ph-txt">Renovam todo dia à meia-noite UTC (20h em Manaus).</p>${DIARIAS.map(m => linha(m.t, D[m.k] || 0, m.meta, m.r, D.pegos.includes(m.k), 'd' + m.k, m.k)).join('')}
         <div class="ev-bau ${D.bau ? 'ok' : ''}">🎁 <div><b>Baú do dia</b><span>Complete as 3 missões: 3 metal, 3 madeira, ⏩15min e 💎 2</span></div>${D.bau ? '<em>✓</em>' : `<button class="btn" data-id="bau" ${DIARIAS.every(m => D.pegos.includes(m.k)) ? '' : 'disabled'}>Abrir</button>`}</div>`;
    ov.innerHTML = `<div class="ph-tit">🎉 Eventos</div><div class="ev-abas">${novAtivo() ? '' : '<!--'}<button data-a="novato" class="${aba === 'novato' ? 'on' : ''}${dotN ? ' dot' : ''}">Progresso do novato</button>${novAtivo() ? '' : '-->'}<button data-a="diarias" class="${aba === 'diarias' ? 'on' : ''}${dotD ? ' dot' : ''}">Missões diárias</button></div><div class="ev-l">${corpo}</div><button class="btn claro">Fechar</button>`;
    ov.querySelector('.btn.claro').onclick = () => { ov.remove(); pontoEventos(); };
    ov.querySelectorAll('.ev-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    ov.querySelectorAll('.nv-dias button').forEach(b => b.onclick = () => { ov.dSel = +b.dataset.d; pinta(); });
    ov.querySelectorAll('.nv-m').forEach(b => b.onclick = () => { const i = +b.dataset.m, M = NOV_MARCOS[i];
      if (pegM.includes(i)) return; if (ptsNov() < M.p) { aviso(`Faltam ${M.p - ptsNov()} pontos de florescer para este baú.`); return; }
      pegM.push(i); daPremio(M.r); let extra = '';
      if (M.heroi) { const h = heroiDoMarco(); if (h) { ganhaPista(h, metaPista(h)); extra = ` e todas as pistas de ${HEROIS[h].nome}!`; } }
      if (M.flor) { J.florDistrito = true; extra = ' O seu distrito agora está em flor! 🌺'; }
      aviso(`🎁 ${txtSimples(M.r)}${extra}`); salvaJ(); pinta(); necessidades(); });
    ov.querySelectorAll('.ev-l button[data-ir]').forEach(b => b.onclick = () => { ov.remove(); IR[b.dataset.ir] && IR[b.dataset.ir](); });
    ov.querySelectorAll('.ev-l button[data-id]').forEach(b => b.onclick = () => {
      const id = b.dataset.id;
      if (id === 'bau') { D.bau = true; J.stats = J.stats || {}; J.stats.baus = (J.stats.baus || 0) + 1; daPremio({ metal: 3, madeira: 3, acel15: 1, cristais: 2, polen: 15 }); aviso('🎁 Baú do dia: +3 metal, +3 madeira, um acelerador, 💎 2 e ✦ 15 de pólen estelar!'); }
      else if (id[0] === 'n') { const i = +id.slice(1); nov.push(i); daPremio(NOVATO[i].r); aviso(`✅ ${txtPremio(NOVATO[i].r)}`); }
      else { const k = id.slice(1); D.pegos.push(k); daPremio(DIARIAS.find(m => m.k === k).r); }
      salvaJ(); pinta();
    });
  };
  pinta();
}

// ---------- freezer de amostras ----------
function iniciaFreezer() {
  J.freezer = J.freezer || [];
  if ((J.catalogo || []).includes('cianobacteria') && !J.freezer.some(a => a.id === 'ciano'))
    J.freezer.unshift({ id: 'ciano', nome: 'Água com cianobactérias', de: 'Tanque do distrito', t: Date.now() });
}
function painelFreezer() {
  iniciaFreezer(); salvaJ();
  const host = document.getElementById('setor') || app;
  const ov = document.createElement('div'); ov.id = 'painel-herois';
  ov.innerHTML = `<div class="ph-tit">🧊 Freezer de amostras</div>
    <p class="ph-txt">${J.freezer.length ? 'Amostras guardadas para analisar. Na capela (nível 3) você prepara o DNA de cada uma.' : 'Nenhuma amostra ainda. Mande drones atrás dos sinais de amostra no hangar!'}</p>
    <div class="fz">${J.freezer.map(a => `<div class="fz-i"><i>🧪</i><div><b>${a.nome}</b><span>${a.de}</span></div></div>`).join('')}</div>
    <button class="btn claro">Fechar</button>`;
  host.appendChild(ov); ov.querySelector('.btn.claro').onclick = () => ov.remove();
}
window.PVFreezer = painelFreezer;
if (J.fase === 'fim1' && (J.nivel || 1) < 2) { J.nivel = 2; iniciaFreezer(); salvaJ(); try { B.est.nivel = Math.max(B.est.nivel || 1, 2); B.salva(); B.montaParedes && B.montaParedes(); } catch (e) {} }

// ---------- hangar e sinais diários (como o farol do WOS) ----------
const LUGARES = [[255, 470, 'Grandes Lagos'], [180, 610, 'Deserto de Sonora'], [300, 690, 'México'], [430, 880, 'Rio Amazonas'], [570, 960, 'Cerrado'], [480, 1010, 'Pantanal'], [320, 1060, 'Andes'], [350, 1210, 'Patagônia'], [520, 250, 'Groenlândia'], [840, 340, 'Europa'], [820, 640, 'Deserto do Saara'], [900, 900, 'Bacia do Congo']];
const SINAIS = {
  amostra: { ic: '🧪', nome: 'Amostra ambiental', txt: 'Coletar água e solo para o laboratório analisar.', min: 4, prem: 'Uma amostra para o freezer' },
  sucata: { ic: '⚙️', nome: 'Sucata e suprimentos', txt: 'Restos de uma cidade abandonada pelo calor.', min: 2, prem: 'Metal, madeira e créditos' },
  resgate: { ic: '🆘', nome: 'Pedido de resgate', txt: 'Um grupo de sobreviventes pede socorro pelo rádio.', min: 8, prem: '+1 sobrevivente para o setor' },
  misterio: { ic: '📡', nome: 'Sinal misterioso', txt: 'Uma transmissão antiga, repetida sem parar...', min: 10, prem: 'Uma pista e muitos créditos' },
  tempestade: { ic: '🌪️', nome: 'Tempestade', txt: 'Recursos valiosos no meio de uma tempestade de areia. Quanto mais heróis, mais chance de o drone voltar.', min: 6, prem: 'Créditos e XP, se der certo' }
};
const PISTAS = ['A transmissão vem de uma antiga estação de pesquisa na Antártida. Alguém ainda está lá?', 'O sinal repete coordenadas de um banco de sementes no gelo da Noruega.', 'É a voz da própria Comandante, gravada há 10 anos: "Se alguém ouvir isto, a Estação Semente é a nossa chance."'];
const hoje = () => new Date().toISOString().slice(0, 10); // dia pelo relógio universal (UTC)
function expl() {
  const d = hoje();
  if (!J.expl || J.expl.dia !== d || (J.expl.torre === false && (J.mods || []).includes('comunicacao'))) {
    const velhos = (J.expl && J.expl.sinais || []).filter(x => x.est === 'indo' || x.est === 'pronto');
    let sem = [...d].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0; const rnd = () => (sem = (sem * 1103515245 + 12345) >>> 0) / 4294967296;
    const lug = LUGARES.map((l, i) => i).sort(() => rnd() - .5).filter(i => !velhos.some(v => v.lug === i));
    const torre = (J.mods || []).includes('comunicacao');
    // sem a torre de comunicação os drones só alcançam a mata aqui perto (sucata). Resgate de gente só existe na Terra, não aqui
    const tipos = torre ? ['amostra', 'sucata', 'misterio', 'amostra', 'misterio', 'tempestade', 'sucata'] : ['sucata', 'sucata'];
    const extra = !torre ? [] : ['amostra', 'sucata', 'amostra', 'sucata', 'amostra', 'misterio'].slice(0, Math.min(5, nv('comunicacao') - 1)); tipos.push(...extra); if (torre && pq('radio-longo-alcance')) tipos.push('misterio');
    J.expl = { dia: d, torre, comb: Math.max(combMax(), (J.expl && J.expl.comb) || 0), combT: Date.now(), sinais: velhos.concat(tipos.map((t, k) => ({ id: d + k, tipo: t, lug: lug[k], est: 'livre' }))) };
    salvaJ();
  }
  // o combustível também se refaz aos poucos: +1 a cada 90 min, até o máximo
  const E = J.expl, mx = combMax(); E.combT = E.combT || Date.now();
  if (E.comb >= mx) E.combT = Date.now();
  else { const n = Math.floor((Date.now() - E.combT) / COMB_REGEN); if (n > 0) { E.comb = Math.min(mx, E.comb + n); E.combT += n * COMB_REGEN; if (E.comb >= mx) E.combT = Date.now(); salvaJ(); } }
  return E;
}
const COMB_REGEN = 90 * 60000;
const combFalta = () => { const E = expl(); return E.comb >= combMax() ? '' : ` (+1 em ${Math.ceil((E.combT + COMB_REGEN - Date.now()) / 60000)} min)`; };
const drones = () => 2 + Math.floor((nv('hangar') - 1) / 2) + (pq('drone-cargueiro') ? 1 : 0) + ((J.droneExtra || 0) > Date.now() ? 1 : 0), combMax = () => 6 + (nv('hangar') - 1) + (pq('tanque-maior') ? 2 : 0);
const dronesLivres = () => drones() - expl().sinais.filter(x => x.est === 'indo').length;
const atualizaSinais = () => { let mud = false; for (const x of expl().sinais) if (x.est === 'indo' && Date.now() >= x.fim) { x.est = 'pronto'; mud = true; } if (mud) salvaJ(); };
const fmt = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function enviaDrone(x) {
  const E = expl(); if (E.comb <= 0 || dronesLivres() <= 0 || x.est !== 'livre') return false;
  const rap = ((J.herois || []).includes('iara') ? .75 : 1) * (pq('drones-rapidos') ? .85 : 1);
  x.est = 'indo'; x.fim = Date.now() + SINAIS[x.tipo].min * 60000 * rap; E.comb--; salvaJ(); conta('drones'); return true;
}
function recolhe(x) {
  const L = LUGARES[x.lug][2]; let msg = '';
  J.mochila = J.mochila || {};
  if (x.tipo === 'amostra') { iniciaFreezer(); J.freezer.push({ id: x.id, nome: `Água e solo · ${L}`, de: L, t: Date.now() }); ganha(15, 5); msg = `Amostra de ${L} guardada no freezer do laboratório!`; }
  else if (x.tipo === 'sucata') { J.mochila.metal = (J.mochila.metal || 0) + 3; J.mochila.madeira = (J.mochila.madeira || 0) + 2; ganha(10, 15); msg = 'O drone trouxe 3 de metal e 2 de madeira para as obras.'; }
  else if (x.tipo === 'resgate' && (J.sobreviventes || 12) >= capAloj()) { ganha(10, 20); msg = `Encontramos uma pessoa em ${L}, mas o alojamento está cheio (${capAloj()} vagas). Ela foi levada para outro setor. Melhore o alojamento!`; }
  else if (x.tipo === 'resgate') { J.sobreviventes = (J.sobreviventes || 12) + 1; const ks = Object.keys(J.grupo || { pesq: 1 }); const k = ks[Math.floor(Math.random() * ks.length)]; J.grupo[k] = (J.grupo[k] || 0) + 1; ganha(25, 10); msg = `Resgatamos uma pessoa em ${L}! Ela já está a caminho da plataforma.`; }
  else if (x.tipo === 'misterio') { J.pistas = (J.pistas || 0) + 1; ganha(30, 40); msg = PISTAS[(J.pistas - 1) % PISTAS.length]; }
  else { const ok = Math.random() < .4 + .12 * (J.herois || []).length; if (ok) { ganha(30, 30); msg = 'O drone atravessou a tempestade e voltou carregado!'; } else msg = 'A tempestade foi forte demais. O drone voltou vazio, mas inteiro.'; }
  x.est = 'feito'; correio('relatorios', `Drone voltou de ${L}`, msg); salvaJ(); hud(); ganhaAf('iara'); ganhaPista('iara', 1);
  return msg;
}
function abreHangar() {
  atualizaSinais();
  let ov = document.getElementById('posto'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'posto'; ov.className = 'hg';
  const H = { mapa: [170, 515, 140], d1: [575, 1235, 160], d2: [775, 1060, 135], nave: [350, 800, 210] };
  ov.innerHTML = `<div class="po-cena"><div class="po-img"><img src="img/postos/hangar.webp" alt="">${Object.entries(H).map(([k, [x, y, r]]) => `<button class="po-h" data-k="${k}" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px"></button><div class="hg-tag" data-t="${k}" style="left:${x}px;top:${y - r * .8}px"></div>`).join('')}</div></div>
    <div class="po-top"><button class="po-volta">← Distrito</button><b>Hangar</b><span class="hg-st"></span></div>
    <div class="po-guia"><div class="av">${robo(J.cor)}</div><div class="bal"></div></div>`;
  app.appendChild(ov);
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight, e = Math.max(w / 941, h / 1672); pim.style.transform = `translate(${Math.min(0, Math.max(w - 941 * e, w / 2 - 470 * e))}px,${(h - 1672 * e) / 2}px) scale(${e})`; };
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta();
  const bal = ov.querySelector('.bal');
  bal.innerHTML = !(J.mods || []).includes('comunicacao') ? 'Sem a <b>torre de comunicação</b> não recebemos os sinais da Terra. Os drones só buscam sucata aqui perto. <b>Toque no mapa</b>.' : (J.herois || []).includes('iara') ? 'A Iara deixou os drones prontos. <b>Toque na tela do mapa</b> para ver os sinais de hoje!' : '<b>Toque na tela do mapa</b> para ver os sinais de hoje!';
  const pinta = () => {
    atualizaSinais(); const E = expl(), indo = E.sinais.filter(x => x.est === 'indo' || x.est === 'pronto');
    ov.querySelector('.hg-st').innerHTML = `<img class="ic" src="img/ic/combustivel.webp" alt=""> ${E.comb}/${combMax()}${combFalta()} · 🛸 ${dronesLivres()}/${drones()} livres`;
    ['d1', 'd2'].forEach((k, i) => { const x = indo[i]; ov.querySelector(`[data-t=${k}]`).textContent = !x ? 'Livre' : x.est === 'pronto' ? '✅ Voltou!' : `Volta em ${fmt(x.fim - Date.now())}`; });
    ov.querySelector('[data-t=mapa]').textContent = `📡 ${E.sinais.filter(x => x.est === 'livre').length} sinais`;
    ov.querySelector('[data-t=nave]').textContent = '🔒 Nave: hangar nível 3';
  };
  pinta(); const tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); pinta(); }, 1000);
  ov.querySelector('.po-volta').onclick = () => { clearInterval(tm); ro.disconnect(); ov.remove(); abreSetor(); };
  ov.querySelectorAll('.po-h').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === 'mapa') return abreMapa();
    if (k === 'nave') { bal.innerHTML = 'A nave tripulada precisa da piloto e do <b>hangar no nível 3</b>. Por enquanto, os drones fazem o trabalho.'; return; }
    const E = expl(), indo = E.sinais.filter(x => x.est === 'indo' || x.est === 'pronto'), x = indo[k === 'd1' ? 0 : 1];
    if (!x) { bal.innerHTML = 'Este drone está livre. Escolha um sinal no <b>mapa</b> para mandá-lo.'; return; }
    if (x.est === 'pronto') { bal.innerHTML = recolhe(x); pinta(); return; }
    bal.innerHTML = `Este drone foi atender: <b>${SINAIS[x.tipo].nome}</b> em ${LUGARES[x.lug][2]}. Volta em ${fmt(x.fim - Date.now())}.`;
  });
}
function abreMapa() {
  atualizaSinais();
  let ov = document.getElementById('mapa'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'mapa';
  ov.innerHTML = `<div class="po-cena"><div class="po-img"><img src="img/setor/mapa.webp" alt=""><div class="mp-pins"></div></div></div>
    <div class="po-top"><button class="po-volta">← Voltar</button><b>Sinais de hoje</b><span class="hg-st"></span></div>
    <div class="mp-card" style="display:none"></div>`;
  app.appendChild(ov);
  if (!(J.mods || []).includes('comunicacao')) { const c = ov.querySelector('.mp-card'); c.style.display = 'block'; c.dataset.msg = '1'; c.innerHTML = `<button class="mp-x">×</button><p>📡 <b>Sem a torre de comunicação, os sinais da Terra não chegam.</b> Por enquanto os drones só conseguem buscar sucata aqui perto. Construa a torre para liberar as missões do farol!</p>`; c.querySelector('.mp-x').onclick = () => { c.style.display = 'none'; }; }
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight, e = Math.max(w / 941, h / 1672); pim.style.transform = `translate(${(w - 941 * e) / 2}px,${(h - 1672 * e) / 2}px) scale(${e})`; };
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta();
  const card = ov.querySelector('.mp-card'); let sel = null;
  const pinta = () => {
    atualizaSinais(); const E = expl();
    ov.querySelector('.hg-st').innerHTML = `<img class="ic" src="img/ic/combustivel.webp" alt=""> ${E.comb}/${combMax()}${combFalta()} · 🛸 ${dronesLivres()}/${drones()}`;
    ov.querySelector('.mp-pins').innerHTML = E.sinais.map(x => { const [lx, ly] = LUGARES[x.lug];
      return `<button class="mp-pin ${x.est}" data-id="${x.id}" style="left:${lx}px;top:${ly}px"><i><b>${x.est === 'feito' ? '✓' : SINAIS[x.tipo].ic}</b></i>${x.est === 'indo' ? `<img class="mp-drone" src="img/setor/drone.webp" alt=""><u>${fmt(x.fim - Date.now())}</u>` : x.est === 'pronto' ? '<u>Voltou!</u>' : ''}</button>`; }).join('');
    ov.querySelectorAll('.mp-pin').forEach(b => b.onclick = () => { sel = b.dataset.id; mostra(); });
    if (sel) mostra(true);
  };
  const mostra = (soAtualiza) => {
    const x = expl().sinais.find(y => y.id === sel); if (!x) return; const S = SINAIS[x.tipo], L = LUGARES[x.lug][2];
    const acao = x.est === 'livre' ? (expl().comb <= 0 ? `<button class="btn" disabled>Sem combustível${combFalta()}</button>` : dronesLivres() <= 0 ? '<button class="btn" disabled>Os dois drones estão fora</button>' : `<button class="btn" data-a="vai">Enviar drone · ${Math.round(S.min * ((J.herois || []).includes('iara') ? .75 : 1))} min</button>`)
      : x.est === 'indo' ? `<button class="btn" data-a="acel">⏩ Acelerar · volta em ${fmt(x.fim - Date.now())}</button>` : x.est === 'pronto' ? '<button class="btn" data-a="pega">Recolher</button>' : '<button class="btn" disabled>Concluído ✓</button>';
    if (soAtualiza && card.dataset.msg) return;
    card.style.display = 'block'; card.dataset.msg = '';
    card.innerHTML = `<button class="mp-x">×</button><div class="mp-t"><i>${S.ic}</i><div><b>${S.nome}</b><span>${L}</span></div></div><p>${S.txt}</p><p class="mp-p">Recompensa: ${S.prem}</p>${acao}`;
    card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; };
    const a = card.querySelector('[data-a]');
    if (a) a.onclick = () => {
      if (a.dataset.a === 'acel') { acelerar(x, `Drone para ${L}`, () => pinta()); return; }
      if (a.dataset.a === 'vai') { if (enviaDrone(x)) { pinta(); } }
      else { const m = recolhe(x); pinta(); card.dataset.msg = '1'; card.innerHTML = `<button class="mp-x">×</button><div class="mp-t"><i>${S.ic}</i><div><b>${S.nome}</b><span>${L}</span></div></div><p>${m}</p>`; card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; card.dataset.msg = ''; }; }
    };
  };
  pinta(); const tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); pinta(); }, 1000);
  ov.querySelector('.po-volta').onclick = () => { clearInterval(tm); ro.disconnect(); ov.remove(); };
}


// ---------- Capítulo 4: a Iara, a Escola de Pilotos e a exploração do domo lacrado ----------
const DRONES = {
  bat: { nome: 'Batedores', ic: '🛰️', txt: 'Rápidos, com sensores: enxergam na fumaça e acham curtos-circuitos.' },
  car: { nome: 'Cargueiros', ic: '🚁', txt: 'Fortes, com garras: tiram escombros e forçam portas emperradas.' },
  res: { nome: 'Resgatadores', ic: '🛸', txt: 'Delicados, com redes macias: resgatam animais assustados.' }
};
const OBST = {
  escombro: { nome: 'Escombros', ic: '🧱' }, fumaca: { nome: 'Fumaça', ic: '🌫️' }, curto: { nome: 'Curto-circuito', ic: '⚡' },
  porta: { nome: 'Porta emperrada', ic: '🚪' }, pet: { nome: 'Animal assustado', ic: '🐕' }
};
const EFIC = { bat: { fumaca: 1.6, curto: 1.4, escombro: .5, porta: .5, pet: .7 }, car: { escombro: 1.6, porta: 1.5, fumaca: .5, curto: .7, pet: .5 }, res: { pet: 1.8, curto: .8, fumaca: .8, escombro: .6, porta: .6 } };
const AREAS = ['Portão do domo', 'Praça abandonada', 'Moradias vazias', 'Estufa esquecida', 'Laboratório trancado'];
const PISTAS_DOMO = [
  'Nos registros do portão: o domo foi lacrado às pressas. Ninguém levou nada.',
  'Um cartaz na praça: "Reunião com o líder CANCELADA de novo". Os moradores reclamavam e ninguém ouvia.',
  'Num quarto, um diário: "O doutor do bloco C trabalha a noite toda. Ouvi rugidos lá embaixo."',
  'Na estufa, potes etiquetados com DNA de espécies extintas. Mamute? Isso não é permitido…',
  'A porta do laboratório tem marcas de garras do lado de DENTRO. O que saiu daqui?'
];
const escolaOk = () => (J.herois || []).includes('iara') && (J.mods || []).includes('hangar');
function tropas() { J.tropas = J.tropas || { bat: 0, car: 0, res: 0 }; return J.tropas; }
const capTropa = () => 12 + 6 * (nv('hangar') - 1);
const totTropa = () => Object.values(tropas()).reduce((a, b) => a + b, 0) + ((J.treino && J.treino.n) || 0);
function verTreino() { const T = J.treino; if (T && Date.now() >= T.fim) { tropas()[T.k] += T.n; J.treino = null; salvaJ(); aviso(`🛰️ ${T.n} ${DRONES[T.k].nome.toLowerCase()} prontos!`); conta('drones_tr', T.n); } }
function fase(s) {   // fase s (1..20): obstáculos e resistência
  const tipos = ['escombro', 'fumaca', 'porta', 'curto', 'pet'], ob = {};
  const n = s < 3 ? 1 : s < 9 ? 2 : 3;
  for (let i = 0; i < n; i++) { const t = tipos[(s * 3 + i * 2) % 5]; ob[t] = (ob[t] || 0) + (s <= 2 ? 2 : Math.round(4 * Math.pow(1.22, s - 1) * (1 + i * .25))); }
  return { s, area: AREAS[Math.min(4, Math.floor((s - 1) / 4))], ob };
}
const herMult = (hs, t) => { let m = 1; if (hs.includes('iara')) m *= 1.2; if (hs.includes('tome') && t === 'fumaca') m *= 1.4; if (hs.includes('cida')) m *= t === 'pet' ? 1.3 : 1.05; if (hs.includes('lia') && t === 'curto') m *= 1.2; return m; };
function forcaContra(sq, hs, t) { return Object.entries(sq).reduce((a, [k, n]) => a + n * EFIC[k][t], 0) * herMult(hs, t); }
function domo() { J.domo = J.domo || { max: 0, bauT: Date.now(), pets: 0 }; return J.domo; }
function bauDomo() { const D = domo(), h = Math.min(8, (Date.now() - D.bauT) / 3600e3); const f = pq('scanner-domo') ? 1.15 : 1; return { h, metal: Math.floor(h * (1 + D.max * .6) * f), cred: Math.floor(h * (4 + D.max * 3) * f), madeira: Math.floor(h * (1 + D.max * .4) * f) }; }
// chegada da Iara: começo do capítulo 4 (se o hangar já existe) ou quando o hangar for construído no cap. 4+
function chegadaIara() {
  if ((J.herois || []).includes('iara') || J.iaraVem) return;
  if (!(J.cap && J.cap.i >= 2) || !(J.mods || []).includes('hangar')) return;
  J.iaraVem = true; salvaJ();
  const vai = () => dialogo('cmd', 'Liderança! Uma nave de resgate foi atingida por uma tempestade na subida e chegou avariada ao porto. A tripulação está bem, mas a piloto pediu para falar com você.', () =>
    revelaHeroi('iara', () => dialogo('iara', 'Eu sou a Iara. Eu era piloto do distrito vizinho… aquele que ficou vazio. Quando tudo desmoronou, fui eu que tirei o pessoal de lá.', () =>
      dialogo('iara', 'O Comando lacrou o domo em quarentena. Ninguém entra a pé. Mas drones entram. Deixaram sementes, equipamentos… e bichinhos lá dentro. Me deixa treinar pilotos no seu hangar?', () => {
        const T = tropas(); T.bat = Math.max(T.bat, 3); salvaJ(); faixa('🛰️ Novo: Escola de Pilotos e Exploração! (+3 batedores da nave)', 0); necessidades(); }), 'neutra')), 'preocupada');
  quandoCarregar(vai);
}
function painelExplorar(aba) {
  verTreino();
  if (!escolaOk()) return abreMapa();
  aba = aba || 'domo';
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev xpp';
  document.getElementById('setor').appendChild(ov);
  let tm = null;
  const pinta = () => {
    verTreino(); const T = tropas(), D = domo(), F = fase(D.max + 1), B = bauDomo(), tr = J.treino;
    let corpo = '';
    if (aba === 'escola') {
      corpo = `<p class="ph-txt">A Iara treina os pilotos. Cada tipo de drone é bom contra obstáculos diferentes. Vagas no hangar: <b>${totTropa()}/${capTropa()}</b></p>
        ${tr ? `<div class="xp-tr">⏳ Treinando ${tr.n} ${DRONES[tr.k].nome.toLowerCase()} · <b class="xp-t">${fmtResta(tr.fim - Date.now())}</b></div>` : ''}
        <div class="xp-l">${Object.entries(DRONES).map(([k, d]) => `<div class="xp-d"><i>${d.ic}</i><div><b>${d.nome} · ${T[k]}</b><span>${d.txt}</span></div><button class="btn" data-k="${k}" ${tr || totTropa() + 3 > capTropa() ? 'disabled' : ''}>+3<small>⚙️ 3 · ${MOEDA} 15</small></button></div>`).join('')}</div>`;
    } else if (aba === 'fauna') corpo = abaFauna(ov, pinta);
    else if (aba === 'coleta') corpo = abaColeta(ov, pinta);
    else {
      const sq = { ...T }, hs = (J.herois || []).filter(h => ['iara', 'tome', 'cida', 'lia'].includes(h));
      corpo = `<div class="xp-bau"><span>📦 Coleta dos drones (${B.h.toFixed(1).replace('.', ',')} h de 8)</span><button class="btn ${B.cred ? '' : 'claro'}" ${B.cred ? '' : 'disabled'}>Coletar</button></div>
        <div class="xp-fase"><small>${F.area}</small><b>Fase ${F.s}</b>
        ${Object.entries(F.ob).map(([t, r]) => { const p = forcaContra(sq, hs, t), ok = p >= r; return `<div class="xp-o"><i>${OBST[t].ic}</i><span>${OBST[t].nome}</span><div class="xp-b"><em style="width:${Math.min(100, 100 * p / r)}%" class="${ok ? 'ok' : ''}"></em></div><small>${Math.round(p)}/${r}</small></div>`; }).join('')}
        <p class="xp-her">Heróis em campo: ${hs.length ? hs.map(h => HEROIS[h].nome.split(' ')[0]).join(', ') : 'nenhum'} ${hs.includes('iara') ? '· Voo rasante +20%' : ''}</p>
        <button class="btn xp-ir" ${Object.values(T).some(n => n) ? '' : 'disabled'}>🚀 Mandar os drones</button></div>
        <p class="cx-dica">Fases vencidas: ${D.max} · Pets resgatados: ${D.pets}. Treine o tipo certo de drone para cada obstáculo.</p>`;
    }
    ov.innerHTML = aba === 'escola' ? `<div class="ph-tit">🪖 Escola de Pilotos</div>${corpo}<button class="btn claro xp-x">Fechar</button>` : `<div class="ph-tit">🛰️ Exploração</div><div class="ev-abas cor-abas"><button data-a="domo" class="${aba === 'domo' ? 'on' : ''}">Domo</button><button data-a="coleta" class="${aba === 'coleta' ? 'on' : ''} ${J.colFora && Date.now() >= J.colFora.fim ? 'dot' : ''}">Coleta</button>${faunaLib() ? `<button data-a="fauna" class="${aba === 'fauna' ? 'on' : ''} ${fauna().oc && !fauna().oc.jaula ? 'dot' : ''}">Fauna</button>` : ''}</div>${corpo}<button class="btn claro xp-x">Fechar</button>`;
    ov.querySelector('.xp-x').onclick = () => { clearInterval(tm); ov.remove(); };
    ov.querySelectorAll('.ev-abas button').forEach(b => b.onclick = () => { if (b.dataset.a === 'terra') { clearInterval(tm); ov.remove(); abreMapa(); return; } aba = b.dataset.a; pinta(); });
    ov.querySelectorAll('.xp-d .btn').forEach(b => b.onclick = () => { const M = J.mochila = J.mochila || {};
      if ((M.metal || 0) < 3 || J.cred < 15) { aviso('Faltam metal ou créditos para treinar.'); return; }
      M.metal -= 3; J.cred -= 15; J.treino = { k: b.dataset.k, n: pq('treino-pilotos') ? 4 : 3, fim: Date.now() + 20e3 }; salvaJ(); hud(); pinta(); });
    const bc = ov.querySelector('.xp-bau .btn'); if (bc) bc.onclick = () => { const B2 = bauDomo(); daPremio({ metal: B2.metal, cred: B2.cred, madeira: B2.madeira }); domo().bauT = Date.now(); salvaJ(); aviso(`📦 ${txtSimples({ metal: B2.metal, madeira: B2.madeira, cred: B2.cred })}`); pinta(); necessidades(); };
    const bi = ov.querySelector('.xp-ir'); if (bi) bi.onclick = () => missaoDomo(ov, pinta);
  };
  pinta(); tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); const fr = ov.querySelector('.fa-r'); if (fr && J.colFora && aba === 'coleta') { fr.textContent = fmtSeg(J.colFora.fim - Date.now()); if (Date.now() >= J.colFora.fim) pinta(); } else if (fr && fauna().oc) fr.textContent = fauna().oc.jaula ? fmtSeg(fauna().oc.jaula - Date.now()) : fmtResta(fauna().oc.prazo - Date.now()); if (fauna().oc && fauna().oc.jaula && Date.now() >= fauna().oc.jaula) { verFauna(); pinta(); } const t = ov.querySelector('.xp-t'); if (t && J.treino) t.textContent = fmtResta(J.treino.fim - Date.now()); if (J.treino && Date.now() >= J.treino.fim) pinta(); }, 1000);
}
function missaoDomo(ov, depois) {   // animação curta: os drones vencem (ou não) cada obstáculo
  const D = domo(), F = fase(D.max + 1), sq = { ...tropas() }, hs = (J.herois || []).filter(h => ['iara', 'tome', 'cida', 'lia'].includes(h));
  const res = Object.entries(F.ob).map(([t, r]) => ({ t, r, p: forcaContra(sq, hs, t) })), vence = res.every(x => x.p >= x.r);
  const cena = document.createElement('div'); cena.className = 'xp-cena';
  cena.innerHTML = `<div class="xp-voo">${Object.entries(sq).flatMap(([k, n]) => Array(Math.min(n, 6)).fill(DRONES[k].ic)).map((ic, i) => `<i style="animation-delay:${i * .12}s">${ic}</i>`).join('')}</div>
    ${res.map(x => `<div class="xp-o"><i>${OBST[x.t].ic}</i><span>${OBST[x.t].nome}</span><div class="xp-b"><em data-alvo="${Math.min(100, 100 * x.p / x.r)}"></em></div></div>`).join('')}<b class="xp-res"></b>`;
  ov.appendChild(cena);
  requestAnimationFrame(() => cena.querySelectorAll('.xp-b em').forEach(e => { e.style.width = e.dataset.alvo + '%'; if (+e.dataset.alvo >= 100) e.classList.add('ok'); }));
  setTimeout(() => {
    const r = cena.querySelector('.xp-res');
    if (vence) {
      D.max = F.s; const pr = { metal: 3 + F.s, madeira: 2 + F.s, cred: 20 + 8 * F.s }; if (F.s % 2 === 0) pr.polen = 5; if (F.s === 1) { J.pvIara = 'ok'; setTimeout(() => celebraCapitulo('Portão do domo', pr, null, 'Primeira exploração'), 1600); }
      if (F.ob.pet) D.pets += 1;
      daPremio(pr); conta('domo'); salvaJ(); somConquista(true);
      r.innerHTML = `✅ Fase ${F.s} vencida! ${txtSimples(pr)}${F.ob.pet ? ' · 🐕 Um pet resgatado!' : ''}`;
      if (F.s % 4 === 0) { const txt = PISTAS_DOMO[F.s / 4 - 1]; if (txt) setTimeout(() => { correio('relatorios', `Pista no domo: ${F.area}`, txt); dialogo('iara', '🔍 ' + txt, null, 'neutra'); }, 1800); }
    } else r.innerHTML = '❌ Os drones voltaram: algum obstáculo foi forte demais. Treine o tipo certo e tente de novo.';
    r.classList.add('on');
    setTimeout(() => { cena.remove(); depois(); necessidades(); }, 2600);
  }, 2400);
}

// a Escola de Pilotos ganha prédio próprio no Deck 2 (arte V31) quando a Iara chega
function poeEscola() {
  if (!escolaOk()) return; J.mods = J.mods || [];
  if (!J.mods.includes('escola')) { J.mods.push('escola'); salvaJ(); if (setorCtl && setorCtl.religar) setorCtl.religar('escola', 3); }
  if (setorCtl && setorCtl.escola) setorCtl.escola(tropas(), (J.herois || []).includes('iara'));
}
setInterval(() => { try { if (J.fase === 'fim1') { poeEscola(); if (setorCtl && setorCtl.herois) setorCtl.herois(heroisMapaLista() || []); } } catch (e) { } }, 6e3);
// ---------- Contenção de fauna: animais que passaram pelo corredor ecológico ----------
// peso em kg (min, max); forca = quanto custa conduzir; orig = de onde veio
const FAUNA = {
  capivara: { nome: 'Capivara', ic: '🦫', orig: 'da lagoa da reserva', kg: [35, 65], forca: 4, grande: false },
  jacare: { nome: 'Jacaré-açu', ic: '🐊', orig: 'do igapó, pela comporta de água', kg: [80, 200], forca: 7, grande: false },
  anta: { nome: 'Anta', ic: '🦛', orig: 'da mata, seguindo o cheiro da agrofloresta', kg: [150, 300], forca: 8, grande: false },
  tamandua: { nome: 'Tamanduá-bandeira', ic: '🐜', orig: 'do ecótono com o cerrado', kg: [25, 45], forca: 4, grande: false },
  leao: { nome: 'Leão jovem', ic: '🦁', orig: 'da savana: um macho jovem expulso do bando, procurando território', kg: [150, 210], forca: 16, grande: true },
  tigre: { nome: 'Tigre', ic: '🐅', orig: 'da floresta tropical asiática, por uma comporta com pane', kg: [140, 260], forca: 18, grande: true },
  urso: { nome: 'Urso-pardo', ic: '🐻', orig: 'da região temperada, atrás das frutíferas', kg: [180, 350], forca: 20, grande: true },
  onca: { nome: 'Onça-pintada', ic: '🐆', orig: 'da Amazônia, por uma cerca derrubada pela chuva', kg: [60, 120], forca: 14, grande: true }
};
const DOSES = [['baixa', 'Dose baixa', 'até ~80 kg'], ['media', 'Dose média', '~80 a 200 kg'], ['alta', 'Dose alta', 'mais de ~200 kg']];
const classeKg = kg => kg < 80 ? 'baixa' : kg <= 200 ? 'media' : 'alta';
const faunaLib = () => escolaOk() && J.cap && J.cap.i >= 3;   // a partir do cap. 5
function fauna() { J.fauna = J.fauna || { oc: null, prox: 0, reab: [], soltos: 0 }; return J.fauna; }
const fmtSeg = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, '0')}s` : `${s}s`; };
function verFauna() {
  if (!faunaLib()) return null;
  const F = fauna(), ag = Date.now();
  if (F.oc && F.oc.jaula && ag >= F.oc.jaula) { const o = F.oc; F.oc = null; F.prox = ag + 4 * 3600e3; conta('fauna'); daPremio({ cred: 40, polen: 4 }); salvaJ();
    correio('relatorios', `${FAUNA[o.esp].ic} ${FAUNA[o.esp].nome} na jaula`, 'A isca funcionou. O animal foi levado de volta pelo corredor, sem ferimentos. +40 créditos, ✦4.'); }
  if (F.oc && !F.oc.jaula && ag > F.oc.prazo) { const o = F.oc; F.oc = null; F.prox = ag + 4 * 3600e3; J.opi = Math.max(-20, (J.opi || 0) - 4); salvaJ();
    correio('relatorios', `${FAUNA[o.esp].ic} ${FAUNA[o.esp].nome} ficou solto(a)`, 'Ninguém atendeu a ocorrência a tempo. O Comando Central conteve o animal, mas os moradores passaram a noite com medo. Satisfação −4.'); }
  if (!F.oc && ag >= F.prox) {
    const leves = ['capivara', 'tamandua', 'jacare', 'anta'], grandes = ['leao', 'onca', 'tigre', 'urso'];
    const pool = !F.soltos && !st('fauna') ? ['capivara'] : J.cap.i >= 6 ? leves.concat(grandes, grandes) : leves;
    const esp = pool[Math.floor(Math.random() * pool.length)], A = FAUNA[esp];
    const lab = (J.mods || []).includes('laboratorio');
    F.oc = { esp, kg: Math.round(A.kg[0] + Math.random() * (A.kg[1] - A.kg[0])), prazo: ag + (lab ? 45 : 30) * 60e3, lab, tent: 0 };
    salvaJ(); faixa(`${A.ic} Ocorrência de fauna! ${A.nome} fora do corredor`, 0);
  }
  return F;
}
function abaFauna(ov, pinta) {
  const F = verFauna(); if (!F) return '<p class="ph-txt">As ocorrências de fauna começam no capítulo 5.</p>';
  const T = tropas(), hs = (J.herois || []);
  let h = '';
  if (F.oc) {
    const o = F.oc, A = FAUNA[o.esp], viu = T.bat > 0;
    h += `<div class="xp-fase fa-oc"><small>Ocorrência · ${A.grande ? 'perigo alto' : 'perigo baixo'}</small><b>${A.ic} ${A.nome}</b>
      <p class="fa-t">Veio ${A.orig}.</p>
      ${o.lab ? '<p class="fa-t">🧬 Alerta antecipado: o laboratório achou DNA do animal na água do corredor, e vocês ganharam 15 minutos.</p>' : ''}
      <p class="fa-t">${viu ? `🛰️ Os batedores, com sensor térmico, estimam <b>~${Math.round(o.kg / 10) * 10} kg</b>.` : '❔ Sem batedores, ninguém sabe o peso. A dose vai no chute.'}</p>
      <p class="fa-t">⏳ ${o.jaula ? `Jaula armada: o animal entra em <b class="fa-r">${fmtSeg(o.jaula - Date.now())}</b>` : `Prazo: <b class="fa-r">${fmtResta(o.prazo - Date.now())}</b>`}</p>
      ${o.jaula ? '' : `<div class="fa-op"><b>💉 Sedar</b><span>Rápido. A dose precisa combinar com o peso: fraca e ele não dorme; forte demais e ele se machuca.</span><div class="fa-dos">${DOSES.map(([k, n, d]) => `<button class="btn" data-d="${k}">${n}<small>${d}</small></button>`).join('')}</div></div>
      <div class="fa-op"><b>📢 Conduzir com drones</b><span>Luz e som levam o animal de volta à comporta. Ninguém se fere, mas precisa de drones suficientes.</span><button class="btn" data-a="conduzir">Conduzir<small>força ${Math.round(forcaConduz())}/${A.forca}</small></button></div>
      <div class="fa-op"><b>🪤 Jaula com isca</b><span>A mais segura, mas demora.</span><button class="btn" data-a="jaula">Armar jaula<small>${MOEDA} 30 · ${A.grande ? 8 : 4} min</small></button></div>`}
    </div>`;
  } else h += `<div class="xp-fase"><small>Corredores ecológicos</small><b>Tudo calmo</b><p class="fa-t">Nenhum animal fora do lugar. Próxima ronda em ${fmtResta(F.prox - Date.now())}.</p></div>`;
  h += `<div class="fa-sub">🩹 Reabilitação de fauna</div>`;
  h += F.reab.length ? `<div class="xp-l">${F.reab.map((r, i) => { const A = FAUNA[r.esp], ok = Date.now() >= r.fim; return `<div class="xp-d"><i>${A.ic}</i><div><b>${A.nome}</b><span>${ok ? 'Recuperado(a)! Pronto(a) para voltar à reserva.' : `${r.motivo} · alta em ${fmtResta(r.fim - Date.now())}`}</span></div>${ok ? `<button class="btn" data-s="${i}">Soltar</button>` : `<button class="btn claro" data-c="${i}">Cuidar<small>🌾 2% comida</small></button>`}</div>`; }).join('')}</div>`
    : '<p class="cx-dica">Nenhum animal em tratamento. Quando um bicho se machuca na contenção, ele vem para cá.</p>';
  h += `<p class="cx-dica">Animais devolvidos à reserva: ${F.soltos}. Abater nunca é opção na Estação Semente.</p>`;
  setTimeout(() => {
    ov.querySelectorAll('.fa-dos .btn').forEach(b => b.onclick = () => contem(ov, pinta, 'sedar', b.dataset.d));
    ov.querySelectorAll('.fa-op [data-a]').forEach(b => b.onclick = () => contem(ov, pinta, b.dataset.a));
    ov.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const r = F.reab.splice(+b.dataset.s, 1)[0]; F.soltos++; daPremio({ polen: FAUNA[r.esp].grande ? 12 : 6, cred: 30 }); conta('fauna_solta'); salvaJ(); somConquista(true); faixa(`🌿 ${FAUNA[r.esp].nome} voltou para a reserva!`, 0); pinta(); });
    ov.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const r = F.reab[+b.dataset.c]; const N = J.nec = J.nec || {}; if ((N.comida || 0) < 20) { aviso('A comida do distrito está baixa demais.'); return; } N.comida -= 2; r.fim -= 10 * 60e3; salvaJ(); pinta(); });
  }, 0);
  return h;
}
function forcaConduz() { const T = tropas(), hs = J.herois || []; return (T.bat * 1 + T.res * 1.4 + T.car * .5) * (hs.includes('iara') ? 1.2 : 1); }
function contem(ov, pinta, modo, dose) {
  const F = fauna(), o = F.oc; if (!o) return; const A = FAUNA[o.esp], hs = J.herois || [];
  if (modo === 'jaula') { if (J.cred < 30) { aviso('Faltam créditos.'); return; } J.cred -= 30; o.jaula = Date.now() + (A.grande ? 8 : 4) * 60e3; salvaJ(); hud(); pinta(); return; }
  let res, fer = null;
  if (modo === 'conduzir') {
    const p = forcaConduz();
    if (p >= A.forca) res = 'ok';
    else { res = 'falha'; o.tent++; J.opi = Math.max(-20, (J.opi || 0) - 1); }
  } else {
    const certa = classeKg(o.kg), ordem = ['baixa', 'media', 'alta'], dif = ordem.indexOf(dose) - ordem.indexOf(certa);
    const resiste = Math.random() < (A.grande ? .15 : .05) * (hs.includes('tome') ? .5 : 1);
    if (dif === 0 && !resiste) res = 'ok';
    else if (dif > 0) { res = 'ferido'; fer = 'Sedação forte demais: respiração fraca'; }
    else { res = 'ferido'; fer = resiste && dif === 0 ? 'Resistiu ao sedativo e se feriu na fuga' : 'Dose fraca: fugiu assustado e se machucou'; J.opi = Math.max(-20, (J.opi || 0) - 2); }
  }
  const cena = document.createElement('div'); cena.className = 'xp-cena';
  cena.innerHTML = `<div class="xp-voo"><i>${A.ic}</i>${modo === 'conduzir' ? '<i style="animation-delay:.2s">🛰️</i><i style="animation-delay:.4s">🛸</i>' : modo === 'sedar' ? '<i style="animation-delay:.2s">💉</i>' : ''}</div><b class="xp-res"></b>`;
  ov.appendChild(cena);
  setTimeout(() => {
    const r = cena.querySelector('.xp-res');
    if (res === 'ok') { F.oc = null; F.prox = Date.now() + 4 * 3600e3; const pr = { cred: A.grande ? 90 : 45, polen: A.grande ? 10 : 5 }; daPremio(pr); conta('fauna'); somConquista(true);
      r.innerHTML = `✅ ${A.nome} ${modo === 'sedar' ? 'dormiu na hora certa e' : ''} voltou em segurança pela comporta! ${txtSimples(pr)}`;
      if (!hs.includes('cida') || Math.random() < .5) J.opi = Math.min(20, (J.opi || 0) + 1); }
    else if (res === 'ferido') { F.oc = null; F.prox = Date.now() + 4 * 3600e3; conta('fauna'); F.reab.push({ esp: o.esp, fim: Date.now() + (A.grande ? 90 : 40) * 60e3, motivo: fer });
      r.innerHTML = `🩹 ${fer}. O animal foi contido e levado para a reabilitação de fauna.`; }
    else r.innerHTML = `❌ Os drones não deram conta: o animal desviou para perto do deck e os moradores se assustaram. Treine mais drones ou tente outra abordagem.`;
    r.classList.add('on'); salvaJ();
    setTimeout(() => { cena.remove(); pinta(); necessidades(); }, 2800);
  }, 1800);
}
// ronda dos corredores: confere as ocorrências a cada 30 s
setInterval(() => { try { if (J && J.fase === 'fim1') verFauna(); } catch (e) { } }, 30e3);
// ---------- capítulos da campanha (até o Reator 7) ----------
const tem = id => (J.mods || []).includes(id);
const vaiPred = id => () => { if (tem(id) || id === 'reator') painelPredio(id, null); else apontaLote(id, `Toque no lote com 🔨 para construir ${NOMEP[id]}.`); };
const vaiAgro = k => () => { if (setorCtl && setorCtl.focar) setorCtl.focar('agro-' + k); painelAgro('agro-' + k); };
const mReligar = (id) => ({ t: `Construir ${NOMEP[id]}`, v: () => tem(id) ? 1 : 0, meta: 1, ir: vaiPred(id) });
const mNivel = (id, n) => ({ t: `${NOMEP[id]} no nível ${n}`, v: () => tem(id) || id === 'reator' ? nv(id) : 0, meta: n, ir: vaiPred(id) });
const mAgro = (k, n) => ({ t: `${AGRO[k].nome}: estágio ${n}`, v: () => agroEst()[k] || 0, meta: n, ir: vaiAgro(k) });
const st = k => (J.stats || {})[k] || 0;
const CAPS = [
  { tit: 'Mãos à obra', txt: 'O alojamento está de pé e todos dormiram em segurança. Agora o distrito precisa produzir: comida, ar e gente trabalhando junto.', fim: 'Primeiro turno, oficina de pé e o primeiro kit fabricado. Agora o distrito constrói com as próprias mãos!',
    m: [mReligar('estufa'), { t: 'Fazer 1 turno de trabalho', v: () => st('turnos'), meta: 1, ir: () => IR.turnos() }, mReligar('oficina'), { t: 'Fabricar 1 kit de obra', v: () => st('kitsFab'), meta: 1, ir: () => (J.mods || []).includes('oficina') ? painelKits() : apontaLote('oficina', 'Construa a oficina primeiro.') }, mAgro('B', 1), mNivel('reator', 2)],
    r: { polen: 30, cristais: 20, acel15: 2, cred: 60 } },
  { tit: 'Respirar', txt: 'Com tanta gente, o ar pesa e a comida aperta. Os moradores começaram a deixar cartinhas na Caixa de Sugestões: leia o que eles sentem, atenda os pedidos e amplie a estufa e a agrofloresta.', fim: 'O ar está mais leve e a comida não falta. Os moradores já sorriem pelos corredores.',
    m: [{ t: 'Ter 4 prédios funcionando', v: () => (J.mods || []).length, meta: 4, ir: () => IR.religar() }, mAgro('C', 1), mNivel('estufa', 3), { t: 'Atender 1 pedido dos moradores (Caixa de Sugestões)', v: () => (J.stats || {}).sos || 0, meta: 1, ir: () => (typeof painelCaixa === 'function' && cxLib() ? painelCaixa('sos') : aviso('A Caixa de Sugestões abre neste capítulo.')) }, { t: 'Mobiliar o alojamento', v: () => mobPronta() ? 1 : 0, meta: 1, ir: vaiPred('alojamento') }, mNivel('reator', 3)],
    r: { polen: 40, cristais: 25, acel60: 1, metal: 10, madeira: 10 } },
  { tit: 'A Piloto', txt: 'Uma nave de resgate está chegando avariada ao porto. O hangar precisa estar pronto para receber a tripulação, e quem pilota essa nave vai mudar a história do distrito.', fim: 'A Iara chegou, os drones voam e o domo lacrado começa a revelar seus segredos. Bom trabalho, liderança.',
    m: [mReligar('hangar'), { t: 'Receber a piloto da nave avariada', v: () => (J.herois || []).includes('iara') ? 1 : 0, meta: 1, ir: () => (J.mods || []).includes('hangar') ? chegadaIara() : apontaLote('hangar', 'Construa o hangar para receber a nave.') },
      { t: 'Treinar 6 drones na Escola de Pilotos', v: () => Object.values(J.tropas || {}).reduce((a, b) => a + b, 0), meta: 6, ir: () => painelExplorar('escola') },
      { t: 'Vencer a fase 4 do domo lacrado', v: () => (J.domo || {}).max || 0, meta: 4, ir: () => painelExplorar('domo') },
      { t: 'Mobiliar o refeitório', v: () => mobRefPronta() ? 1 : 0, meta: 1, ir: vaiPred('refeitorio') }, mNivel('reator', 4)],
    r: { polen: 50, cristais: 30, acel60: 1, reparo: 2 } },
  { tit: 'Tempestade Solar', txt: 'O Sol está agitado. A central de comunicação vai captar os alertas, e um distrito preparado atravessa a tempestade sem perder ninguém.', fim: 'O domo aguentou e o painel voltou a funcionar. Agora a equipe de obras trabalha em duas frentes!',
    m: [mReligar('comunicacao'), { t: 'Oxigênio acima de 70% antes da tempestade', v: () => (J.solar && J.solar.prep) || (J.solar && J.solar.fase === 'aviso' && (J.nec || {}).o2 >= 70) || (J.solar && J.solar.ok) ? 1 : 0, meta: 1, ir: () => painelSolar() }, mNivel('oficina', 3),
      { t: 'Atravessar a tempestade solar', v: () => st('tempestades'), meta: 1, ir: () => J.solar ? painelSolar() : apontaLote('comunicacao', 'Construa a central de comunicação para receber o alerta.') },
      { t: 'Consertar o painel do reator', v: () => J.solar && J.solar.ok ? 1 : 0, meta: 1, ir: () => J.solar && J.solar.fase === 'dano' ? solarConserto() : painelSolar() }, mNivel('reator', 5)],
    r: { polen: 60, cristais: 40, acel60: 2, cred: 120 } },
  { tit: 'O Distrito Vazio', txt: 'Os drones estão chegando ao fundo do domo lacrado. O que aconteceu com o distrito vizinho pode acontecer com qualquer um… se ninguém cuidar de ninguém.', fim: 'Você viu o que o abandono faz, e escolheu um distrito onde se investiga antes de acusar. A Capitã Ester cuida da ordem ao seu lado.',
    m: [{ t: 'Vencer a fase 8 do domo lacrado', v: () => (J.domo || {}).max || 0, meta: 8, ir: () => painelExplorar('domo') }, { t: 'Ouvir a Iara sobre o distrito vizinho', v: () => c6().iara ? 1 : 0, meta: 1, ir: () => c6Iara() },
      { t: 'Abrir o portão do distrito vazio', v: () => c6().portao ? 1 : 0, meta: 1, ir: () => c6Portao() }, { t: 'Receber a Guarda do Distrito', v: () => J.guarda ? 1 : 0, meta: 1, ir: () => c6Guarda() },
      { t: 'Resolver a primeira ocorrência', v: () => c6().ocorr ? 1 : 0, meta: 1, ir: () => c6Ocorrencia() }, mNivel('reator', 6)],
    r: { polen: 80, cristais: 50, acel60: 3, reparo: 2 } },
  { tit: 'Acolher', txt: 'As naves vão chegar cada vez mais cheias. Um distrito forte tem floresta viva, casa para todos e um reator capaz de sustentar tudo.', fim: 'Você transformou um terreno degradado num lar com floresta. A Terra ainda precisa de nós, mas o seu distrito está pronto.',
    m: [{ t: 'Todas as áreas da agrofloresta no estágio 2', v: () => Math.min(...['A', 'B', 'C', 'D'].map(k => agroEst()[k] || 0)), meta: 2, ir: () => vaiAgro(['A', 'B', 'C', 'D'].find(k => (agroEst()[k] || 0) < 2) || 'A')() }, mNivel('alojamento', 5), { t: 'Chegar a 30 moradores', v: () => J.sobreviventes || 12, meta: 30, ir: () => painelResgate() }, { t: 'Concluir 15 melhorias de prédios', v: () => st('melhorias'), meta: 15, ir: () => painelPredio('reator', null) }, mNivel('reator', 7)],
    r: { polen: 120, cristais: 80, acel60: 4 } }
];
function cap() { J.cap = J.cap || { i: 0, pegos: [] }; return J.cap; }
const capAtivo = () => J.fase === 'fim1' && cap().i < CAPS.length;
const premioMis = i => ({ cred: 10 + 5 * i, polen: 3 });
function painelCap() {
  if (!capAtivo()) return painelEventos();
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev capp';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const C = cap(), K = CAPS[C.i]; if (!K) { ov.remove(); barraMissao(); return; }
    const feitas = K.m.filter((m, i) => C.pegos.includes(i) || m.v() >= m.meta).length, tudo = feitas === K.m.length;   // a barra conta a tarefa feita, não o prêmio resgatado
    ov.innerHTML = `<div class="ph-tit">Capítulo ${C.i + 2}</div><div class="cp-nome">${K.tit}</div>
      <div class="cp-txt"><img src="img/comandante-neutra.webp" alt=""><p>${K.txt}</p></div>
      <div class="cp-prog"><i style="width:${Math.round(100 * feitas / K.m.length)}%"></i><span>${feitas}/${K.m.length}</span></div>
      <div class="cp-l">${K.m.map((m, i) => { const v = Math.min(m.v(), m.meta), ok = v >= m.meta, pego = C.pegos.includes(i);
        return `<div class="cp-i${pego ? ' pego' : ok ? ' ok' : ''}" data-i="${i}"><div><b>${m.t}</b><small>${m.meta > 1 ? `${v}/${m.meta} · ` : ''}${txtPremio(premioMis(C.i))}</small></div><button>${pego ? '✓' : ok ? 'Pegar' : 'Ir'}</button></div>`; }).join('')}</div>
      <div class="cp-fim${tudo ? ' pronto' : ''}"><span>🎁 Prêmio do capítulo</span><small>${txtPremio(K.r)}</small><button class="btn" ${tudo ? '' : 'disabled'}>${tudo ? 'Concluir capítulo' : 'Conclua todas as missões'}</button></div>
      <button class="btn claro cp-x">Fechar</button>`;
    ov.querySelector('.cp-x').onclick = () => { ov.remove(); barraMissao(); };
    ov.querySelectorAll('.cp-i').forEach(el => el.querySelector('button').onclick = () => { const i = +el.dataset.i, m = K.m[i];
      if (C.pegos.includes(i)) return;
      if (m.v() >= m.meta) { C.pegos.push(i); daPremio(premioMis(C.i)); salvaJ(); pinta(); necessidades(); }
      else { ov.remove(); m.ir(); } });
    ov.querySelector('.cp-fim .btn').onclick = () => { if (!tudo) return; K.m.forEach((m, i) => { if (!C.pegos.includes(i)) { C.pegos.push(i); daPremio(premioMis(C.i)); } }); ov.remove(); celebraCapitulo(K.tit, K.r, () => { daPremio(K.r); C.i++; C.pegos = []; salvaJ(); ov.remove(); necessidades(); somConquista(true); if (C.i === 2) setTimeout(chegadaIara, 4000);
      dialogo('cmd', K.fim + (CAPS[C.i] ? ` Próximo capítulo: ${CAPS[C.i].tit}.` : ' A campanha terminou: agora são as missões diárias, os eventos e a aliança.'), () => barraMissao(), 'orgulhosa'); }); };
  };
  pinta();
}

// ---------- Caixa de Sugestões: satisfação e confiança dos moradores (abre no capítulo 3) ----------
const cxLib = () => J.fase === 'fim1' && ((J.cap && J.cap.i >= 1) || (J.nivel || 1) >= 3);
function satisfacao() {
  const n = J.nec || {}, A = agroEst(), m = J.mods || [];
  let s = 45 * ((n.o2 || 0) + (n.comida || 0) + (n.saude || 0)) / 300;
  s += capAloj() >= (J.sobreviventes || 12) ? 10 : -12;
  s += Math.min(10, descanso() / 2);
  if (m.includes('refeitorio')) s += 6 + (mobRefPronta() ? 4 : 0);
  if (m.includes('escuta')) s += 6;
  s += 1.5 * ['A', 'B', 'C', 'D'].reduce((a, k) => a + (A[k] || 0), 0);
  s += J.opi || 0;
  return Math.max(0, Math.min(100, Math.round(s)));
}
const fraseSat = v => v < 25 ? 'Seus moradores estão pensando em pedir transferência…' : v < 45 ? 'Seus moradores acham que a liderança precisa melhorar.' : v < 65 ? 'Seus moradores veem você como uma liderança aceitável.' : v < 85 ? 'Seus moradores confiam em você!' : 'Seus moradores admiram a sua liderança! 🌟';
function cartas() {
  const n = J.nec || {}, A = agroEst(), m = J.mods || [], L = [];
  const add = (bom, quem, txt) => L.push({ bom, quem, txt });
  if ((n.comida || 0) < 50) add(false, 'Rosa', 'A comida anda pouca. As crianças perguntam quando tem mais.'); else add(true, 'Rosa', 'Barriga cheia, coração tranquilo. Obrigada!');
  if ((n.o2 || 0) < 50) add(false, 'Tião', 'O ar está pesado… cansa só de subir a escada.'); else add(true, 'Tião', 'Esse ar fresquinho da estufa é outra coisa!');
  if ((n.saude || 0) < 50) add(false, 'Dra. Bia', 'Muita gente gripada. A enfermaria precisa de reforço.');
  if (capAloj() < (J.sobreviventes || 12)) add(false, 'Juca', 'Estamos dormindo apertados, liderança.'); else if (descanso() >= 10) add(true, 'Juca', 'Minha cama nova é a melhor coisa desde a Terra.');
  if (m.includes('refeitorio')) add(true, 'Dona Neide', 'Comer todo mundo junto no refeitório faz a gente se sentir em família.'); else add(false, 'Dona Neide', 'Sinto falta de um lugar para comer junto com todo mundo.');
  if ((A.B || 0) + (A.C || 0) > 0) add(true, 'Kauê', 'Plantei minha primeira muda no viveiro hoje!'); else add(false, 'Kauê', 'Aquela terra seca lá fora me deixa triste.');
  if (J.resg && J.resg.desv > 0) add(false, 'Lena', 'Ouvi dizer que uma nave foi para outro distrito… e se fosse a minha família?');
  if (J.resg && J.resg.salvos > 0) add(true, 'Lena', 'Chegou gente nova e eles já estão ajudando. Que bom!');
  return L.slice(0, 7);
}
const SOS_TIPOS = [
  { k: 'comida', t: 'Comida curta! Leve a comida a 70% ou mais.', ok: () => (J.nec.comida || 0) >= 70, ir: () => painelPredio('estufa', null) },
  { k: 'o2', t: 'O ar está pesado. Leve o oxigênio a 75% ou mais.', ok: () => (J.nec.o2 || 0) >= 75, ir: () => painelPredio('estufa', null) },
  { k: 'obra', t: 'Querem ver o distrito crescer: conclua 1 melhoria de prédio.', base: 'melhorias', ok: S => ((J.stats || {}).melhorias || 0) > S.b, ir: () => painelPredio('reator', null) },
  { k: 'planta', t: 'Plantem mais! Avance 1 estágio da agrofloresta.', base: 'plantios', ok: S => ((J.stats || {}).plantios || 0) > S.b, ir: () => painelAgro('agro-B') },
  { k: 'turno', t: 'A equipe quer trabalhar: faça 2 turnos.', base: 'turnos', ok: S => ((J.stats || {}).turnos || 0) >= S.b + 2, ir: () => IR.turnos() }
];
function sos() {
  const S = J.sos;
  if (S && !S.pego && Date.now() > S.prazo) { S.pego = true; J.opi = Math.max(-20, (J.opi || 0) - 3); correio('relatorios', 'Pedido dos moradores não atendido', 'O prazo do pedido passou. A opinião pública caiu 3%.'); }
  if (!J.sos || (J.sos.pego && Date.now() > (J.sos.prox || 0))) {
    const tp = SOS_TIPOS[Math.floor(Math.random() * SOS_TIPOS.length)];
    J.sos = { k: tp.k, t0: Date.now(), prazo: Date.now() + 12 * 3600e3, b: tp.base ? ((J.stats || {})[tp.base] || 0) : 0, pego: false };
    salvaJ();
  }
  return J.sos;
}
function painelCaixa(aba = 'prosp') {
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev cx';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const v = satisfacao(), S = sos(), tp = SOS_TIPOS.find(x => x.k === S.k), pronto = !S.pego && tp.ok(S);
    ov.innerHTML = `<div class="ph-tit">${aba === 'prosp' ? '🌿 Prosperidade do Distrito' : '💬 Caixa de Sugestões'}</div>
      ${aba === 'prosp' ? '' : `<div class="cx-sat"><span>😟</span><div class="cx-b"><i style="left:${v}%"></i><b>${v}%</b></div><span>😊</span></div>
      <p class="cx-fr">${fraseSat(v)}</p>`}
      <div class="ev-abas cor-abas"><button data-a="prosp" class="${aba === 'prosp' ? 'on' : ''}">Prosperidade</button><button data-a="cartas" class="${aba === 'cartas' ? 'on' : ''}">Cartas</button><button data-a="sos" class="${aba === 'sos' ? 'on' : ''}${pronto ? ' dot' : ''}">SOS</button></div>
      ${aba === 'prosp' ? abaProsp() : aba === 'cartas' ? `<div class="cx-l">${cartas().map(c => `<div class="cx-c"><div><b>${c.quem}</b><span>${c.txt}</span></div><i>${c.bom ? '👍' : '👎'}</i></div>`).join('')}</div>
        <p class="cx-dica">Cada 👎 mostra o que melhorar. Satisfação acima de 75% dá +10% de produção; abaixo de 25%, moradores pedem transferência.</p>`
      : `<div class="cx-l">${S.pego ? `<p class="ph-txt">Nenhum pedido agora. O próximo chega em ${fmtResta((S.prox || Date.now()) - Date.now())}.</p>` : `<div class="cx-c sos"><div><b>🆘 Pedido dos moradores</b><span>${tp.t}</span><small>Prazo: ${fmtResta(S.prazo - Date.now())} · Prêmio: ✦ 15, 30 créditos e opinião +3%</small></div><button class="btn ${pronto ? '' : 'claro'}">${pronto ? 'Resolver' : 'Ir'}</button></div>`}</div>`}
      <button class="btn claro cx-x">Fechar</button>`;
    ov.querySelector('.cx-x').onclick = () => { ov.remove(); pontoCaixa(); };
    ov.querySelectorAll('.ev-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    const bs = ov.querySelector('.cx-c.sos .btn');
    if (bs) bs.onclick = () => { if (tp.ok(S)) { S.pego = true; S.prox = Date.now() + 8 * 3600e3; J.stats = J.stats || {}; J.stats.sos = (J.stats.sos || 0) + 1; J.opi = Math.min(20, (J.opi || 0) + 3); daPremio({ polen: 15, cred: 30 }); salvaJ(); somConquista(); faixa('🆘 Pedido atendido! Opinião pública +3%', 0); pinta(); necessidades(); } else { ov.remove(); tp.ir(); } };
  };
  pinta();
}
let pontoCaixa = function () { const b = document.querySelector('#setor .s-cx'); if (!b) return; const v = satisfacao(), S = J.sos, tp = S && SOS_TIPOS.find(x => x.k === S.k);
  b.querySelector('span').textContent = v + '%'; const ic = b.querySelector('.cx-ic'); if (ic) ic.textContent = v < 25 ? '😟' : v < 45 ? '😐' : v < 75 ? '🙂' : '😄'; b.classList.toggle('tem', !!(S && !S.pego && tp && tp.ok(S))); b.classList.toggle('mal', v < 30); };
function liberaCaixa() {
  const st = document.getElementById('setor'); if (!st || !cxLib()) return;
  if (!st.querySelector('.s-cx')) { const b = document.createElement('button'); b.className = 's-ev s-cx'; b.innerHTML = '<em class="cx-ic">😊</em><span>--</span>'; b.onclick = () => { b.classList.remove('nova'); painelCaixa(); }; st.appendChild(b);
    if (!J.cxVisto) { J.cxVisto = true; salvaJ(); b.classList.add('nova'); faixa('💬 Novo: Caixa de Sugestões!', 0); } }
  sos(); pontoCaixa();
}
// moradores muito insatisfeitos pedem transferência (devagar: em média 1 a cada ~6 h abaixo de 25%)
setInterval(() => {
  if (!cxLib() || (J.sobreviventes || 12) <= 6) return;
  if (satisfacao() < 25 && Math.random() < 30 / 21600) { J.sobreviventes -= 1; J.stats = J.stats || {}; J.stats.transf = (J.stats.transf || 0) + 1; salvaJ(); correio('relatorios', 'Um morador pediu transferência', 'Insatisfeito com as condições do distrito, um morador se mudou para outro distrito. Veja a Caixa de Sugestões para saber o que melhorar.'); aviso('😟 Um morador pediu transferência. Veja a Caixa de Sugestões.'); if (document.getElementById('setor')) necessidades(); }
}, 30000);
// ---------- Prosperidade: segurança e bem-estar da cidade; libera a natureza aos poucos ----------
// média ponderada, mas travada pelo pior item (uma falta grave não se esconde atrás de uma média alta)
const FASES_P = [[0, 'Sobrevivência', '🥀', 'Nenhum bicho se arrisca por aqui. As plantas sofrem.'], [40, 'Estável', '🌱', 'Borboletas visitam as flores.'], [60, 'Crescendo', '🌿', 'Aves nos jardins, piabas na lagoa e capivaras.'], [75, 'Florescendo', '🌸', 'Garça, libélulas, perereca e cágado.'], [90, 'Próspero', '🌳', 'Toda a fauna e a flora, festa na praça. A cidade é um santuário.']];
function prospItens() {
  const n = J.nec || {}, A = agroEst(), pop = Math.max(1, J.sobreviventes || 12);
  return [['o2', '💨 Oxigênio', Math.round(n.o2 || 0), .2], ['comida', '🍲 Comida', Math.round(n.comida || 0), .2], ['saude', '❤️ Saúde', Math.round(n.saude || 0), .15],
    ['sat', '🙂 Satisfação', satisfacao(), .2], ['camas', '🛏️ Camas', Math.min(100, Math.round(100 * capAloj() / pop)), .1], ['agro', '🌳 Agrofloresta', Math.round(100 * ['A', 'B', 'C', 'D'].reduce((a, k) => a + (A[k] || 0), 0) / 12), .15]];
}
function prospAlvo() { const it = prospItens(), med = it.reduce((a, x) => a + x[2] * x[3], 0), pior = Math.min(...it.filter(x => x[0] !== 'agro').map(x => x[2])); const eco = ['habitat-fauna', 'corredor-ecologico', 'regeneracao-solo', 'filtracao-agua'].filter(pq).length * 2; return Math.max(0, Math.min(100, Math.round(Math.min(med, pior + 25)) + eco)); }
function prosp() { if (J.prospV === undefined) J.prospV = prospAlvo(); return Math.round(J.prospV); }
const faseP = v => FASES_P.filter(f => v >= f[0]).pop();
function passoProsp() {   // anda devagar até o alvo: a natureza reage com o tempo, não na hora
  const alvo = prospAlvo(); if (J.prospV === undefined) J.prospV = alvo; const ant = faseP(Math.round(J.prospV));
  J.prospV += Math.sign(alvo - J.prospV) * Math.min(Math.abs(alvo - J.prospV), 2);
  const nova = faseP(Math.round(J.prospV)); if (nova !== ant && J.fase === 'fim1') faixa(`${nova[2]} Prosperidade: ${nova[1]}`, 0);
  if (setorCtl && setorCtl.prosp) setorCtl.prosp(J.prospV);
}
setInterval(() => { try { if (J.fase === 'fim1') { passoProsp(); pontoCaixa(); } } catch (e) { } }, 20e3);
// botão da lateral passa a mostrar a prosperidade
pontoCaixa = function () { const b = document.querySelector('#setor .s-cx'); if (!b) return; const v = prosp(), F = faseP(v), S = J.sos, tp = S && SOS_TIPOS.find(x => x.k === S.k);
  b.querySelector('span').textContent = v + '%'; const ic = b.querySelector('.cx-ic'); if (ic) ic.textContent = F[2]; b.title = F[1]; b.classList.toggle('tem', !!(S && !S.pego && tp && tp.ok(S))); b.classList.toggle('mal', v < 30); };
function abaProsp() {
  const v = prosp(), F = faseP(v), it = prospItens(), alvo = prospAlvo(), pior = it.filter(x => x[0] !== 'agro').sort((a, b) => a[2] - b[2])[0];
  return `<div class="pp-top"><i>${F[2]}</i><div><b>${F[1]} · ${v}%</b><span>${F[3]}</span></div></div>
    ${alvo !== v ? `<p class="cx-dica">${alvo > v ? '⬆️ Subindo' : '⬇️ Caindo'} aos poucos até ${alvo}%. A natureza leva um tempo para reagir.</p>` : ''}
    <div class="pp-l">${it.map(x => `<div class="pp-i ${x === pior && x[2] < 60 ? 'pior' : ''}"><span>${x[1]}</span><div class="xp-b"><em class="${x[2] >= 60 ? 'ok' : ''}" style="width:${x[2]}%;transition:none"></em></div><small>${x[2]}%</small></div>`).join('')}</div>
    ${pior && pior[2] < 60 ? `<p class="cx-dica">⚠️ O que mais puxa para baixo agora: <b>${pior[1]}</b>. A prosperidade nunca passa muito do pior item.</p>` : ''}
    <div class="pp-f">${FASES_P.map(f => `<div class="${f === F ? 'on' : v >= f[0] ? 'ja' : ''}"><i>${f[2]}</i><b>${f[0]}%+ ${f[1]}</b><span>${f[3]}</span></div>`).join('')}</div>
    <p class="cx-dica">Com 97% a 100% por um bom tempo, as famílias podem crescer.</p>`;
}
// ---------- Sons: música e efeitos separados nas configurações ----------
// M().mudo = música (e narração). Efeitos sonoros (cliques, recompensas, vozinhas, sirene) têm chave própria.
function sfxLigado() { try { return localStorage.getItem('pv-sfx') !== '0'; } catch (e) { return true; } }
function alternaSfx() { const on = !sfxLigado(); try { localStorage.setItem('pv-sfx', on ? '1' : '0'); } catch (e) { } if (on) somClique(); return on; }
function sfxCtx() { blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)(); if (blipCtx.state === 'suspended') blipCtx.resume(); return blipCtx; }
function tom(c, t, f, dur, vol, tipo = 'triangle', f2) { return tom_(c, t, f, dur, vol, tipo, f2); }
const tom_ = (c, t, f, dur, vol, tipo = 'triangle', f2) => { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02); };
let cliqueUlt = 0;
function somClique(tipo) {   // toque curto e macio, tipo bolha de madeira
  if (!sfxLigado()) return; const ag = performance.now(); if (ag - cliqueUlt < 60) return; cliqueUlt = ag;
  try { const c = sfxCtx(), t = c.currentTime + .005;
    if (tipo === 'fecha') { tom(c, t, 620, .07, .07, 'sine', 380); return; }
    tom(c, t, 880, .06, .08, 'sine', 560); tom(c, t, 1760, .03, .025, 'triangle'); } catch (e) { }
}
function somMoedas(n = 4) {   // recompensa: moedinhas tilintando
  if (!sfxLigado()) return;
  try { const c = sfxCtx(), t0 = c.currentTime + .02; for (let i = 0; i < n; i++) { const t = t0 + i * .065 + Math.random() * .02, f = 1900 + Math.random() * 900; tom(c, t, f, .18, .06, 'sine'); tom(c, t, f * 1.5, .1, .025, 'triangle'); } } catch (e) { }
}
// somConquista ganha moedinhas junto
{ const sc = somConquista; somConquista = function (forte) { sc(forte); somMoedas(3); }; }
// todo toque em botão faz um clique (os de fechar fazem um som mais grave)
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button, .btn, [role="button"], .s-bt, .ab, a'); if (!b || b.disabled) return;
  somClique(/(^|\s)(cfg-x|po-volta|fecha|x)(\s|$)|✕|×|Fechar|Voltar/.test(b.className + ' ' + (b.textContent || '').slice(0, 12)) ? 'fecha' : ''); }, { capture: true, passive: true });
// música calma no distrito: começa no primeiro toque (o iPhone só libera áudio depois de um toque)
document.addEventListener('pointerdown', () => { try { if (J.fase === 'fim1' && document.getElementById('setor') && !M().mudo) { M().inicia(); M().cena('calmo'); } } catch (e) { } }, { passive: true });
// ---------- Painel de prédio no estilo WOS (modelo: Alojamento) ----------
// Pouco texto e muito visual: arte grande do prédio, "agora → próximo nível", requisitos com ✓/✗ e um botão só.
const PW_ON = { has: () => true };
// mobília por prédio: lista, estado, pronta?, frases de melhoria, aviso ao mapa, ícone da aba
function pwMob(id) {
  if (id === 'alojamento') return { L: MOBILIA, m: mob, ok: mobPronta, up: MOB_UP, mapa: () => setorCtl && setorCtl.aloj && setorCtl.aloj(mob()), ic: '🛏️', bonus: ['😴 Descanso nos turnos', `+${descanso()}%`], fim: ['robo', 'O alojamento ficou aconchegante! Já dá para subir para o nível 3.'] };
  if (id === 'refeitorio') return { L: MOB_REF, m: mobRef, ok: mobRefPronta, up: MOB_UP_REF, mapa: () => setorCtl && setorCtl.mob && setorCtl.mob('refeitorio', mobRef()), ic: '🍽️', bonus: ['🍽️ Mobília montada', `${MOB_REF.filter(([k]) => (mobRef()[k] || 0) > 0).length}/${MOB_REF.length}`], fim: ['bento', 'Agora sim, isso é um refeitório de verdade! Dá pra crescer e servir mais gente.'] };
  return null;
}
const PW_ARTE_E = { alojamento: 'alojamento', estufa: 'estufa', oficina: 'oficina', enfermaria: 'enfermaria', laboratorio: 'laboratorio', refeitorio: 'refeitorio', comunicacao: 'central-comunicacao', escuta: 'sala-escuta', hangar: 'hangar', reator: 'reator' };
const PW_ART = (id, n) => { if (PW_ARTE_E[id]) return `planta/v31/e/hd/${PW_ARTE_E[id]}-e${n >= 10 ? 4 : n >= 7 ? 3 : n >= 4 ? 2 : 1}.webp`;   // artes E1–E4 do GPT, recortadas no prédio
  const k = n >= 5 ? 3 : n >= 3 ? 2 : 1, B = 'planta/v3/px/b/';
  if (id === 'alojamento' || id === 'refeitorio') return B + (k > 1 ? `${id}-n${k}pint` : `${id}-v27${prospAtual() >= 60 ? '' : 'i'}`) + '.webp';
  if (id === 'reator') return B + `reator/n${k}.webp`; if (id === 'hangar') return B + 'hangar-pint.webp'; if (id === 'escola') return B + 'escola-v31.webp';
  return B + `${id}-n${k}pint.webp`; };
function prospAtual() { try { return prosp(); } catch (e) { return 0; } }
function pwStats(id, n) {   // [ícone, rótulo, valor] por nível
  if (id === 'alojamento') return [['🛏️', 'Beliches', nBeliches(n)], ['👥', 'Vagas', 2 * nBeliches(n)]];
  const tu = ['📋', 'Turno', '+' + (15 + 5 * n)];
  const T = { reator: [['🫁', 'Oxigênio/h', '+' + (2 + n)], ['🏗️', 'Prédios até', 'Nv. ' + n], ['👷', 'Obras juntas', n >= 3 ? 2 : 1]],
    estufa: [['🌱', 'Comida/h', '+' + (2 + n)], tu], enfermaria: [['❤️', 'Saúde/h', '+' + String(1 + .5 * n).replace('.', ',')], tu], laboratorio: [tu],
    oficina: [['⚙️', 'Obras mais rápidas', 10 * (n - 1) + '%'], tu], comunicacao: [['📡', 'Sinais extras/dia', '+' + Math.min(5, n - 1)]],
    refeitorio: [['🍲', 'Economia de comida', 10 + 5 * (n - 1) + '%']], escuta: [['💬', 'Acolhimento', n >= 3 ? 'Café' : 'Individual']],
    hangar: [['🛸', 'Drones', 2 + Math.floor((n - 1) / 2)], ['⛽', 'Tanque', 6 + n - 1]] };
  return T[id] || efeito(id, n).split(' · ').map(t => ['✨', '', t]);
}
function painelW(id, entrar, aba) {
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio'; ov.className = 'pw';
  const n = nv(id), prox = n + 1, c = prox <= NV_MAX ? custoObra(prox) : null, M = J.mochila || {};
  const chefe = Object.keys(HEROIS).find(k => HEROIS[k].mod === id && (J.herois || []).includes(k));
  const obra = (J.obras || []).find(o => o.id === id), MB = pwMob(id), temMob = !!MB && (J.mods || []).includes(id) && n <= 2;
  aba = aba || 'sobe';
  // requisitos: [ícone html, rótulo, tem, precisa, ok, ação]
  const req = [];
  if (c) {
    if (id !== 'reator') req.push(['<img src="img/ic/reator.webp" alt="">', `Reator Nv. ${prox}`, '', '', nv('reator') >= prox, 'reator']);
    else req.push(['<img src="img/ic/xp.webp" alt="">', `Comandante Nv. ${prox}`, '', '', nivelJog() >= prox, '']);
    if (MB && prox === 3) req.push([MB.ic, 'Mobília completa', '', '', MB.ok(), 'mob']);
    if (!obra && obrasPred().length >= obrasMax()) req.push(['👷', 'Equipe de obra livre', '', '', false, '']);
    if (c.kit) req.push(['<img src="img/ic/caixaferr.webp" alt="">', 'Kits de obra', kits(), c.kit, kits() >= c.kit, 'obter:kit']);
    req.push(['<img src="img/ic/metal.webp" alt="">', 'Metal', M.metal || 0, c.metal, (M.metal || 0) >= c.metal, 'obter:metal']);
    req.push(['<img src="img/ic/madeira.webp" alt="">', 'Madeira', M.madeira || 0, c.madeira, (M.madeira || 0) >= c.madeira, 'obter:madeira']);
    req.push(['<img src="img/ic/moeda.webp" alt="">', 'Créditos', J.cred || 0, c.cred, (J.cred || 0) >= c.cred, 'obter:cred']);
  }
  const pode = c && req.every(r => r[4]), k2 = (v) => Number(v).toLocaleString('pt-BR');
  const tempo = c ? (c.min < 1 ? Math.round(c.min * 60) + 's' : c.min < 60 ? Math.round(c.min) + ' min' : (c.min / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h') : '';
  const stA = pwStats(id, n), stB = c ? pwStats(id, prox) : null;
  const acoes = [
    MB && (J.mods || []).includes(id) ? ['dentro', '👀', 'Interior'] : null,
    entrar ? ['ent', id === 'hangar' ? '🛩️' : MOD2K[id] ? ((J.turnoAt || {})[MOD2K[id]] ? '👷' : descansaAte(MOD2K[id]) > Date.now() ? '😴' : '🛠️') : '🚪', MOD2K[id] ? 'Turno' : 'Entrar'] : null,
    id === 'oficina' && (J.mods || []).includes(id) ? ['kits', '<img src="img/ic/caixaferr.webp" alt="">', 'Kits'] : null,
    id === 'laboratorio' && (J.mods || []).includes(id) ? ['pesq', '<img src="img/pq/ic/ecologia-mudas-fortes.webp" alt="">', 'Pesquisa'] : null,
    chefe ? ['fala', `<img src="img/heroi-${chefe}.webp?v=2" alt="">`, HEROIS[chefe].nome.replace(/^(Seu|Dona|Dra?\.?) /, '').split(' ')[0]] : null].filter(Boolean);
  const m = temMob ? MB.m() : null;
  ov.innerHTML = `<div class="pw-cx">
    <div class="pw-top"><b>${NOMEP[id]}</b><button class="pr-x pw-x" aria-label="Fechar">✕</button></div>
    <div class="pw-palco"><div class="pw-luz"></div><img class="pw-art" src="${PW_ART(id, n)}" alt="" onerror="this.style.visibility='hidden'">
      <div class="pw-nv"><small>Nv.</small>${n}</div>
      <div class="pw-acoes">${acoes.map(([k, ic, t]) => `<button class="pw-ac pw-${k}"><i>${ic}</i><span>${t}</span></button>`).join('')}</div></div>
    ${temMob ? `<div class="pw-abas"><button data-a="sobe" class="${aba === 'sobe' ? 'on' : ''}">⬆️ Melhorar</button><button data-a="mob" class="${aba === 'mob' ? 'on' : ''}">${MB.ic} Mobília${MB.ok() ? '' : ' <em></em>'}</button></div>` : ''}
    <div class="pw-corpo">${aba === 'mob' && temMob ? `
      <div class="pw-bonus"><span>${MB.bonus[0]}</span><b>${MB.bonus[1]}</b></div>
      <div class="pw-grade">${MB.L.map(([k, nome, ic, rq], i) => { const e = m[k] || 0, max = rq ? 2 : 1, cm = e < max ? custoMob(k, e + 1) : null, tem = cm && (M.madeira || 0) >= cm.madeira && (M.metal || 0) >= cm.metal && J.cred >= cm.cred, bel = k.startsWith('beliche');
        return `<div class="pw-it ${e >= max ? 'ok' : ''}"><div class="pw-itf">${bel ? `<img src="img/beliche/b${Math.min(5, (beliches()[i] || 1))}.webp?v=2" alt="">` : `<i>${ic}</i>`}${e >= max ? '<img class="pw-selo2" src="img/mg/selo-ok.webp" alt="">' : ''}</div>
          <span>${bel ? 'Beliche ' + k.slice(-1) : k.startsWith('mesa') ? 'Mesa ' + k.slice(-1) : nome.split(' ')[0]}</span><u>${'<img src="img/mg/estrela-melhoria-cheia.webp" alt="★">'.repeat(e)}${'<img src="img/mg/estrela-melhoria-vazia.webp" alt="☆">'.repeat(max - e)}</u>
          ${cm ? `<button class="pr-mb ${tem ? '' : 'sem'}" data-k="${k}" ${tem ? '' : 'disabled'}><img src="img/ic/madeira.webp" alt="">${cm.madeira}${cm.metal ? ` <img src="img/ic/metal.webp" alt="">${cm.metal}` : ''}</button>` : ''}</div>`; }).join('')}</div>` : `
      ${c ? `<div class="pw-stats">${stA.map((s, i) => `<div class="pw-st"><span>${s[0]} ${s[1]}</span><b>${s[2]}</b>${stB ? `<i>➜</i><b class="nx">${stB[i][2]}</b>` : ''}</div>`).join('')}</div>
      ${obra ? '' : `<div class="pw-req">${req.map(r => `<div class="pw-r ${r[4] ? 'ok' : 'no'}"><span class="pw-ri">${r[0]}</span><span class="pw-rt">${r[1]}</span>${r[3] !== '' ? `<span class="pw-rv"><b>${k2(r[2])}</b>/${k2(r[3])}</span>` : '<span class="pw-rv"></span>'}${r[4] ? '<img class="pw-selo" src="img/mg/selo-ok.webp" alt="ok">' : r[5] ? `<button class="pw-ir" data-ir="${r[5]}">Ir</button>` : '<img class="pw-selo" src="img/mg/selo-falta.webp" alt="falta">'}</div>`).join('')}</div>`}`
        : `<div class="pw-max">🏆 Nível máximo</div><div class="pw-stats">${stA.map(s => `<div class="pw-st"><span>${s[0]} ${s[1]}</span><b>${s[2]}</b></div>`).join('')}</div>`}`}
    </div>
    ${aba === 'mob' && temMob ? '' : obra ? `<div class="pw-pe"><div class="pw-bar">${(() => { const pc = Math.max(3, Math.min(100, 100 - (obra.fim - Date.now()) / ((custoObra(obra.para).min || 1) * 600))); return `<i style="width:${pc}%;background-size:${10000 / pc}% 100%"></i>`; })()}<span>🔨 <b class="pr-t">${fmt(obra.fim - Date.now())}</b></span></div><button class="pw-bt ouro pr-acel">⏩ Acelerar</button></div>`
      : c ? `<div class="pw-pe"><button class="pw-bt verde pr-sobe" ${pode ? '' : 'disabled'}>Melhorar<small>⏱ ${tempo}</small></button></div>` : ''}
  </div>`;
  if (obra) ov.dataset.obra = obra.fim;
  document.getElementById('setor').appendChild(ov);
  const fecha = () => ov.remove(), q = s => ov.querySelector(s);
  q('.pw-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  ov.querySelectorAll('.pw-abas button').forEach(b => b.onclick = () => painelW(id, entrar, b.dataset.a));
  const sb = q('.pr-sobe'); if (sb && pode) sb.onclick = () => {
    J.mochila.metal -= c.metal; J.mochila.madeira -= c.madeira; J.cred -= c.cred; if (c.kit) gastaKits(c.kit);
    J.obras = J.obras || []; J.obras.push({ id, para: prox, fim: Date.now() + c.min * 60000 }); salvaJ(); hud(); fecha(); verificaObras(); somConquista();
    if ((J.herois || []).includes('jaci')) dialogo('jaci', `Deixa comigo! ${NOMEP[id]} nível ${prox} saindo do forno.`); else aviso(`🔨 ${NOMEP[id]} → nível ${prox}`);
  };
  const ac = q('.pr-acel'); if (ac) ac.onclick = () => { fecha(); acelerar(obra, `${NOMEP[id]} nível ${obra.para}`); };
  ov.querySelectorAll('.pw-ir').forEach(b => b.onclick = () => { const a = b.dataset.ir;
    if (a === 'mob') painelW(id, entrar, 'mob'); else if (a === 'reator') { fecha(); painelPredio('reator'); } else { fecha(); const rr = a.split(':')[1] || 'metal'; if (rr === 'kit') faltaKits(c.kit); else painelObter(rr); } });
  const dn = q('.pw-dentro'); if (dn) dn.onclick = () => { fecha(); if (setorCtl && setorCtl.zoomEm) setorCtl.zoomEm(id, 1.7); else if (id === 'alojamento') alojamentoDentro(); };
  const en = q('.pw-ent'); if (en) en.onclick = () => { fecha(); entrar(); };
  const pqb = q('.pw-pesq'); if (pqb) pqb.onclick = () => { fecha(); painelPesquisa(); };
  const kfb = q('.pw-kits'); if (kfb) kfb.onclick = () => { fecha(); painelKits(); };
  const fl = q('.pw-fala'); if (fl) fl.onclick = () => { fecha(); dialogo(chefe, HEROIS[chefe].fala); };
  ov.querySelectorAll('.pr-mb').forEach(b => { if (!b.disabled) b.onclick = () => { const k = b.dataset.k, mm = MB.m(), e = (mm[k] || 0) + 1, cm = custoMob(k, e);
    J.mochila.madeira = (J.mochila.madeira || 0) - cm.madeira; J.mochila.metal = (J.mochila.metal || 0) - cm.metal; J.cred -= cm.cred; mm[k] = e; salvaJ(); hud(); somConquista();
    MB.mapa(); const nome = MB.L.find(x => x[0] === k)[1];
    aviso(e === 1 ? `🛠️ ${nome}` : `✨ ${nome}: ${MB.up[k.startsWith('beliche') ? 'beliche' : k.startsWith('mesa') ? 'mesa' : k] || 'melhorado'}`);
    if (MB.ok() && e === 2 && (MB.fim[0] === 'robo' || (J.herois || []).includes(MB.fim[0]))) dialogo(MB.fim[0], MB.fim[1]); painelW(id, entrar, 'mob'); }; });
}
{ const velho = painelPredio; painelPredio = function (id, entrar) { return PW_ON.has(id) ? painelW(id, entrar) : velho(id, entrar); }; }
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.painel = (id, a) => painelW(id, null, a); }, 0);

// ---- "Ir" de um recurso que falta: mostra onde conseguir jogando (a loja só aparece quando já estiver liberada)
function painelObter(rec) {
  const NOME = { metal: 'metal', madeira: 'madeira', cred: 'créditos' }[rec], IC = { metal: 'metal', madeira: 'madeira', cred: 'moeda' }[rec], tem = id => (J.mods || []).includes(id);
  const P = { metal: ['oficina', 'reator'], madeira: ['estufa'], cred: ['laboratorio'] }[rec].filter(tem);
  const ops = [];
  P.forEach(id => ops.push([`Recolher a produção: ${NOMEP[id]}`, prodTem(id) ? `${prodTem(id)} prontos para recolher` : 'Produz sozinho; volte daqui a pouco', () => { if (prodTem(id)) coletaProd(id); else setorCtl && setorCtl.focar && setorCtl.focar(id); }]));
  ops.push(['Fazer um turno de trabalho', `A equipe traz ${rec === 'cred' ? MOEDA + ' 15' : '+3 ' + NOME}`, () => IR.turnos()]);
  if (rec !== 'cred' && (J.correio || []).some(m => m.premio && !m.lido)) ops.unshift(['Abrir o correio', 'Tem presente esperando por você', () => abreCorreio && abreCorreio()]);
  ops.push(['Cumprir missões', 'Capítulo e eventos dão recursos', () => painelEventos()]);
  if (MENU_LIB.loja[0]()) ops.push(['Loja', 'Trocar por cristais', () => lojaCristais()]);
  document.querySelectorAll('.ob-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh ob-ov';
  ov.innerHTML = `<div class="ob-cx"><div class="ob-top"><img src="img/ic/${IC}.webp" alt=""><b>Como conseguir ${NOME}</b><button class="pr-x ob-x">✕</button></div>${ops.map((o, i) => `<button class="ob-op" data-i="${i}"><span><b>${o[0]}</b><small>${o[1]}</small></span><i>Ir</i></button>`).join('')}</div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  const fecha = () => ov.remove(); ov.querySelector('.ob-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  ov.querySelectorAll('.ob-op').forEach(b => b.onclick = () => { fecha(); ops[+b.dataset.i][2](); });
}
// ---------- Aliança (Reator 7): entrar numa existente ou criar uma nova, como no WOS ----------
// Ainda não há servidor: "entrar" mostra que não há alianças abertas; "criar" funciona em modo de teste, só no aparelho.
const ALI_REATOR = 7;
const aliLiberada = () => nv('reator') >= ALI_REATOR || !!J.alianca;
MENU_LIB.alianca = [aliLiberada, `Abre com o Reator no nível ${ALI_REATOR}.`];
const ALI_EMB = ['🌱', '🦋', '🐸', '🌳', '🔬', '💧', '🐝', '🌸'];
const ALI_COR = ['#3f9a55', '#2f7fa8', '#d9a441', '#b5527a', '#7a5fc0', '#c8683a'];
const aliEsc = s => String(s || '').replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[c]);
function painelAlianca() {
  document.getElementById('painel-herois')?.remove();
  const A = J.alianca;
  if (!A) {
    const ov = painel('Aliança', `<div class="ali-cx">
      <p class="ph-txt">🤝 <b>Ninguém faz ciência sozinho!</b> Numa aliança, os distritos se ajudam nas obras, dividem território e enfrentam juntos as quimeras.</p>
      <button class="btn ali-ent">🔎 Entrar numa aliança</button>
      <button class="btn ali-cri">🏳️ Criar uma aliança</button>
      <p class="ali-dica">Prêmio da primeira aliança: 💎 50</p></div>`);
    ov.querySelector('.ali-ent').onclick = aliEntrar;
    ov.querySelector('.ali-cri').onclick = aliCriar;
    return ov;
  }
  const ov = painel('Aliança', `<div class="ali-cx">
    <div class="ali-topo"><i style="background:${A.cor}">${A.emb}</i><div><b>[${aliEsc(A.tag)}] ${aliEsc(A.nome)}</b><small>Líder: ${aliEsc(J.nome || 'você')} · Membros 1/100${A.teste ? ' · modo de teste' : ''}</small></div></div>
    ${[['🔨', 'Ajuda nas obras', 'Aliados tiram um pouco do tempo das suas obras.'], ['🗺️', 'Território', 'Área da aliança no mapa da estação.'], ['🔬', 'Tecnologia da aliança', 'Pesquisas que valem para todos.'], ['💬', 'Conversa', 'Chat com os membros.']].map(([ic, t, d]) => `<div class="ali-l"><i>${ic}</i><span><b>${t}</b><small>${d}</small></span><em>em breve</em></div>`).join('')}
    <p class="ali-dica">O canal entre os distritos (multiplayer) está sendo construído. Quando abrir, outros jogadores poderão entrar na sua aliança.</p>
    <button class="btn claro ali-sai">Sair da aliança</button></div>`);
  ov.querySelector('.ali-sai').onclick = () => { if (!confirm('Sair da aliança? Ela será desfeita, porque você é o único membro.')) return; delete J.alianca; salvaJ(); painelAlianca(); };
  return ov;
}
function aliEntrar() {
  document.getElementById('painel-herois')?.remove();
  const ov = painel('Entrar numa aliança', `<div class="ali-cx">
    <input class="ali-bus" placeholder="Buscar pelo nome ou sigla" maxlength="20">
    <div class="ali-vazio">🛰️ Nenhuma aliança aberta no seu estado ainda.<br><small>Os outros distritos ainda não se conectaram. Que tal criar a primeira?</small></div>
    <button class="btn ali-cri">🏳️ Criar uma aliança</button></div>`);
  ov.querySelector('.ali-cri').onclick = aliCriar;
}
function aliCriar() {
  document.getElementById('painel-herois')?.remove();
  let emb = ALI_EMB[0], cor = ALI_COR[0];
  const ov = painel('Criar aliança', `<div class="ali-cx">
    <label class="ali-lb">Nome<input class="ali-nome" maxlength="20" placeholder="Ex.: Guardiões da Samaúma"></label>
    <label class="ali-lb">Sigla (3 letras)<input class="ali-tag" maxlength="3" placeholder="GDS"></label>
    <div class="ali-lb">Emblema<div class="ali-embs">${ALI_EMB.map((e, i) => `<button data-e="${e}" class="${i ? '' : 'on'}">${e}</button>`).join('')}</div></div>
    <div class="ali-lb">Cor<div class="ali-cors">${ALI_COR.map((c, i) => `<button data-c="${c}" style="background:${c}" class="${i ? '' : 'on'}"></button>`).join('')}</div></div>
    <p class="ali-dica">De graça nesta fase de teste.</p>
    <button class="btn ali-ok">Criar</button></div>`);
  ov.querySelectorAll('.ali-embs button').forEach(b => b.onclick = () => { emb = b.dataset.e; ov.querySelectorAll('.ali-embs button').forEach(x => x.classList.toggle('on', x === b)); });
  ov.querySelectorAll('.ali-cors button').forEach(b => b.onclick = () => { cor = b.dataset.c; ov.querySelectorAll('.ali-cors button').forEach(x => x.classList.toggle('on', x === b)); });
  const tg = ov.querySelector('.ali-tag'); tg.oninput = () => { tg.value = tg.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  ov.querySelector('.ali-ok').onclick = () => {
    const nome = ov.querySelector('.ali-nome').value.trim(), tag = tg.value.trim();
    if (nome.length < 3) return aviso('Dê um nome com pelo menos 3 letras.');
    if (tag.length !== 3) return aviso('A sigla precisa ter 3 letras.');
    const primeira = !J.aliPremio;
    J.alianca = { nome, tag, emb, cor, desde: Date.now(), teste: true };
    if (primeira) { J.aliPremio = true; J.cristais = (J.cristais || 0) + 50; }
    salvaJ(); somConquista(true);
    faixa(`🤝 Aliança [${tag}] criada!${primeira ? ' +💎 50' : ''}`, 0);
    painelAlianca();
  };
}
// ---------- Kits de obra e a Oficina como coração das construções (decisões de 01/01/2027) ----------
// Sequência: prólogo → alojamento → estufa → oficina (pedida por um morador; ao concluir, chega a Jaci) → demais módulos.
// Kit de obra = o item "reparo" da mochila (mesmo ícone da caixa de ferramentas).
// - O Comando Central dá o estoque inicial (nas caixas de suprimentos): dá para alojamento + estufa + oficina sem loja.
// - Prédio novo pede kits; melhorias a partir do nível 3 também. A oficina fabrica kits (mais rápido com nível maior).
// - Prédios novos (fora alojamento, estufa e oficina) exigem a oficina pronta e, alguns, a oficina num certo nível.
const kits = () => (J.mochila || {}).reparo || 0;
const KITS_NOVO = { alojamento: 1, estufa: 2, oficina: 3 };
const kitsNovo = id => KITS_NOVO[id] != null ? KITS_NOVO[id] : 2 + Math.min(4, Math.floor((J.mods || []).filter(x => !(x in KITS_NOVO) && x !== 'reator').length / 2));
const kitsNivel = n => Math.max(0, n - 2);   // melhorar para o nível 3 = 1 kit, nível 4 = 2 kits…
const OFICINA_REQ = { enfermaria: 1, laboratorio: 1, refeitorio: 2, hangar: 2, comunicacao: 3, escuta: 3 };
const SEM_OFICINA = ['alojamento', 'estufa', 'oficina', 'reator'];
function travaOficina(id) {   // devolve o motivo do bloqueio (ou '')
  if (SEM_OFICINA.includes(id)) return '';
  if (!(J.mods || []).includes('oficina')) return 'Primeiro a oficina: sem ela não dá para montar os módulos novos.';
  const n = OFICINA_REQ[id] || 1; if (nv('oficina') < n) return `Precisa da oficina nível ${n} para fabricar este módulo.`;
  return '';
}
function gastaKits(n) { J.mochila = J.mochila || {}; if (kits() < n) return false; J.mochila.reparo -= n; salvaJ(); return true; }
// quem já jogava antes dos kits recebe um estoque para não travar
setTimeout(() => { try { if (J.fase === 'fim1' && !J.kitsMig) { J.kitsMig = true; J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 10; salvaJ(); setTimeout(() => correio && correio('presentes', 'Kits de obra do Comando Central', 'Agora os módulos novos e as melhorias usam kits de obra. Aqui vão 10 para começar. A oficina fabrica mais!', null), 4000); } } catch (e) { } }, 3000);

// ---- pedido da oficina: um morador chama a atenção logo depois do primeiro turno
function oficinaPedido() {
  if (J.oficinaPedida || (J.mods || []).includes('oficina') || J.fase !== 'fim1' || !setorCtl) return;
  J.oficinaPedida = true; salvaJ();
  if (setorCtl.balao) setorCtl.balao('Liderança! Sem oficina a gente não conserta nem um parafuso…', 'morador', 4);
  setTimeout(() => dialogo('robo', 'O Joca tem razão: com uma oficina a gente fabrica kits de obra e consegue montar os outros prédios. O Comando deixou kits para ela. Vamos construir?', () => guiaT('Construa a oficina: ela fabrica os kits de obra.', 'Construir a oficina', 'oficina'), 'feliz'), 2500);
}
setInterval(() => { try { if (J.fase === 'fim1' && (J.stats || {}).turnos >= 1 && !J.oficinaPedida && !(J.mods || []).includes('oficina') && document.getElementById('setor') && !document.querySelector('#dlg-wos,#revela,.nm-ov,.hw-sh,#predio')) oficinaPedido(); } catch (e) { } }, 6000);

// ---- fabricar kits na oficina (fila simples: um kit por vez, tempo cai com o nível da oficina)
const KIT_RECEITA = { metal: 6, madeira: 4, cred: 20 };
const kitMin = () => Math.max(.5, 3 - .4 * (nv('oficina') - 1));   // nível 1: 3 min … nível 6: 1 min
const kitFila = () => (J.fab = J.fab || { n: 0, fim: 0 });
function fabTick() {
  const F = kitFila(); if (!F.n || Date.now() < F.fim) return;
  F.n--; J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 1; conta('kitsFab'); F.fim = F.n ? Date.now() + kitMin() * 60e3 : 0; salvaJ(); hud();
  try { somMoedas(); } catch (e) { } faixa('📦 A oficina fabricou 1 kit de obra!', 0); const o = document.querySelector('.kf-ov'); if (o) painelKits();
}
setInterval(() => { try { fabTick(); } catch (e) { } }, 3000);
function painelKits() {
  document.querySelectorAll('.kf-ov').forEach(x => x.remove()); const F = kitFila(), M = J.mochila || {}, max = 1 + nv('oficina');
  const falta = (M.metal || 0) < KIT_RECEITA.metal ? 'metal' : (M.madeira || 0) < KIT_RECEITA.madeira ? 'madeira' : J.cred < KIT_RECEITA.cred ? 'créditos' : '';
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov kf-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/ic/caixaferr.webp" alt=""></span><b>Fabricar kits de obra</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-palco"><div class="mj-spr kf-forja" style="background-image:url(img/mj/material-levanta.webp);width:150px;height:150px"></div></div>
    <p class="nm-fala">Você tem <b>${kits()}</b> kit${kits() === 1 ? '' : 's'}. Prédios novos e melhorias a partir do nível 3 usam kits.</p>
    ${F.n ? `<p class="nm-info">Na bancada: <b>${F.n}</b> kit${F.n > 1 ? 's' : ''} · o próximo fica pronto em <b class="kf-t"></b></p>` : ''}
    <div class="nm-r">Cada kit: <img src="img/ic/metal.webp" alt="">${KIT_RECEITA.metal} <img src="img/ic/madeira.webp" alt="">${KIT_RECEITA.madeira} <img src="img/ic/moeda.webp" alt="">${KIT_RECEITA.cred} · ⏱ ${Math.round(kitMin() * 60)} s</div>
    <button class="nm-bt kf-ok" ${falta || F.n >= max ? 'disabled' : ''}>${F.n >= max ? `Bancada cheia (${max})` : falta ? 'Falta ' + falta : 'Fabricar 1 kit'}</button>
    <p class="nm-info">A bancada aguenta ${max} kits na fila. Melhore a oficina para fabricar mais rápido.</p></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  ov.querySelector('.nm-x').onclick = () => ov.remove(); ov.onclick = e => { if (e.target === ov) ov.remove(); };
  const fg = ov.querySelector('.kf-forja'); mjAnima(fg, 6, 160, true);
  const t = ov.querySelector('.kf-t'); if (t) { const tk = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tk); const s = Math.max(0, Math.ceil((kitFila().fim - Date.now()) / 1000)); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500); }
  const ok = ov.querySelector('.kf-ok'); if (ok) ok.onclick = () => { const F2 = kitFila(); if (F2.n >= max) return; J.mochila.metal -= KIT_RECEITA.metal; J.mochila.madeira -= KIT_RECEITA.madeira; J.cred -= KIT_RECEITA.cred;
    if (!F2.n) F2.fim = Date.now() + kitMin() * 60e3; F2.n++; salvaJ(); hud(); try { somClique(); } catch (e) { } painelKits(); };
}
// "Como conseguir" para kits (usado quando faltam kits numa obra)
function faltaKits(n) {
  const tem = kits(); aviso(`📦 Faltam kits de obra: precisa de ${n}, você tem ${tem}.`);
  if ((J.mods || []).includes('oficina')) setTimeout(painelKits, 400);
  else setTimeout(() => guiaT('Construa a oficina para fabricar kits de obra.', 'Construir a oficina', 'oficina'), 400);
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.kits = () => painelKits(); }, 0);

// ---------- Vídeo de abertura do capítulo 1 (Canva): substitui os slides "travessia" e "descida" ----------
// Legenda e "Pular" ficam por fora do vídeo (pedido da Duda). Se o vídeo falhar, volta para os slides.
function videoAbertura(fim) {
  const ov = document.createElement('div'); ov.id = 'vid-ab';
  ov.innerHTML = `<video src="img/video/cap1-abertura.mp4" poster="img/prologo/prologo-4-travessia.webp" playsinline webkit-playsinline preload="auto"></video><div class="va-leg"></div><button class="va-pula">Pular ⏭</button>`;
  app.appendChild(ov); const v = ov.querySelector('video'), leg = ov.querySelector('.va-leg');
  const L = [[0, 'Com o reator ligado, o hidrogênio alimenta os propulsores. O domo atravessa o oco da estação, onde o mundo curva para cima.'], [6.4, 'Devagar, ele desce por um vale de luz até um terreno degradado. O peso volta aos poucos. Este é o seu distrito.']];
  let feito = false; const acaba = () => { if (feito) return; feito = true; ov.classList.add('sai'); setTimeout(() => { ov.remove(); fim(); }, 600); };
  v.ontimeupdate = () => { const t = v.currentTime, l = L.filter(x => t >= x[0]).pop(); if (l && leg.textContent !== l[1]) { leg.textContent = l[1]; leg.classList.remove('on'); void leg.offsetWidth; leg.classList.add('on'); } };
  v.onended = () => setTimeout(acaba, 1400);   // segura o último quadro um pouco
  v.onerror = () => { if (feito) return; feito = true; ov.remove(); cenasPrologo(3, 4, fim); };
  ov.querySelector('.va-pula').onclick = acaba;
  try { if (typeof sfxLigado === 'function' && !sfxLigado()) v.muted = true; } catch (e) { }
  const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => { feito = true; ov.remove(); cenasPrologo(3, 4, fim); }); });
}
// ---------- Capítulo 5 "Tempestade Solar" e Capítulo 6 "O Distrito Vazio" (arte: complementos/capitulos-5-6) ----------
// Cap. 5: a central de comunicação capta o alerta; 1 h para se preparar (O₂ ≥ 70% e vidro reforçado = oficina nível 3);
// a tempestade passa (aurora e faíscas por cima do mapa), danifica um painel do reator; consertar libera a segunda fila de obras.
// Cap. 6: os drones chegam ao fundo do domo lacrado, a Iara conta o que houve, o portão do distrito vazio se abre,
// chega a Guarda do Distrito (Capitã Ester) e acontece a primeira ocorrência (comida sumiu: investigar, mediar ou punir).
const SOLAR_AVISO = 60, SOLAR_DUR = 3;   // minutos reais
const solarPreparo = () => [['Oxigênio acima de 70%', Math.round((J.nec || {}).o2 || 0) >= 70, `${Math.round((J.nec || {}).o2 || 0)}%`], ['Vidro reforçado (oficina nível 3)', (J.mods || []).includes('oficina') && nv('oficina') >= 3, (J.mods || []).includes('oficina') ? 'nv ' + nv('oficina') : '—']];
function solarTick() {
  const S = J.solar; if (J.fase !== 'fim1') return;
  if (!S && J.cap && J.cap.i === 3 && (J.mods || []).includes('comunicacao')) {   // começa o capítulo com a central pronta
    J.solar = { fase: 'aviso', fim: Date.now() + SOLAR_AVISO * 60e3 }; salvaJ();
    quandoCarregar(() => dialogo('cmd', 'Liderança, a central de comunicação captou um alerta: uma tempestade solar chega em uma hora! Partículas carregadas vão bater no domo. Estoque oxigênio e reforce o vidro.', () => painelSolar(), 'preocupada'));
    return;
  }
  if (!S) return;
  if (S.fase === 'aviso' && Date.now() >= S.fim) {
    const ok = solarPreparo().every(p => p[1]); S.fase = 'tempestade'; S.fim = Date.now() + SOLAR_DUR * 60e3; S.prep = ok; salvaJ();
    faixa('☀️ A tempestade solar chegou! Todos para dentro.', 0); solarFx(true);
    if (!ok) { J.nec.o2 = Math.max(5, (J.nec.o2 || 50) - 20); salvaJ(); try { necessidades(); } catch (e) { } setTimeout(() => faixa('⚠️ O domo não estava pronto: o oxigênio caiu 20%.', 0), 2500); }
  } else if (S.fase === 'tempestade' && Date.now() >= S.fim) {
    S.fase = 'dano'; salvaJ(); solarFx(false); conta('tempestades');
    dialogo('robo', S.prep ? 'Passou! O vidro aguentou firme. Só um painel do reator queimou com as faíscas: vamos consertar?' : 'Passou… mas doeu. Um painel do reator queimou e perdemos ar. Vamos consertar o painel!', () => solarMarca(), S.prep ? 'feliz' : 'preocupada');
  }
  if (S.fase === 'tempestade') solarFx(true);
  if (S.fase === 'dano') solarMarca();
  solarContador();
}
setInterval(() => { try { solarTick(); } catch (e) { } }, 3000);
function solarMarca() { if (setorCtl && setorCtl.evMis) setorCtl.evMis('solar', 'img/c56/solar-alerta.webp', 'bld:reator'); }
function solarContador() {
  const st = document.getElementById('setor'); if (!st) return; let el = st.querySelector('.solar-cd'); const S = J.solar;
  if (!S || S.fase !== 'aviso') { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('button'); el.className = 'solar-cd'; el.onclick = () => painelSolar(); st.appendChild(el); }
  const s = Math.max(0, Math.ceil((S.fim - Date.now()) / 1000)); el.innerHTML = `<img src="img/c56/solar-alerta.webp" alt=""><span>Tempestade solar<b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></span>`;
}
setInterval(() => { try { solarContador(); } catch (e) { } }, 1000);
function solarFx(on) {
  const st = document.getElementById('setor'); if (!st) return; let fx = st.querySelector('.solar-fx');
  if (!on) { if (fx) { fx.classList.add('sai'); setTimeout(() => fx.remove(), 1500); } return; }
  if (fx) return; fx = document.createElement('div'); fx.className = 'solar-fx'; fx.innerHTML = '<img class="sa" src="img/c56/solar-aurora.webp" alt=""><img class="sf" src="img/c56/solar-faiscas.webp" alt="">'; st.appendChild(fx);
}
function painelSolar() {
  const S = J.solar; if (!S || S.fase !== 'aviso') return; document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const M = J.mochila || {}, acs = [['acel60', 60], ['acel15', 15], ['acel5', 5]].filter(([k]) => M[k] > 0);
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/c56/solar-alerta.webp" alt=""></span><b>Tempestade solar</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-cena solar-cena"><img src="img/c56/solar-aurora.webp" alt=""><b class="solar-t"></b></div>
    <p class="nm-fala">Partículas do Sol vão atingir o domo. Prepare o distrito antes que ela chegue:</p>
    ${solarPreparo().map(([t, ok, v]) => `<div class="solar-li ${ok ? 'ok' : ''}"><i>${ok ? '✓' : '✕'}</i><span>${t}</span><em>${v}</em></div>`).join('')}
    <p class="nm-info">Se o distrito estiver preparado, quase nada se perde. Se não, o oxigênio cai 20%.</p>
    ${acs.length ? `<button class="nm-bt solar-acel">⏩ Adiantar ${acs[0][1]} min <small>(×${M[acs[0][0]]})</small></button>` : ''}</div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  const tt = ov.querySelector('.solar-t'), tk = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tk); const s = Math.max(0, Math.ceil((J.solar.fim - Date.now()) / 1000)); tt.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
  ov.querySelector('.nm-x').onclick = () => ov.remove(); ov.onclick = e => { if (e.target === ov) ov.remove(); };
  const a = ov.querySelector('.solar-acel'); if (a) a.onclick = () => { const [k, m] = acs[0]; J.mochila[k]--; J.solar.fim -= m * 60e3; salvaJ(); ov.remove(); painelSolar(); };
}
function solarConserto() {
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/c56/solar-alerta.webp" alt=""></span><b>Painel do reator</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-palco"><img class="solar-pn" src="img/c56/solar-painel-danificado.webp" alt=""></div>
    <p class="nm-fala">As faíscas queimaram os conectores. Segure para a equipe da Jaci trocar as peças.</p>${mjSegura('Segure para consertar')}
    <div class="nm-r">Prêmio: segunda fila de obras + <img src="${rvIcSrc('cristais')}" alt="">20 <img src="${rvIcSrc('polen')}" alt="">15</div></div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.querySelector('.nm-x').onclick = () => ov.remove();
  const pn = ov.querySelector('.solar-pn');
  mjLigaSegura(ov.querySelector('.nm-seg'), 2200, k => { pn.src = `img/c56/solar-painel-${k <= 0 ? 'danificado' : 'em-reparo'}.webp`; }, () => {
    pn.src = 'img/c56/solar-painel-consertado.webp'; mjEfeito(pn, 'acerto'); J.solar.fase = 'ok'; J.solar.ok = true; salvaJ();
    setTimeout(() => { ov.remove(); Promise.resolve(setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim('solar') : null).then(p => premioEm({ cristais: 20, polen: 15 }, p)); popForca(150); faixa('🏗️ Segunda fila de obras liberada!', 0); }, 900); });
}

// ---------- Capítulo 6 ----------
function c6() { J.c6 = J.c6 || {}; return J.c6; }
function c6Iara() {
  if (c6().iara) return; if (!((J.domo || {}).max >= 8)) return aviso('Vença a fase 8 do domo lacrado primeiro.');
  dialogo('iara', 'Os drones chegaram ao fundo do domo. Acharam anotações, amostras… e o laboratório trancado. Eu preciso te contar a verdade.', () =>
    dialogo('iara', 'O distrito não ficou vazio por causa da Terra. Ficou porque ninguém cuidava de ninguém: sumia comida, um acusava o outro, e um dia todo mundo foi embora.', () =>
      dialogo('iara', 'O portão principal ainda está lá. Com os cargueiros dá para abrir. Quer ver com os próprios olhos?', () => { c6().iara = true; salvaJ(); faixa('📜 Nova missão: abrir o portão do distrito vazio', 0); }, 'neutra'), 'triste'), 'preocupada');
}
function c6Portao() {
  if (!c6().iara) return c6Iara(); if (c6().portao) return;
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/heroi-iara.webp?v=2" alt=""></span><b>O distrito vazio</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-palco"><img class="c6-portao" src="img/c56/portao-fechado.webp" alt=""></div>
    <p class="nm-fala">O portão está emperrado há anos. Os cargueiros puxam juntos quando você segurar.</p>${mjSegura('Segure para abrir o portão')}</div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.querySelector('.nm-x').onclick = () => ov.remove();
  const pt = ov.querySelector('.c6-portao');
  mjLigaSegura(ov.querySelector('.nm-seg'), 2500, k => { pt.style.transform = `translateX(${Math.sin(k * 40) * k * 4}px)`; }, () => {
    pt.style.transform = ''; pt.src = 'img/c56/portao-aberto.webp'; mjEfeito(pt, 'acerto'); try { somConquista(); } catch (e) { }
    setTimeout(() => { const cx = ov.querySelector('.nm-cx'); cx.innerHTML = `<div class="nm-top"><span class="nm-ic"><img src="img/heroi-iara.webp?v=2" alt=""></span><b>O distrito vazio</b><button class="pr-x nm-x">✕</button></div>
      <div class="nm-cena"><img src="img/c56/corredor-vazio.webp" alt=""></div>
      <p class="nm-fala">Corredores vazios, portas abertas, uma horta seca. Num mural, alguém escreveu: <i>“Quem pegou o nosso estoque?”</i></p>
      <p class="nm-info">A Iara fica em silêncio um tempo. “É por isso que um distrito precisa de alguém cuidando da ordem… com justiça.”</p><button class="nm-bt c6-seg">Voltar para casa</button>`;
      cx.querySelector('.nm-x').onclick = cx.querySelector('.c6-seg').onclick = () => { ov.remove(); c6().portao = true; salvaJ(); conta('portaoVazio'); premioEm({ cristais: 10, cred: 80 }, null); setTimeout(c6Guarda, 1200); }; }, 1200); });
}
function c6Guarda() {
  if (J.guarda || !c6().portao) return;
  dialogo('iara', 'Conheço alguém que pode ajudar. A Capitã Ester cuidava da segurança do porto. Ela não carrega arma: carrega um rádio e muita paciência.', () =>
    revelaGuarda(() => dialogo('guarda', 'Capitã Ester, Guarda do Distrito. Aqui a regra é simples: antes de acusar, a gente investiga. Conte comigo, liderança.', () => {
      J.guarda = true; salvaJ(); try { setorCtl && setorCtl.herois && setorCtl.herois(heroisMapaLista()); } catch (e) { } faixa('🛡️ A Guarda do Distrito chegou!', 0); setTimeout(c6Ocorrencia, 60e3); }, 'neutra')), 'neutra');
}
function c6Ocorrencia() {
  if (!J.guarda || c6().ocorr) return;
  const ov0 = () => { document.querySelectorAll('.nm-ov').forEach(x => x.remove()); const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov'; (document.getElementById('setor') || app).appendChild(ov); return ov; };
  dialogo('guarda', 'Liderança, temos uma ocorrência: sumiu comida do estoque do refeitório. Alguns moradores estão acusando o Nino, que chegou na última nave. Como quer agir?', () => {
    const ov = ov0(), escuta = (J.mods || []).includes('escuta') || (J.herois || []).includes('cida');
    ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic nm-ret"><img src="img/heroi-guarda.webp" alt=""></span><b>Primeira ocorrência</b><button class="pr-x nm-x">✕</button></div>
      <p class="nm-fala">Comida sumiu do estoque e acusam um recém-chegado.</p>
      <div class="c6-op"><button data-o="investigar"><b>🔍 Investigar com a Guarda</b><small>Demora um pouco, mas é justo.</small></button>
      <button data-o="mediar"${escuta ? '' : ' disabled'}><b>🤝 Mediar a conversa</b><small>${escuta ? 'A Cida acalma os ânimos.' : 'Precisa da Sala de Escuta ou da Cida.'}</small></button>
      <button data-o="punir"><b>⚖️ Punir na hora</b><small>Rápido, mas pode ser injusto.</small></button></div></div>`;
    ov.querySelector('.nm-x').onclick = () => ov.remove();
    ov.querySelectorAll('.c6-op button').forEach(b => b.onclick = () => { const o = b.dataset.o; ov.remove(); c6().ocorr = o; salvaJ(); conta('ocorrencias');
      if (o === 'investigar') { faixa('🔍 A Capitã Ester está investigando… (2 min)', 0); setTimeout(() => dialogo('guarda', 'Achei pegadas pequenas e pelos no duto de ventilação do refeitório: foi um quati que entrou por uma grade solta! O Nino é inocente. Já mandei fechar a grade.', () => { premioEm({ cristais: 15, polen: 10 }, null); popForca(100); faixa('✅ Ocorrência resolvida com justiça. A confiança no distrito subiu!', 0); J.confiancaBonus = (J.confiancaBonus || 0) + 5; salvaJ(); }, 'feliz'), 120e3); }
      else if (o === 'mediar') dialogo('cida', 'Conversei com todo mundo. Os ânimos acalmaram e o Nino foi acolhido. Mas ainda não sabemos quem pegou a comida…', () => { premioEm({ polen: 10, cred: 40 }, null); popForca(60); J.confiancaBonus = (J.confiancaBonus || 0) + 2; salvaJ(); }, 'neutra');
      else dialogo('guarda', 'O Nino ficou sem a sobremesa da semana… e ontem acharam um quati no duto do refeitório. Ele era inocente. Os moradores estão desconfiados da liderança.', () => { premioEm({ cred: 30 }, null); J.confiancaBonus = (J.confiancaBonus || 0) - 5; salvaJ(); faixa('😟 A confiança dos moradores caiu.', 0); }, 'triste'); });
  }, 'preocupada');
}
// ao recarregar no meio do cap. 6, retoma o passo pendente
setInterval(() => { try { if (J.fase !== 'fim1' || !J.cap || J.cap.i !== 4 || document.querySelector('#dlg-wos,#revela,.nm-ov')) return;
  if (!c6().iara && (J.domo || {}).max >= 8 && !c6().avisouIara) { c6().avisouIara = true; salvaJ(); c6Iara(); }
  else if (c6().portao && !J.guarda) c6Guarda();
  else if (J.guarda && !c6().ocorr && !c6().ocorrT) { c6().ocorrT = 1; setTimeout(c6Ocorrencia, 30e3); } } catch (e) { } }, 8000);
function revelaGuarda(depois) {   // como a revelação de herói, mas a Guarda não entra na lista de heróis (ela é da ordem interna)
  document.querySelectorAll('.hw-sh,.nm-ov,#painel-herois,#predio').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'revela';
  ov.innerHTML = `<div class="rv-raios"></div><div class="rv-tag">NOVA ALIADA!</div><img class="rv-img" src="img/heroi-guarda.webp" alt="Capitã Ester"><div class="rv-card"><b>Capitã Ester</b><span>Guarda do Distrito</span><div class="rv-hab">⭐ Investiga as ocorrências com justiça: antes de acusar, a gente apura.</div><button class="btn">Dar as boas-vindas</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov); try { somConquista(); } catch (e) { }
  ov.querySelector('.btn').onclick = () => { ov.remove(); depois && depois(); };
}
function heroisMapaLista() { return (J.herois || []).concat(J.guarda ? ['guarda'] : []); }
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { solar: () => painelSolar(), solarC: () => solarConserto(), c6p: () => c6Portao(), c6o: () => c6Ocorrencia() }); }, 0);
// dica do elevador: na primeira vez que o jogador tiver vários andares, a Faísca aponta o elevador
setInterval(() => { try { if (J.dicaElev || J.fase !== 'fim1' || !decksOn() || !setorCtl || !document.getElementById('setor') || document.querySelector('#dlg-wos,#revela,.nm-ov,.hw-sh,#predio')) return;
  if (!(J.cap && J.cap.i >= 1)) return; J.dicaElev = true; salvaJ();
  dialogo('robo', 'Sabia que o distrito tem outros andares? Procure as placas ⇅ e toque no elevador ou na escada para subir!', () => { try { setorCtl.focar && setorCtl.focar('E3'); maozinha('E3'); } catch (e) { } }, 'feliz'); } catch (e) { } }, 10e3);
// ---------- Recompensa que se mexe (pacote 1) ----------
// ícones voam até o HUD, número sobe girando, "⚡ Força +N" grande, faixa dourada rolando no topo e comemoração de capítulo.
const RV_IC = { cred: 'moeda', metal: 'metal', madeira: 'madeira', cristais: 'cristal', polen: 'polen', reparo: 'caixaferr', acel5: 'acelerador-5min', acel15: 'acelerador-15min', acel60: 'acelerador-1h', xp: 'xp' };
const rvIcSrc = k => /^acel/.test(k) ? `img/mg/${RV_IC[k]}.webp` : `img/ic/${RV_IC[k] || 'moeda'}.webp`;
function rvAlvo(k) {   // onde o recurso "mora" no HUD
  const st = document.getElementById('setor'); if (!st) return null;
  const el = k === 'cristais' ? st.querySelector('[data-l=cr]') : k === 'polen' ? st.querySelector('[data-l=po]') : k === 'xp' ? st.querySelector('.s-av') : st.querySelector('.s-menu [data-m=mochila]');
  if (!el) return null; const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
let rvTick = 0;
function rvPing() { if (!sfxLigado()) return; const ag = performance.now(); if (ag - rvTick < 45) return; rvTick = ag; try { const c = sfxCtx(), t = c.currentTime; tom(c, t, 2400 + Math.random() * 500, .09, .05, 'sine'); } catch (e) { } }
function rvRola(el, de, ate) {   // número subindo girando
  const no = [...el.childNodes].reverse().find(n => n.nodeType === 3 && /\d/.test(n.textContent)); if (!no || de === ate) return;
  const t0 = performance.now(), D = 700; const passo = () => { const k = Math.min(1, (performance.now() - t0) / D), e = 1 - (1 - k) ** 3; no.textContent = Math.round(de + (ate - de) * e).toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(passo); }; passo();
}
function voaRec(k, n, de) {
  const alvo = rvAlvo(k); if (!alvo || !n) return; de = de || { x: innerWidth / 2, y: innerHeight * .45 };
  const qt = Math.min(8, Math.max(3, Math.ceil(Math.log2(n + 1) * 1.6))), src = rvIcSrc(k);
  const tag = document.createElement('div'); tag.className = 'rv-mais'; tag.innerHTML = `<img src="${src}" alt="">+${Number(n).toLocaleString('pt-BR')}`; tag.style.left = de.x + 'px'; tag.style.top = de.y + 'px'; document.body.appendChild(tag); setTimeout(() => tag.remove(), 1300);
  for (let i = 0; i < qt; i++) {
    const im = document.createElement('img'); im.className = 'rv-voa'; im.src = src; document.body.appendChild(im);
    const ang = Math.random() * Math.PI * 2, r = 26 + Math.random() * 30, sx = de.x + Math.cos(ang) * r, sy = de.y + Math.sin(ang) * r * .7, cx = (sx + alvo.x) / 2 + (Math.random() - .5) * 120, cy = Math.min(sy, alvo.y) - 60 - Math.random() * 60;
    const t0 = performance.now() + i * 55, D1 = 260, D2 = 520 + Math.random() * 120;
    const passo = () => { const ag = performance.now() - t0; if (ag < 0) { im.style.opacity = 0; return requestAnimationFrame(passo); }
      if (ag < D1) { const e = 1 - (1 - ag / D1) ** 2; im.style.opacity = 1; im.style.transform = `translate(${de.x + (sx - de.x) * e - 14}px,${de.y + (sy - de.y) * e - 14}px) scale(${.4 + .8 * e})`; return requestAnimationFrame(passo); }
      const k2 = Math.min(1, (ag - D1) / D2), e = k2 * k2, x = (1 - e) ** 2 * sx + 2 * (1 - e) * e * cx + e * e * alvo.x, y = (1 - e) ** 2 * sy + 2 * (1 - e) * e * cy + e * e * alvo.y;
      im.style.transform = `translate(${x - 14}px,${y - 14}px) scale(${1.2 - .5 * e})`;
      if (k2 < 1) requestAnimationFrame(passo); else { im.remove(); rvPing(); alvo.el.classList.remove('rv-pulsa'); void alvo.el.offsetWidth; alvo.el.classList.add('rv-pulsa'); } };
    requestAnimationFrame(passo);
  }
}
function popForca(n, soma = true) {   // soma=false: só mostra (a Força já subiu pelo prédio/nível)
  if (!(n > 0)) return; if (soma) { J.forcaExtra = (J.forcaExtra || 0) + n; salvaJ(); } setTimeout(() => { try { hud(); } catch (e) { } }, 700); const st = document.getElementById('setor') || app;
  const p = document.createElement('div'); p.className = 'rv-forca'; p.innerHTML = `<i>⚡</i><span>Força</span><b>+${Number(n).toLocaleString('pt-BR')}</b>`; st.appendChild(p); setTimeout(() => p.remove(), 1900);
  if (sfxLigado()) try { const c = sfxCtx(), t = c.currentTime + .02; [392, 523.25, 659.25].forEach((f, i) => tom(c, t + i * .06, f, .35, .09, 'sawtooth', f * 1.01)); tom(c, t, 98, .5, .2, 'sine', 60); } catch (e) { }
}
// faixa dourada fina, colada no HUD, com o texto passando e sumindo rápido
faixa = function (txt, forca) {
  const st = document.getElementById('setor'); if (!st) { aviso(txt); return; }
  st.querySelectorAll('.rv-faixa').forEach(f => f.remove());
  const f = document.createElement('div'); f.className = 'rv-faixa'; f.innerHTML = `<div class="rv-fx"><span>${txt}</span></div>`; st.appendChild(f);
  const hud = st.querySelector('.s-hud'); if (hud) f.style.top = (hud.getBoundingClientRect().bottom - st.getBoundingClientRect().top + 2) + 'px';
  setTimeout(() => f.classList.add('sai'), 2900); setTimeout(() => f.remove(), 3300);
  if (forca > 0) setTimeout(() => popForca(forca, false), 250);
};
// coleta de produção: ícones saem da bolha
{ const co = coletaProd; coletaProd = function (id) { const n = prodTem(id), R = PROD[id], p = n && setorCtl && setorCtl.naTela ? setorCtl.naTela(id) : null, st = document.getElementById('setor');
    const de = p && st ? { x: st.getBoundingClientRect().left + p.x, y: st.getBoundingClientRect().top + p.y - 40 } : null;
    const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; co(id); if (n) { voaRec(R.rec, n, de); rvDepois(antes); } }; }
// prêmios (missões, correio, eventos): tudo voa do meio da tela
{ const dp = daPremio; daPremio = function (r) { const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; dp(r); let i = 0;
    for (const k of ['cred', 'cristais', 'polen', 'metal', 'madeira', 'reparo', 'acel5', 'acel15', 'acel60']) if (r && r[k]) { const kk = k, d = { x: innerWidth / 2 + (i % 2 ? 50 : -50) * Math.ceil(i / 2), y: innerHeight * .48 }; setTimeout(() => voaRec(kk, r[kk], d), i * 160); i++; }
    rvDepois(antes); }; }
function rvDepois(antes) { setTimeout(() => { try { necessidades(); const st = document.getElementById('setor'); if (!st) return;
  const cr = st.querySelector('[data-l=cr]'), po = st.querySelector('[data-l=po]'); if (cr) rvRola(cr, antes.cristais, J.cristais || 0); if (po) rvRola(po, antes.polen, J.polen || 0); } catch (e) { } }, 650); }
// comemoração de capítulo: tela cheia, raios girando, baú que abre e prêmios saltando
function celebraCapitulo(tit, r, depois, rot = 'Capítulo concluído') {
  const st = document.getElementById('setor') || app, ov = document.createElement('div'); ov.className = 'rv-cap';
  const itens = ['cred', 'cristais', 'polen', 'metal', 'madeira', 'reparo', 'acel5', 'acel15', 'acel60'].filter(k => r && r[k]);
  ov.innerHTML = `<img class="rv-raios" src="img/mg/raios-fundo.webp" alt=""><div class="rv-cx"><small>${rot}</small><b>${tit}</b>
    <div class="rv-bau"><img class="rv-bimg" src="img/mg/bau-fechado.webp" alt=""><div class="rv-brilho"></div></div>
    <div class="rv-itens">${itens.map((k, i) => `<div class="rv-it" style="animation-delay:${1.05 + i * .12}s"><img src="${rvIcSrc(k)}" alt=""><span>+${Number(r[k]).toLocaleString('pt-BR')}</span></div>`).join('')}</div>
    <button class="pw-bt verde rv-ok">Pegar tudo</button></div>`;
  st.appendChild(ov); setTimeout(() => { const bi = ov.querySelector('.rv-bimg'); if (bi) bi.src = 'img/mg/bau-aberto.webp'; }, 900);
  if (sfxLigado()) setTimeout(() => { try { const c = sfxCtx(), t = c.currentTime; tom(c, t, 140, .25, .15, 'square', 70); } catch (e) { } somMoedas(8); }, 950);
  ov.querySelector('.rv-ok').onclick = () => { ov.classList.add('sai'); setTimeout(() => ov.remove(), 250); depois && depois(); };
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { faixa: (t, f) => faixa(t, f), premio: r => daPremio(r), cap: () => celebraCapitulo('Mãos à obra', { cred: 60, cristais: 25, metal: 20, madeira: 30 }) }); }, 0);
// ---------- Arte e animação dos minijogos (kit do GPT em img/mj/) ----------
// Tiras horizontais de quadros: mjSpr cria o elemento, mjFrame mostra um quadro, mjAnima toca, mjEfeito solta um efeito na tela.
const MJ = 'img/mj/';
function mjFrame(el, n, i) { el.style.backgroundSize = `${n * 100}% 100%`; el.style.backgroundPosition = n > 1 ? `${i / (n - 1) * 100}% 0` : '0 0'; el.quadro = i; }
function mjSpr(src, n, cls = '') { const d = document.createElement('div'); d.className = 'mj-spr ' + cls; d.style.backgroundImage = `url(${MJ}${src})`; mjFrame(d, n, 0); d.n = n; return d; }
const mjSprH = (src, n, cls = '', i = 0) => `<div class="mj-spr ${cls}" style="background-image:url(${MJ}${src});background-size:${n * 100}% 100%;background-position:${n > 1 ? i / (n - 1) * 100 : 0}% 0"></div>`;
function mjAnima(el, n, ms, loop, fim) { let i = 0; clearInterval(el.tmA); el.tmA = setInterval(() => { if (!document.body.contains(el)) return clearInterval(el.tmA); i++; if (i >= n) { if (loop) i = 0; else { clearInterval(el.tmA); fim && fim(); return; } } mjFrame(el, n, i); }, ms); }
const MJ_FX = { acerto: ['acerto-brilho.webp', 8, 55, 170], erro: ['erro-suave.webp', 6, 60, 130], faisca: ['faisca-reparo.webp', 5, 55, 120], poeira: ['poeira.webp', 5, 70, 140], aux: ['aux-vitoria.webp', 8, 60, 260] };
function mjEfeito(alvo, tipo) {
  const D = MJ_FX[tipo]; if (!D || !alvo) return; const r = alvo.getBoundingClientRect(), e = mjSpr(D[0], D[1], 'mj-fx');
  e.style.width = e.style.height = D[3] + 'px'; e.style.left = (r.left + r.width / 2 - D[3] / 2) + 'px'; e.style.top = (r.top + r.height / 2 - D[3] / 2) + 'px';
  document.body.appendChild(e); mjAnima(e, D[1], D[2], false, () => e.remove());
}
// cena 16:9 no topo do minijogo, com camada opcional por cima (animação, objeto)
const mjCena = (img, extra = '') => `<div class="nm-cena"><img src="${MJ}${img}" alt="">${extra}</div>`;
// botão "segure para…" com a barra do kit: --p vai de 0% a 100%
const mjSegura = txt => `<button class="nm-seg mj-barra"><i></i><span>${txt}</span></button>`;
function mjLigaSegura(seg, ms, passo, fim) {
  let tm = null, t0 = 0; const solta = () => { clearInterval(tm); tm = null; seg.style.setProperty('--p', '0%'); passo && passo(0); };
  seg.onpointerdown = e => { e.preventDefault(); t0 = Date.now(); clearInterval(tm); tm = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / ms); seg.style.setProperty('--p', k * 100 + '%'); passo && passo(k); if (k >= 1) { clearInterval(tm); tm = null; fim(); } }, 40); };
  seg.onpointerup = seg.onpointerleave = seg.onpointercancel = () => { if (tm) solta(); };
}
// respostas de quiz com o botão do kit (normal / certo / errado)
function mjMarcaResp(bts, certoI, escolhido) { bts.forEach((x, i) => { x.disabled = true; if (i === certoI) x.classList.add('certo'); else if (x === escolhido) x.classList.add('errado'); }); mjEfeito(escolhido, +escolhido.dataset.i === certoI ? 'acerto' : 'erro'); }
// ---------- Capítulo 1: "Estabilizar o distrito" (painel auxiliar de energia) ----------
// Depois do alojamento, o painel auxiliar desarma (as casas puxaram energia demais). Minijogo de girar os cabos:
// a energia sai do reator (esquerda) e precisa chegar às três luzes (direita). Tocar num quadrado gira 90°.
// Diferente do gravidade zero: é um quebra-cabeça calmo, de lógica, de uns 30 s.
// Máscaras de conexão: N=1, L=2, S=4, O=8.
const AUX_SOL = [[0, 6, 10, 10], [10, 11, 10, 14], [0, 0, 0, 5], [0, 0, 0, 3]];   // solução (0 = enfeite aleatório)
const AUX_ALVOS = [0, 1, 3];   // linhas com luz na borda direita
const auxRot = m => ((m << 1) | (m >> 3)) & 15;
function painelAuxInicio() {
  if (J.painelAux || !setorCtl) return;
  dialogo('robo', 'Opa! As luzes das casas piscaram: o alojamento novo puxou energia demais e o painel auxiliar desarmou. Vamos religar?', () => {
    if (setorCtl.evMis) setorCtl.evMis('aux', 'img/npc-mis/reparo.webp', 'bld:alojamento');
    guiaT('Toque na chave 🔧 em cima do alojamento.', 'Religar o painel auxiliar', null, () => painelAux());
  }, 'preocupada');
}
function painelAux() {
  document.querySelectorAll('.ax-ov').forEach(x => x.remove());
  // monta o tabuleiro: solução embaralhada + enfeites
  const Q = AUX_SOL.map(l => l.map(m => m || [3, 5, 6, 10, 12][Math.floor(Math.random() * 5)]));
  const R = Q.map(l => l.map(() => 0)); let voltas = 0;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const k = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) Q[r][c] = auxRot(Q[r][c]); R[r][c] = k * 90; }
  const ov = document.createElement('div'); ov.className = 'hw-sh ax-ov';
  ov.innerHTML = `<div class="ax-cx mj-moldura"><div class="ax-top"><b>⚡ Painel auxiliar</b><button class="pr-x ax-x">✕</button></div>
    <p class="ax-dica">Gire os cabos para levar a energia do <b>reator</b> até as <b>3 luzes</b>.</p>
    <div class="ax-area"><div class="ax-fonte mj-spr" style="background-image:url(${MJ}aux-fonte.webp)"></div><div class="ax-grade">${Q.map((l, r) => l.map((m, c) => `<button class="ax-q" data-r="${r}" data-c="${c}"><div class="ax-pc mj-spr" style="background-image:url(${MJ}aux-pecas.webp)"></div></button>`).join('')).join('')}</div>
    <div class="ax-luzes">${[0, 1, 2, 3].map(r => `<i class="ax-luz mj-spr${AUX_ALVOS.includes(r) ? '' : ' nada'}" data-r="${r}" style="background-image:url(${MJ}aux-luz.webp);background-size:200% 100%;background-position:0 0"></i>`).join('')}</div></div>
    <p class="ax-cont">0 / 3 luzes acesas</p></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  ov.querySelector('.ax-x').onclick = () => ov.remove();
  const btn = (r, c) => ov.querySelector(`.ax-q[data-r="${r}"][data-c="${c}"]`);
  // desenha o quadrado na orientação "zero" (a máscara original antes de girar); a rotação CSS mostra a orientação atual
  const base = Q.map((l, r) => l.map((m, c) => { let b = m; for (let i = 0; i < ((4 - (R[r][c] / 90) % 4) % 4); i++) b = auxRot(b); return b; }));
  const ARTE = [5, 3, 11];   // reto N+S, curva N+L, T N+L+O (orientação do desenho do GPT)
  const TIPO = base.map(l => l.map(m => { for (let t = 0; t < 3; t++) { let a = ARTE[t]; for (let o = 0; o < 4; o++) { if (a === m) return [t, o]; a = auxRot(a); } } return [0, 0]; }));
  const gira = (r, c) => { const el = btn(r, c).querySelector('.ax-pc'); el.style.transform = `rotate(${TIPO[r][c][1] * 90 + R[r][c]}deg)`; };
  const desenha = (r, c, lig) => mjFrame(btn(r, c).querySelector('.ax-pc'), 6, TIPO[r][c][0] * 2 + (lig ? 1 : 0));
  const energia = () => { const lig = Q.map(l => l.map(() => false)); if (!(Q[1][0] & 8)) return lig; const fila = [[1, 0]]; lig[1][0] = true;
    while (fila.length) { const [r, c] = fila.shift(); for (const [b, dr, dc, op] of [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]]) { const r2 = r + dr, c2 = c + dc; if (r2 < 0 || r2 > 3 || c2 < 0 || c2 > 3 || lig[r2][c2]) continue; if ((Q[r][c] & b) && (Q[r2][c2] & op)) { lig[r2][c2] = true; fila.push([r2, c2]); } } }
    return lig; };
  const atualiza = () => { const lig = energia(); let acesas = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) desenha(r, c, lig[r][c]);
    for (const r of AUX_ALVOS) { const on = lig[r][3] && (Q[r][3] & 2); const lz = ov.querySelector(`.ax-luz[data-r="${r}"]`); lz.classList.toggle('on', !!on); lz.style.backgroundPosition = on ? '100% 0' : '0 0'; if (on) acesas++; }
    ov.querySelector('.ax-cont').textContent = `${acesas} / 3 luzes acesas`; return acesas; };
  let fim = false;
  ov.querySelectorAll('.ax-q').forEach(b => b.onclick = () => { if (fim) return; const r = +b.dataset.r, c = +b.dataset.c; Q[r][c] = auxRot(Q[r][c]); R[r][c] += 90; voltas++;
    gira(r, c); try { somClique(); } catch (e) { }
    const a0 = +ov.querySelector('.ax-cont').textContent[0], a = atualiza(); if (a > a0) try { somMoedas(); } catch (e) { }
    if (a === 3) { fim = true; setTimeout(() => venceu(), 700); } });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) gira(r, c); mjAnima(ov.querySelector('.ax-fonte'), 6, 140, true);
  atualiza(); if (atualiza() === 3) { /* raro: já resolvido ao embaralhar */ Q[1][0] = auxRot(Q[1][0]); R[1][0] += 90; gira(1, 0); atualiza(); }
  function venceu() {
    ov.classList.add('ok'); mjEfeito(ov.querySelector('.ax-grade'), 'aux'); try { somConquista(); } catch (e) { }
    setTimeout(() => { ov.remove(); J.painelAux = true; salvaJ();
      Promise.resolve(setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim('aux') : null).then(p => premioEm({ metal: 5, cred: 30 }, p));
      faixa('⚡ Energia estabilizada! As casas acenderam.', 0); popForca(80);
      const meu = meuPosto(); setTimeout(() => guiaT('Agora, ar e comida: vamos à estufa!', `Construir ${meu.nome === 'laboratório' ? 'o laboratório' : 'a ' + meu.nome}`, meu.mod), 1600); }, 900);
  }
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.aux = () => painelAux(); window.__pv.dlg = (q, t, e) => dialogo(q, t, null, e); }, 0);
// ---------- Eventos do distrito (início turbilhão, rodada 2) ----------
// Pequenos acontecimentos presos a um lugar do mapa: vazamento na irrigação, muda murchando, organismo desconhecido,
// sinal da Terra (com a torre de comunicação) e sugestões da Faísca (ela aponta uma ação útil que está pronta).
// Usam os balões do GPT (img/npc-mis). Consequência leve: o vazamento esquecido custa um pouco de comida.
const EV_IC = t => `img/npc-mis/${{ vazamento: 'vazamento', muda: 'muda_murcha', organismo: 'organismo', sinal: 'sinal_terra', faisca: 'faisca' }[t]}.webp`;
const EV_MUDA = [
  ['As folhas estão amareladas e a terra está seca e rachada.', 0, ['Regar com calma', 'Podar os galhos', 'Colocar na sombra'], 'Folha amarela com solo seco indica provável falta de água. Regar devagar deixa a terra absorver.'],
  ['Tem um pó branco nas folhas, como farinha.', 1, ['Regar mais', 'Tirar as folhas doentes', 'Adubar bastante'], 'Pó branco é um sinal compatível com oídio, um fungo. Tirar as folhas doentes e deixar o ar circular ajuda a planta.'],
  ['A terra está encharcada e as raízes escurecendo.', 2, ['Regar de novo', 'Colocar mais adubo', 'Abrir drenagem'], 'Solo encharcado e raiz escura sugerem excesso de água: ela sufoca as raízes. Drenar deixa o ar voltar para o solo.']];
const evAtivos = {};   // id -> { tipo, fim, dados }
let evSeq = 0, evProx = Date.now() + 40e3, evFaiscaT = Date.now() - 120e3;
function evAlvo(tipo) {
  const A = agroEst(), zs = 'ABCD'.split('').filter(k => A[k] > 0), jd = Object.keys(jardins ? jardins() : {});
  if (tipo === 'vazamento') return zs.length ? 'agro:' + zs[Math.floor(Math.random() * zs.length)] : jd.length ? 'jardim:' + jd[0] : (J.mods || []).includes('estufa') ? 'bld:estufa' : null;
  if (tipo === 'muda') return jd.length ? 'jardim:' + jd[Math.floor(Math.random() * jd.length)] : zs.length ? 'agro:' + zs[Math.floor(Math.random() * zs.length)] : null;
  if (tipo === 'organismo') return zs.length && Math.random() < .6 ? 'agro:' + zs[Math.floor(Math.random() * zs.length)] : 'rua';
  if (tipo === 'sinal') return (J.mods || []).includes('comunicacao') ? 'bld:comunicacao' : null;
  if (tipo === 'faisca') return 'faisca';
}
// a Faísca só aparece quando tem algo útil pronto para fazer
function evSugestao() {
  for (const id of ['estufa', 'oficina', 'laboratorio', 'reator']) { if (typeof PROD !== 'undefined' && PROD[id] && prodTem(id) >= Math.max(4, PROD[id].por[Math.min(7, nv(id))])) return [`A produção ${id === 'estufa' ? 'da estufa' : id === 'oficina' ? 'da oficina' : id === 'reator' ? 'do reator' : 'do laboratório'} está cheia: ${prodTem(id)} prontos!`, 'Recolher', () => coletaProd(id)]; }
  if ((J.mods || []).includes('laboratorio') && typeof pqEst === 'function' && !pqEst().em && nv('laboratorio') >= 1) return ['O laboratório está parado. Bora começar uma pesquisa?', 'Abrir pesquisa', () => painelPesquisa()];
  return null;
}
function evNovo(tipo) {
  if (!setorCtl || !setorCtl.evMis) return;
  const ok = ['vazamento', 'muda', 'organismo', 'sinal'].filter(t => !Object.values(evAtivos).some(a => a.tipo === t) && evAlvo(t) && (t !== 'sinal' || Date.now() - (J.evSinalT || 0) > 2 * 3600e3));
  tipo = tipo || ok[Math.floor(Math.random() * ok.length)]; if (!tipo) return; const alvo = evAlvo(tipo); if (!alvo) return;
  const id = 'e' + (++evSeq), dados = tipo === 'muda' ? EV_MUDA[Math.floor(Math.random() * EV_MUDA.length)] : tipo === 'faisca' ? evSugestao() : null; if (tipo === 'faisca' && !dados) return;
  Promise.resolve(setorCtl.evMis(id, EV_IC(tipo), alvo)).then(r => { if (r !== false) evAtivos[id] = { tipo, fim: Date.now() + (tipo === 'vazamento' ? 4 : 8) * 60e3, dados }; });
}
setInterval(() => { try {
  if (!document.getElementById('setor') || !setorCtl || J.fase !== 'fim1' || document.querySelector('#revela,.rv-cap')) return;
  // vazamento esquecido: consequência leve, e o balão some
  for (const [id, a] of Object.entries(evAtivos)) if (Date.now() > a.fim) { delete evAtivos[id]; try { setorCtl.npcMisFim(id); } catch (e) { }
    if (a.tipo === 'vazamento') { J.nec = J.nec || {}; J.nec.comida = Math.max(0, (J.nec.comida || 70) - 3); salvaJ(); faixa('💧 A irrigação vazou por muito tempo: a estufa perdeu água (−3 comida)', 0); } }
  const at = Object.values(evAtivos);
  if (!at.some(a => a.tipo === 'faisca') && Date.now() - evFaiscaT > 180e3 && Math.random() < .25 && evSugestao()) { evFaiscaT = Date.now(); evNovo('faisca'); }   // no máximo uma sugestão a cada 3 min
  if (Date.now() < evProx || at.filter(a => a.tipo !== 'faisca').length >= 2) return;
  const novato = Date.now() - (J.criado || (J.resg && J.resg.t0) || 0) < 30 * 60e3;
  evProx = Date.now() + (novato ? 45e3 + Math.random() * 30e3 : 90e3 + Math.random() * 90e3); evNovo();
} catch (e) { } }, 5000);

const EV_MUDA_IMG = ['muda-seca', 'muda-oidio', 'muda-encharcada'];
function evToque(id) {
  const A = evAtivos[id]; if (!A) return;
  if (A.tipo === 'faisca') { const [, , faz] = A.dados; delete evAtivos[id]; Promise.resolve(setorCtl.npcMisFim(id)).then(() => { try { faz(); } catch (e) { } }); return; }
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  const TIT = { vazamento: 'Vazamento na irrigação', muda: 'Muda murchando', organismo: 'Organismo desconhecido', sinal: 'Sinal da Terra' }[A.tipo];
  const R = { vazamento: { madeira: 3, cred: 6 }, muda: { polen: 4 }, organismo: { cred: 10, cristais: 1 }, sinal: { cristais: 3 } }[A.tipo];
  let corpo = '';
  if (A.tipo === 'vazamento') corpo = mjCena('vazamento-cena.webp', mjSprH('vazamento-jato.webp', 6, 'nm-obj ev-jato')) + `<p class="nm-fala">Um cano rachou e a água está escapando. Gire o registro antes que a estufa fique sem água!</p><div class="nm-palco"><img class="nm-alvo ev-valv" src="${MJ}registro.webp" alt=""><small>Gire o registro: toque 3 vezes</small></div>`;
  else if (A.tipo === 'muda') { A.mi = EV_MUDA.indexOf(A.dados); corpo = `<div class="nm-palco"><img class="ev-muda" src="${MJ}${EV_MUDA_IMG[A.mi]}.webp" alt=""></div><p class="nm-fala">${A.dados[0]} Pelos sinais, o que é mais provável ajudar?</p><div class="nm-ops">${A.dados[2].map((o, i) => `<button class="mj-resp" data-i="${i}">${o}</button>`).join('')}</div>`; }
  else if (A.tipo === 'organismo') corpo = mjCena('organismo-cena.webp', mjSprH('coleta-tubo.webp', 6, 'nm-obj ev-tubo')) + `<p class="nm-fala">Uma mancha verde-azulada cresce no solo úmido. Vale coletar uma amostra para o laboratório analisar.</p>${mjSegura('Segure para coletar')}`;
  else corpo = mjCena('sinal-cena.webp', mjSprH('sinal-onda.webp', 6, 'nm-obj ev-onda')) + `<p class="nm-fala">A torre captou um chiado da Terra… "${(typeof PISTAS !== 'undefined' ? PISTAS[Math.floor(Math.random() * PISTAS.length)] : 'Alguém ainda está lá embaixo.')}"</p><button class="nm-bt nm-ok">Registrar o sinal</button>`;
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="${EV_IC(A.tipo)}" alt=""></span><b>${TIT}</b><button class="pr-x nm-x">✕</button></div>${corpo}<div class="nm-r">Prêmio: ${Object.entries(R).map(([k, v]) => `<img src="${rvIcSrc(k)}" alt="">${v}`).join(' ')}</div></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  ov.querySelectorAll('.ev-jato,.ev-onda').forEach(el => mjAnima(el, 6, el.classList.contains('ev-jato') ? 100 : 140, true));
  const fecha = () => ov.remove(); ov.querySelector('.nm-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  const conclui = (extra, msg, fxEl) => { if (fxEl) mjEfeito(fxEl, 'acerto');
    setTimeout(() => { fecha(); delete evAtivos[id]; if (A.tipo === 'sinal') J.evSinalT = Date.now(); if (A.tipo === 'organismo') conta('amostrasMapa');
      const r = Object.assign({}, R, extra || {}); Promise.resolve(setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim(id) : null).then(p => premioEm(r, p)); conta('eventos'); try { somConquista(); } catch (e) { } if (msg) setTimeout(() => falaF(msg), 500); }, fxEl ? 650 : 0); };
  const v = ov.querySelector('.ev-valv'); if (v) { let n = 0; v.onclick = () => { if (n >= 3) return; n++; v.style.transform = `rotate(${n * 120}deg)`; try { somClique(); } catch (e) { }
    if (n >= 3) { const jato = ov.querySelector('.ev-jato'); if (jato) { clearInterval(jato.tmA); jato.outerHTML = `<img class="nm-obj" src="${MJ}vazamento-consertado.webp" alt="">`; } conclui(null, 'Registro fechado! A água da estação circula num circuito fechado: cada gota conta. 💧', v); } }; }
  const ok = ov.querySelector('.nm-ok'); if (ok) ok.onclick = () => conclui(null, 'Sinal registrado. Quando tivermos pilotos de foguete, vamos atrás dessas pessoas. 📡', ok);
  const seg = ov.querySelector('.nm-seg'); if (seg) { const tubo = ov.querySelector('.ev-tubo'); mjLigaSegura(seg, 1300, k => tubo && mjFrame(tubo, 6, Math.min(5, Math.floor(k * 6))), () => conclui(null, 'Amostra guardada! Pode ser uma colônia de cianobactérias, ou algo novo. 🔬', tubo)); }
  ov.querySelectorAll('.nm-ops button').forEach(b => b.onclick = () => { const certo = +b.dataset.i === A.dados[1]; mjMarcaResp([...ov.querySelectorAll('.nm-ops button')], A.dados[1], b);
    const p = document.createElement('p'); p.className = 'nm-info'; p.textContent = (certo ? 'Isso! ' : 'Quase! ') + A.dados[3]; b.closest('.nm-cx').insertBefore(p, ov.querySelector('.nm-r'));
    const bt = document.createElement('button'); bt.className = 'nm-bt'; bt.textContent = 'Cuidar da muda';
    bt.onclick = () => { const im = ov.querySelector('.ev-muda'); if (im) im.src = `${MJ}${EV_MUDA_IMG[A.mi]}-ok.webp`; bt.disabled = true; conclui(certo ? { polen: 2 } : null, 'A muda vai se recuperar! 🌱', im); };
    b.closest('.nm-cx').insertBefore(bt, ov.querySelector('.nm-r')); });
}
function premioEm(r, p) {   // entrega um prêmio pequeno com os ícones voando de um ponto da tela
  const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; J.mochila = J.mochila || {};
  if (r.cred) J.cred += r.cred; if (r.cristais) J.cristais = (J.cristais || 0) + r.cristais; if (r.polen) J.polen = (J.polen || 0) + r.polen; for (const q of ['metal', 'madeira']) if (r[q]) J.mochila[q] = (J.mochila[q] || 0) + r[q];
  salvaJ(); hud(); let j = 0; for (const q in r) { const qq = q; setTimeout(() => voaRec(qq, r[qq], p ? { x: p.x + (j % 2 ? 26 : -26), y: p.y } : null), 110 * j++); } rvDepois(antes);
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { ev: t => evNovo(t), evT: () => Object.keys(evAtivos)[0] && evToque(Object.keys(evAtivos)[0]) }); }, 0);
// ---------- Mini-missões dos moradores (início turbilhão, rodada 2) ----------
// Balões redondos aparecem em cima de moradores que passeiam pelo distrito. Cada um é uma ação de segundos
// com prêmio pequeno: conversar, levar material para a obra, consertar luminária, identificar um bicho, ouvir uma ideia,
// ajudar o Seu Damião com sementes, limpar um cantinho. Não são obrigações: são oportunidades enquanto o resto acontece.
// Balões desenhados pelo GPT (img/npc-mis/*.webp, 12 sprites: 7 usados aqui, os outros para os eventos do distrito).
const NPC_NOMES = ['Ana', 'Joca', 'Rita', 'Tião', 'Bia', 'Caio', 'Dora', 'Enzo', 'Fátima', 'Gui', 'Iris', 'Lu', 'Maré', 'Nino', 'Otávio', 'Preta', 'Rafa', 'Sol', 'Teca', 'Vini'];
const NPC_BICHOS = [
  ['🦋', 'uma borboleta', 0, ['Inseto', 'Ave', 'Réptil'], 'borboleta', 'Borboletas são insetos: 6 patas, 4 asas, e polinizam as flores.'],
  ['🐸', 'uma perereca', 1, ['Réptil', 'Anfíbio', 'Peixe'], 'perereca', 'Pererecas são anfíbios: vivem entre a água e a terra e respiram também pela pele.'],
  ['🐦', 'um bem-te-vi', 2, ['Inseto', 'Mamífero', 'Ave'], 'bem-te-vi', 'O bem-te-vi é uma ave: tem penas, bico e põe ovos.'],
  ['🍄', 'um cogumelo', 1, ['Planta', 'Fungo', 'Bactéria'], 'cogumelo', 'Cogumelos são fungos, não plantas: não fazem fotossíntese e reciclam a matéria morta do solo.'],
  ['🕷️', 'uma aranha', 0, ['Aracnídeo', 'Inseto', 'Crustáceo'], 'aranha', 'Aranhas são aracnídeos: têm 8 patas. Insetos têm 6.'],
  ['🐌', 'um caramujo', 2, ['Inseto', 'Anfíbio', 'Molusco'], 'caramujo', 'Caramujos são moluscos, parentes dos polvos e das ostras.'],
  ['🦎', 'um calango', 0, ['Réptil', 'Anfíbio', 'Mamífero'], 'calango', 'O calango é um réptil: pele com escamas e gosta de tomar sol.'],
  ['🐝', 'uma abelha sem ferrão', 1, ['Ave', 'Inseto', 'Aracnídeo'], 'abelha-sem-ferrao', 'As abelhas sem ferrão são insetos nativos do Brasil e ótimas polinizadoras.']];
const NPC_IDEIAS = ['Que tal uma horta comunitária perto da praça?', 'Podíamos pintar um mural com os bichos da reserva.', 'Vamos fazer uma roda de histórias depois do jantar?', 'Uma caixa de troca de livros no refeitório!', 'Bancos de madeira reciclada embaixo das árvores.', 'Um varal de luzes na rua principal para a noite.'];
const NPC_TIPOS = {
  conversa: { ic: 'img/npc-mis/conversar.webp', r: () => ({ cred: 6 }), txt: () => ['Liderança, posso te contar uma coisa? Hoje eu vi o nascer do sol pelos espelhos. Foi lindo.', 'Sabe que aqui eu durmo melhor do que na Terra?', 'Obrigada por cuidar da gente.', 'Estou aprendendo a cuidar das mudas com o Seu Damião!'][Math.floor(Math.random() * 4)] },
  material: { ic: 'img/npc-mis/materiais.webp', r: () => ({ metal: 3, madeira: 2 }), txt: () => (J.obras || []).length ? 'Me ajuda a levar essas placas até a obra? Com ajuda ela termina mais rápido!' : 'Me ajuda a levar essas placas até o depósito? Sozinho é pesado!' },
  luz: { ic: 'img/npc-mis/luminaria.webp', r: () => ({ cred: 8 }), txt: () => 'A luminária da minha rua está piscando. Dá uma força?' },
  especie: { ic: 'img/npc-mis/especie.webp', r: () => ({ polen: 4 }), txt: () => 'Achei um ser vivo diferente no jardim! Você sabe o que é?' },
  ideia: { ic: 'img/npc-mis/ideia.webp', r: () => ({ polen: 3, cristais: 2 }), txt: () => 'Tive uma ideia para o distrito: ' + NPC_IDEIAS[Math.floor(Math.random() * NPC_IDEIAS.length)] },
  sementes: { ic: 'img/npc-mis/muda_murcha.webp', r: () => ({ madeira: 4 }), txt: () => 'O Seu Damião pediu sementes de feijão. Pode levar esse saquinho pra ele?', so: () => (J.herois || []).includes('damiao') },
  limpeza: { ic: 'img/npc-mis/reparo.webp', r: () => ({ cred: 5, metal: 1 }), txt: () => 'Bora limpar esse cantinho? Tem sucata da obra antiga por aqui.' }
};
const npcAtivas = {};   // id -> { tipo, nome }
let npcSeq = 0, npcProx = Date.now() + 15e3, npcObras = 0, npcObraT = 0;
const npcMax = () => (J.obras || []).length ? 3 : 2;
const npcObraLibre = () => (J.obras || []).some(o => o.fim > Date.now());
function npcNovo(tipo) {
  if (!setorCtl || !setorCtl.npcMis) return;
  const livres = Object.keys(NPC_TIPOS).filter(k => (!NPC_TIPOS[k].so || NPC_TIPOS[k].so()) && !Object.values(npcAtivas).some(a => a.tipo === k));
  tipo = tipo || livres[Math.floor(Math.random() * livres.length)]; if (!tipo) return;
  const id = 'm' + (++npcSeq), ic = NPC_TIPOS[tipo].ic;
  Promise.resolve(setorCtl.npcMis(id, ic)).then(ok => { if (ok !== false) npcAtivas[id] = { tipo, nome: NPC_NOMES[Math.floor(Math.random() * NPC_NOMES.length)] }; });
}
// ritmo: nos primeiros 20 min de conta, um balão a cada 20–35 s; depois, a cada 1–2 min
setInterval(() => { try {
  if (!document.getElementById('setor') || !setorCtl || !(J.mods || []).includes('alojamento') || document.querySelector('#revela,.rv-cap,#dlg-wos')) return;
  const nObras = (J.obras || []).length;
  if (nObras > npcObras && Object.keys(npcAtivas).length < npcMax() && !Object.values(npcAtivas).some(a => a.tipo === 'material')) { npcNovo('material');
    if (!J.npcObraDica) { J.npcObraDica = true; salvaJ(); setTimeout(() => falaF('Enquanto a obra sobe, tem morador pedindo ajuda: toque no balão 📦!'), 1500); } }
  npcObras = nObras;
  if (npcObraLibre() && !Object.values(npcAtivas).some(a => a.tipo === 'material') && Date.now() - (npcObraT || 0) > 25e3 && Object.keys(npcAtivas).length < npcMax()) { npcObraT = Date.now(); npcNovo('material'); }
  if (Date.now() < npcProx || Object.keys(npcAtivas).length >= npcMax()) return;
  const novato = Date.now() - (J.criado || (J.resg && J.resg.t0) || 0) < 20 * 60e3;
  npcProx = Date.now() + (novato ? 20e3 + Math.random() * 15e3 : 60e3 + Math.random() * 60e3); npcNovo();
} catch (e) { } }, 4000);

function npcToque(id) {
  if (id === 'aux') return painelAux();
  if (id === 'solar') return solarConserto();
  if (id[0] === 'e') return evToque(id);
  const A = npcAtivas[id]; if (!A) return; const T = NPC_TIPOS[A.tipo];
  A.ret = A.ret || 1 + Math.floor(Math.random() * 8);   // retrato do morador (8 do kit)
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  let corpo = '';
  if (A.tipo === 'especie') { const B = NPC_BICHOS[Math.floor(Math.random() * NPC_BICHOS.length)]; A.b = B;
    corpo = mjCena('lupa-cena.webp', `<img class="nm-bicho" src="${MJ}bicho-${B[4]}.webp" alt="">`) + `<p class="nm-q">É ${B[1]}. De que grupo é esse ser vivo?</p><div class="nm-ops">${B[3].map((o, i) => `<button class="mj-resp" data-i="${i}">${o}</button>`).join('')}</div>`; }
  else if (A.tipo === 'material') corpo = mjCena('material-cena.webp', mjSprH('material-levanta.webp', 6, 'nm-obj mj-lev')) + mjSegura('Segure para carregar');
  else if (A.tipo === 'sementes') corpo = mjCena('sementes-cena.webp', `<img class="nm-obj mj-saco" src="${MJ}sementes-saquinho.webp" alt="">`) + mjSegura('Segure para levar');
  else if (A.tipo === 'luz') corpo = `<div class="nm-palco">${mjSprH('luminaria-estados.webp', 4, 'nm-alvo mj-luz')}<small>Toque na luminária para consertar</small></div>`;
  else if (A.tipo === 'limpeza') corpo = `<div class="nm-palco">${mjSprH('limpeza-estados.webp', 5, 'nm-alvo mj-limpa')}<small>Toque para limpar</small></div>`;
  else corpo = mjCena(A.tipo === 'ideia' ? 'ideia-cena.webp' : 'conversa-cena.webp') + `<button class="nm-bt nm-ok">${A.tipo === 'ideia' ? 'Boa ideia!' : 'Conversar'}</button>`;
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic nm-ret"><img src="${MJ}morador-0${A.ret}.webp" alt=""></span><b>${A.nome}</b><button class="pr-x nm-x">✕</button></div><p class="nm-fala">“${T.txt()}”</p>${corpo}<div class="nm-r">Prêmio: ${Object.entries(T.r()).map(([k, v]) => `<img src="${rvIcSrc(k)}" alt="">${v}`).join(' ')}</div></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  const fecha = () => ov.remove(); ov.querySelector('.nm-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  const conclui = (extra, msg, fxEl) => {
    if (fxEl) mjEfeito(fxEl, 'acerto');
    setTimeout(() => { fecha(); delete npcAtivas[id]; const pos = setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim(id) : null;
      const r = Object.assign(T.r(), extra || {}); Promise.resolve(pos).then(p => { conta('npcMis'); if (A.tipo === 'sementes') ganhaAf('damiao'); premioEm(r, p); });
      if (A.tipo === 'material' || A.tipo === 'limpeza') obraAjuda();   // ajudar a obra adianta o prédio de verdade
      try { somConquista(); } catch (e) { } if (msg) setTimeout(() => falaF(msg), 500); }, fxEl ? 520 : 0);
  };
  const ok = ov.querySelector('.nm-ok'); if (ok) ok.onclick = () => conclui(null, A.tipo === 'ideia' ? 'Ideias dos moradores deixam o distrito mais vivo!' : null, ok);
  const seg = ov.querySelector('.nm-seg'); if (seg) { const lev = ov.querySelector('.mj-lev'), saco = ov.querySelector('.mj-saco');
    mjLigaSegura(seg, 1300, k => { if (lev) mjFrame(lev, 6, Math.min(5, Math.floor(k * 6))); if (saco) saco.style.transform = `translateY(${-k * 40}px) rotate(${Math.sin(k * 12) * 6}deg)`; },
      () => conclui(null, A.tipo === 'sementes' ? 'O Seu Damião agradece! 🌱' : null, lev || saco)); }
  const alvo = ov.querySelector('.nm-alvo'); if (alvo) { const luz = A.tipo === 'luz', N = luz ? 4 : 5; let n = 0;
    alvo.onclick = () => { if (n >= N - 1) return; n++; mjFrame(alvo, N, n); mjEfeito(alvo, luz ? 'faisca' : 'poeira'); alvo.classList.remove('pulo'); void alvo.offsetWidth; alvo.classList.add('pulo'); try { somClique(); } catch (e) { }
      if (n >= N - 1) conclui(null, luz ? 'Rua iluminada de novo! 💡' : 'Cantinho limpo! ✨', alvo); }; }
  ov.querySelectorAll('.nm-ops button').forEach(b => b.onclick = () => { const certo = +b.dataset.i === A.b[2]; mjMarcaResp([...ov.querySelectorAll('.nm-ops button')], A.b[2], b);
    const p = document.createElement('p'); p.className = 'nm-info'; p.textContent = (certo ? "Isso! " : "Quase! ") + A.b[5]; b.closest('.nm-cx').insertBefore(p, ov.querySelector('.nm-r'));
    const bt = document.createElement('button'); bt.className = 'nm-bt'; bt.textContent = 'Pegar prêmio'; bt.onclick = () => conclui(certo ? { polen: 2 } : null); b.closest('.nm-cx').insertBefore(bt, ov.querySelector('.nm-r')); });
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { npc: t => npcNovo(t), npcT: () => Object.keys(npcAtivas)[0] && npcToque(Object.keys(npcAtivas)[0]) }); }, 0);
function falaF(fala) {   // só a fala da Faísca, sem mexer na barra de missão
  const st = document.getElementById('setor'); if (!st) return; let f = st.querySelector('.s-fala'); if (!f) { f = document.createElement('div'); f.className = 's-fala'; st.appendChild(f); }
  f.innerHTML = `<i>${robo(J.cor)}</i><span>${fala}</span>`; f.classList.remove('sai'); void f.offsetWidth; f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 4500); f.onclick = () => f.classList.remove('on');
}
function obraAjuda() {   // mini-missão de obra: adianta a obra que falta menos (30 s ou 20% do que falta, o que for maior)
  const O = (J.obras || []).filter(o => o.fim > Date.now()); if (!O.length) return; const o = O.reduce((a, b) => a.fim < b.fim ? a : b), resta = o.fim - Date.now();
  const menos = Math.min(resta, Math.max(30e3, resta * .2)); o.fim -= menos; salvaJ(); try { verificaObras(); } catch (e) { }
  setTimeout(() => faixa(`⏩ A ajuda adiantou a obra ${Math.round(menos / 60e3) >= 1 ? 'em ' + Math.round(menos / 60e3) + ' min' : 'em ' + Math.round(menos / 1000) + ' s'}!`, 0), 900);
}
// ---------- Início turbilhão: caixas de suprimentos da equipe anterior ----------
// Logo ao chegar no distrito, antes do alojamento: 3 baús nas ruas perto da praça. Cada toque dá materiais (voando para o HUD).
// Ensina que recursos se conseguem jogando e garante material para as primeiras obras.
const CAIXAS_R = [{ metal: 6, madeira: 6, reparo: 2 }, { cred: 60, metal: 4, reparo: 2 }, { madeira: 6, polen: 5, cristais: 5, reparo: 3 }];   // 7 kits: alojamento (1) + estufa (2) + oficina (3), sobra 1
function caixasInicio() {
  if (!setorCtl || !setorCtl.caixas) return;
  const n = 3 - (J.caixas0 || 0); setorCtl.caixas(n);
  setTimeout(() => dialogo('robo', 'Olha! A equipe que montou o distrito deixou caixas de suprimentos pelas ruas. Vamos abrir?', () =>
    guiaT('Toque nos baús dourados para abrir.', `Abrir as caixas de suprimentos (${J.caixas0 || 0}/3)`, null, null), 'feliz'), 700);
}
function pegaCaixa(i) {
  const de = setorCtl && setorCtl.caixaPega ? setorCtl.caixaPega(i) : null; if (de && de.then) de.then(p => abre(p)); else abre(de);
  function abre(p) {
    const k = J.caixas0 || 0; if (k >= 3) return; const r = CAIXAS_R[k]; J.caixas0 = k + 1; salvaJ();
    try { somConquista(); } catch (e) { }
    const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; J.mochila = J.mochila || {};
    if (r.cred) J.cred += r.cred; if (r.cristais) J.cristais = (J.cristais || 0) + r.cristais; if (r.polen) J.polen = (J.polen || 0) + r.polen; for (const q of ['metal', 'madeira', 'reparo']) if (r[q]) J.mochila[q] = (J.mochila[q] || 0) + r[q];
    salvaJ(); let j = 0; for (const q in r) { const qq = q; setTimeout(() => voaRec(qq, r[qq], p ? { x: p.x + (j % 2 ? 30 : -30), y: p.y - 20 } : null), 120 * j++); } rvDepois(antes); hud();
    if (J.caixas0 < 3) { guiaT(['Isso! Tem mais caixas por aí.', 'Falta só uma!'][J.caixas0 - 1], `Abrir as caixas de suprimentos (${J.caixas0}/3)`, null, null); return; }
    faixa('📦 Presente do Comando Central: 7 kits de obra!', 0);
    setTimeout(() => { if (setorCtl && setorCtl.balao) setorCtl.balao('Ufa… que viagem! Onde a gente vai dormir?', 'morador', 3.5); setTimeout(() => guiaT('Com esse material dá para começar! Primeiro: camas para todo mundo.', 'Construir o alojamento', 'alojamento'), 1600); }, 900);
  }
}
// ---------- Primeiros minutos com tensão (pacote 2) ----------
// O₂ baixo: tela pulsando em vermelho e alarme suave. Sem alojamento: os resgatados esperam encolhidos na portaria.
let tsO2Mal = null, tsSemCasa = null, tsAlarme = 0, tsCtl = null;
function tensaoPasso() {
  const st = document.getElementById('setor'); if (!st || J.fase !== 'fim1' && J.fase !== 'setor1') return;
  const o2 = (J.nec || {}).o2 ?? 100, mal = o2 < 35;
  st.classList.toggle('ts-perigo', mal);
  const pl = st.querySelector('.hw-o2'); if (pl) pl.classList.toggle('ts-treme', mal);
  if (tsO2Mal === true && !mal) faixa('🌬️ O ar voltou a circular!', 0);
  if (mal && tsO2Mal === false) faixa('⚠️ Oxigênio baixo!', 0);
  tsO2Mal = mal;
  if (mal && sfxLigado() && Date.now() - tsAlarme > 9000) { tsAlarme = Date.now(); try { const c = sfxCtx(), t = c.currentTime + .02; [0, .32].forEach(d => tom(c, t + d, 740, .22, .05, 'triangle', 620)); } catch (e) { } }
  const sem = !(J.mods || []).includes('alojamento');
  if ((sem !== tsSemCasa || setorCtl !== tsCtl) && setorCtl && setorCtl.semCasa) { setorCtl.semCasa(sem); tsCtl = setorCtl; }
  if (tsSemCasa === true && !sem) setTimeout(() => faixa(`🏠 ${J.sobreviventes || 12} moradores acolhidos!`, 300), 1200);
  tsSemCasa = sem;
}
setInterval(() => { try { if (J) tensaoPasso(); } catch (e) { } }, 1500);
// ---------- Mapa regional de exploração (kit do estúdio "exploracao-regional") ----------
// A floresta ao redor do domo: os drones voam daqui até os sinais. A Terra fica para o "Mundo".
LUGARES.splice(0, LUGARES.length,
  [870, 175, 'Lagoa das Ilhas'], [150, 150, 'Campo do Norte'], [110, 410, 'Cachoeira Alta'], [720, 345, 'Clareira Leste'],
  [130, 680, 'Corredeira'], [930, 760, 'Igarapé Leste'], [225, 945, 'Poço da Cachoeira'], [880, 905, 'Campo dos Ipês'],
  [655, 1040, 'Queda do Sul'], [265, 1120, 'Clareira Sul'], [120, 1300, 'Lago dos Seixos'], [640, 1270, 'Trilha do Sul']);
Object.assign(SINAIS.sucata, { txt: 'Restos de um módulo de obra que caiu na mata durante a tempestade solar.' });
Object.assign(SINAIS.resgate, { txt: 'Moradores do domo vizinho, lacrado desde a pane, pedem ajuda pelo rádio.' });
Object.assign(SINAIS.tempestade, { txt: 'Recursos valiosos no meio de uma tempestade tropical. Quanto mais heróis, mais chance de o drone voltar.' });
const MR_W = 1086, MR_H = 1448, MR_DOMO = [530, 680], MR_LAC = [720, 340];   // o distrito vizinho, lacrado em quarentena
const mrIc = tipo => tipo === 'misterio' ? '<img src="img/expl/sinal.webp" alt="">' : tipo === 'amostra' ? '🧪' : tipo === 'resgate' ? '🆘' : tipo === 'tempestade' ? '🌪️' : '⚙️';
abreMapa = function () {
  atualizaSinais();
  let ov = document.getElementById('mapa'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'mapa'; ov.className = 'mr';
  ov.innerHTML = `<div class="po-cena"><div class="po-img mr-img"><img class="mr-terr" src="img/expl/terreno.webp" alt=""><svg class="mr-rotas" viewBox="0 0 ${MR_W} ${MR_H}"></svg>
      <button class="mr-domo" style="left:${MR_DOMO[0]}px;top:${MR_DOMO[1]}px"><img src="img/expl/domo.webp" alt="Distrito"></button>${escolaOk() ? `<button class="mr-lacrado" style="left:${MR_LAC[0]}px;top:${MR_LAC[1]}px"><img src="img/expl/domo.webp" alt=""><span>Domo lacrado</span></button>` : ""}<div class="mp-pins"></div></div><div class="mr-nevoa"></div></div>
    <div class="mr-top"><button class="po-volta mr-volta" aria-label="Voltar"><img src="img/expl/voltar.webp" alt=""></button><b>Explorar</b><span class="hg-st"></span></div>
    <div class="mr-lado"><button class="mr-lb" data-l="centro"><img src="img/expl/distrito.webp" alt=""><span>Distrito</span></button><button class="mr-lb" data-l="lista"><img src="img/expl/relatorio.webp" alt=""><span>Sinais</span></button>${escolaOk() ? '<button class="mr-lb" data-l="domo"><img src="img/expl/radar.webp" alt=""><span>Domo</span></button>' : ''}</div>
    <div class="mp-card" style="display:none"></div>`;
  app.appendChild(ov);
  if (!(J.mods || []).includes('comunicacao')) { const c = ov.querySelector('.mp-card'); c.style.display = 'block'; c.dataset.msg = '1'; c.innerHTML = `<button class="mp-x">✕</button><div class="mp-t"><i><img src="img/expl/radar.webp" alt=""></i><div><b>Sinais fracos</b><span>Sem a torre de comunicação</span></div></div><p>Por enquanto os drones só alcançam a mata aqui perto. Construa a torre para captar mais sinais.</p>`; c.querySelector('.mp-x').onclick = () => { c.style.display = 'none'; c.dataset.msg = ''; }; }
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  // câmera: cobre a tela na vertical e arrasta na horizontal (e na vertical se sobrar)
  let esc = 1, ox = 0, oy = 0;
  const lim = () => { const w = cena.clientWidth, h = cena.clientHeight; ox = Math.min(0, Math.max(w - MR_W * esc, ox)); oy = Math.min(0, Math.max(h - MR_H * esc, oy)); pim.style.transform = `translate(${ox}px,${oy}px) scale(${esc})`; };
  const centra = (x, y, anim) => { const w = cena.clientWidth, h = cena.clientHeight; ox = w / 2 - x * esc; oy = h * .46 - y * esc; pim.style.transition = anim ? 'transform .45s ease' : ''; lim(); if (anim) setTimeout(() => pim.style.transition = '', 480); };
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight; esc = Math.max(w / MR_W, h / MR_H) * 1.12; lim(); };
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta(); centra(...MR_DOMO);
  let arr = null; cena.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; arr = { x: e.clientX, y: e.clientY, ox, oy, m: 0 }; cena.setPointerCapture(e.pointerId); });
  cena.addEventListener('pointermove', e => { if (!arr) return; ox = arr.ox + e.clientX - arr.x; oy = arr.oy + e.clientY - arr.y; arr.m = Math.max(arr.m, Math.abs(e.clientX - arr.x) + Math.abs(e.clientY - arr.y)); lim(); });
  cena.addEventListener('pointerup', () => { arr = null; });
  const card = ov.querySelector('.mp-card'); let sel = null;
  const pinta = () => {
    atualizaSinais(); const E = expl();
    ov.querySelector('.hg-st').innerHTML = `<span><img src="img/expl/energia.webp" alt="">${E.comb}/${combMax()}</span><span><img src="img/expl/drone.webp" alt="">${dronesLivres()}/${drones()}</span>`;
    ov.querySelector('.mp-pins').innerHTML = E.sinais.map(x => { const [lx, ly] = LUGARES[x.lug] || LUGARES[0];
      return `<button class="mp-pin mr-pin ${x.est}${sel === x.id ? ' sel' : ''}" data-id="${x.id}" style="left:${lx}px;top:${ly}px"><i><b>${x.est === 'feito' ? '✓' : mrIc(x.tipo)}</b></i>${x.est === 'indo' ? `<u>${fmt(x.fim - Date.now())}</u>` : x.est === 'pronto' ? '<u class="ok">Voltou!</u>' : ''}</button>`; }).join('');
    // rotas tracejadas do domo até cada drone no ar, com o drone voando sobre a linha
    ov.querySelector('.mr-rotas').innerHTML = E.sinais.filter(x => x.est === 'indo' || x.est === 'pronto').map(x => { const [lx, ly] = LUGARES[x.lug] || LUGARES[0], S = SINAIS[x.tipo], tot = S.min * 60000, k = x.est === 'pronto' ? 1 : Math.max(0, Math.min(1, 1 - (x.fim - Date.now()) / tot)), ida = k < .5 ? k * 2 : 2 - k * 2, dx = MR_DOMO[0] + (lx - MR_DOMO[0]) * ida, dy = MR_DOMO[1] - 20 + (ly - 40 - MR_DOMO[1] + 20) * ida;
      return `<line x1="${MR_DOMO[0]}" y1="${MR_DOMO[1] - 20}" x2="${lx}" y2="${ly - 40}" class="mr-l ${x.est}"/>${x.est === 'indo' ? `<image href="img/expl/drone.webp" x="${dx - 32}" y="${dy - 32}" width="64" height="64" class="mr-dr"/>` : ''}`; }).join('');
    ov.querySelectorAll('.mp-pin').forEach(b => b.onclick = () => { sel = b.dataset.id; mostra(); pinta(); });
    if (sel) mostra(true);
  };
  const mostra = (soAtualiza) => {
    const x = expl().sinais.find(y => y.id === sel); if (!x) return; const S = SINAIS[x.tipo], L = (LUGARES[x.lug] || LUGARES[0])[2], iara = (J.herois || []).includes('iara');
    const acao = x.est === 'livre' ? (expl().comb <= 0 ? `<button class="mr-bt" disabled>Sem combustível</button>` : dronesLivres() <= 0 ? '<button class="mr-bt" disabled>Drones fora</button>' : `<button class="mr-bt cobre" data-a="vai">Enviar drone<small>⏱ ${Math.round(S.min * (iara ? .7 : 1))} min</small></button>`)
      : x.est === 'indo' ? `<button class="mr-bt teal" data-a="acel">⏩ Acelerar<small>volta em ${fmt(x.fim - Date.now())}</small></button>` : x.est === 'pronto' ? '<button class="mr-bt cobre" data-a="pega">Recolher</button>' : (() => { const prox = expl().sinais.find(y => y.est === 'livre' || y.est === 'pronto'), falta = 864e5 - Date.now() % 864e5;   // feito: mostra quando voltam os sinais e leva ao próximo livre
        return prox ? `<button class="mr-bt cobre" data-a="prox" data-id="${prox.id}">Próximo sinal ➜<small>este já foi coletado ✓</small></button>` : `<button class="mr-bt" disabled>Coletado ✓<small>novos sinais em ${fmt(falta)}</small></button>`; })();
    if (soAtualiza && card.dataset.msg) return;
    card.style.display = 'block'; card.dataset.msg = '';
    card.innerHTML = `<button class="mp-x">✕</button><div class="mp-t"><i>${mrIc(x.tipo)}</i><div><b>${S.nome}</b><span>📍 ${L}</span></div></div><p>${S.txt}</p><div class="mr-pe"><span class="mr-pr"><img src="img/expl/recompensa.webp" alt="">${S.prem}</span>${acao}</div>`;
    card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; pinta(); };
    const a = card.querySelector('[data-a]');
    if (a) a.onclick = () => {
      if (a.dataset.a === 'prox') { sel = a.dataset.id; card.dataset.msg = ''; mostra(); pinta(); const y = expl().sinais.find(q => q.id === sel), L2 = y && (LUGARES[y.lug] || LUGARES[0]); if (L2) centra(L2[0], L2[1], true); return; }
      if (a.dataset.a === 'acel') { acelerar(x, `Drone para ${L}`, () => pinta()); return; }
      if (a.dataset.a === 'vai') { if (enviaDrone(x)) { pinta(); faixa(`🛸 Drone a caminho de ${L}`, 0); } }
      else { const m = recolhe(x); pinta(); card.dataset.msg = '1'; card.innerHTML = `<button class="mp-x">✕</button><div class="mp-t"><i>${mrIc(x.tipo)}</i><div><b>${S.nome}</b><span>📍 ${L}</span></div></div><p>${m}</p>`; card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; card.dataset.msg = ''; pinta(); }; }
    };
  };
  ov.querySelectorAll('.mr-lb').forEach(b => b.onclick = () => { const l = b.dataset.l;
    if (l === 'centro') centra(...MR_DOMO, true);
    else if (l === 'domo') { fecha(); painelExplorar('domo'); }
    else { const E = expl(), x = E.sinais.find(y => y.est === 'pronto') || E.sinais.find(y => y.est === 'livre') || E.sinais.find(y => y.est === 'indo'); if (!x) return aviso('Nenhum sinal hoje. Novos sinais chegam à meia-noite UTC.'); sel = x.id; const [lx, ly] = LUGARES[x.lug]; centra(lx, ly, true); mostra(); pinta(); } });
  ov.querySelector('.mr-domo').onclick = () => fecha();
  const lac = ov.querySelector('.mr-lacrado'); if (lac) lac.onclick = () => { fecha(); painelExplorar('domo'); };
  pinta(); const tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); pinta(); }, 1000);
  const fecha = () => { clearInterval(tm); ro.disconnect(); ov.remove(); };
  ov.querySelector('.po-volta').onclick = fecha;
};
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.mapa = () => abreMapa(); }, 0);
// sem pedidos de resgate na mata (só na Terra, num futuro distante): some com os que já tinham sido sorteados hoje
{ const ex = expl; expl = function () { const E = ex(); if (E && E.sinais && E.sinais.some(x => x.tipo === 'resgate' && x.est === 'livre')) { E.sinais = E.sinais.filter(x => !(x.tipo === 'resgate' && x.est === 'livre')); salvaJ(); } return E; }; }
// ---------- HUD agrupado (estilo WOS) + gaveta da esquerda + painéis-resumo ----------
// Todo número do topo é um botão: rotina → Resumo (Rotina | Produção), moradores → Status, força → Força, O₂ → Produção.
const HW_DIA = 2 * 3600e3;
function horaJ() { const HQ = /[?&]hora=([\d.]+)/.exec(location.search), ofs = HQ ? ((+HQ[1] / 24 * HW_DIA) - (Date.now() % HW_DIA) + HW_DIA) % HW_DIA : 0; return ((Date.now() + ofs) % HW_DIA) / HW_DIA * 24; }
const ROTINA = [
  { k: 'sono', ic: '💤', t: 'Dormir', d: 'O alojamento fica em silêncio. Uma noite inteira de sono deixa todo mundo pronto para o dia.', a: 0, b: 6 },
  { k: 'lazer', ic: '🌿', t: 'Despertar', d: 'Café passado, alongamento e uma volta pela agrofloresta.', a: 6, b: 7 },
  { k: 'comer', ic: '🍽️', t: 'Café da manhã', d: 'Quem come bem trabalha melhor.', a: 7, b: 8 },
  { k: 'trab', ic: '🛠️', t: 'Trabalho', d: 'Os turnos rendem mais. Quem não tem posto aproveita o tempo livre.', a: 8, b: 12 },
  { k: 'comer', ic: '🍽️', t: 'Almoço', d: 'O refeitório lota: hora de conversar e repor as energias.', a: 12, b: 13 },
  { k: 'trab', ic: '🛠️', t: 'Trabalho', d: 'Segunda parte do dia de trabalho.', a: 13, b: 18.5 },
  { k: 'comer', ic: '🍽️', t: 'Jantar', d: 'A última refeição do dia, com o pôr do sol no domo.', a: 18.5, b: 19.5 },
  { k: 'lazer', ic: '🎵', t: 'Convivência', d: 'Música, piquenique e conversa nas praças.', a: 19.5, b: 22 },
  { k: 'sono', ic: '💤', t: 'Dormir', d: 'Luzes baixas. Evite incomodar quem descansa.', a: 22, b: 24 }];
const ROT_IC = { sono: 'sono', comer: 'refeicao', trab: 'trabalho', lazer: 'lazer' }, hic = (n, c = '') => `<img class="hi ${c}" src="img/hud/${n}.webp" alt="">`;
const rotinaAgora = () => { const h = horaJ(); return ROTINA.find(r => h >= r.a && h < r.b) || ROTINA[0]; };
const hhmm = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const kfmt = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',') + 'K' : Number(n).toLocaleString('pt-BR');

necessidades = function () {
  const n = J.nec || (J.nec = { o2: 20, comida: 70, saude: 80 }), tx = taxas();
  const h = document.querySelector('#setor .s-hud'); if (!h) return;
  const R = J.fase === 'fim1' ? resg() : null, resta = R ? Math.max(0, R.t0 + 7 * ANO_MS - Date.now()) : 7 * ANO_MS, a = Math.floor(resta / ANO_MS), me = Math.floor(resta % ANO_MS / (ANO_MS / 12));
  const ro = rotinaAgora(), cap = capAloj(), pop = J.sobreviventes || 12, o2 = Math.round(n.o2), cls = v => v < 30 ? ' mal' : v < 60 ? ' med' : '';
  const alerta = [['comida', 'comida', n.comida], ['saude', 'kitmed', n.saude]].filter(x => x[2] < 35).map(([c, ic, v]) => `<button class="hw-al" data-l="prod"><img src="img/ic/${ic}.webp" alt="">${c === 'comida' ? 'Comida' : 'Saúde'} ${Math.round(v)}%</button>`).join('');
  const rl = document.querySelector('#setor .spx-relogio');
  h.innerHTML = `<div class="s-barra hw"><div class="s-av">${avatar(J.av, 44)}</div><div class="hw-ls">
    <div class="hw-l1"><button class="hw-ch hw-rot" data-l="rot">${hic(ROT_IC[ro.k])}<span class="hw-rt">${ro.t}</span><span class="s-hr"></span></button><button class="hw-ch" data-l="mor">${hic('moradores')}<b class="${pop > cap ? 'neg' : ''}">${pop}/${cap}</b></button><span class="s-moe"><span data-l="cr">${CRISTAL}${J.cristais || 0}</span><span data-l="po">${POLEN}${J.polen || 0}<i>+</i></span></span></div>
    <div class="hw-l2"><button class="hw-ch hw-forca" data-l="for">${hic('forca')}<b>${kfmt(forcaDistrito())}</b></button><span class="s-anos">⏳<b>${a}a ${me}m</b>${R ? `<small>🚀 ${fmtResta(R.prox - Date.now())}</small>` : ''}</span></div>
  </div><button class="hw-o2g${cls(n.o2)}" data-l="prod" style="--p:${Math.max(0, Math.min(100, o2))}" aria-label="Oxigênio ${o2}%"><span class="hw-o2r"></span><b>${o2}<small>%</small></b><em>O₂ ${tx.o2 > 0 ? '+' : ''}${String(tx.o2).replace('.', ',')}</em></button><button class="s-cfg" aria-label="Configurações"><img src="img/expl/configuracao.webp" alt=""></button><i id="nuvem" hidden>${(window.PVNuvem && window.PVNuvem.estado) || ''}</i></div>${alerta ? `<div class="hw-als">${alerta}</div>` : ''}`;
  const sl = h.querySelector('.s-hr'); if (rl && sl) sl.appendChild(rl);
  hwGaveta(); hwIcones();
};
document.addEventListener('click', e => { const st = document.getElementById('setor'); if (!st || !st.contains(e.target)) return; const b = e.target.closest('.s-hud [data-l]'); if (!b) return;
  const l = b.dataset.l; if (l === 'rot') hwResumo('rot'); else if (l === 'prod') hwResumo('prod'); else if (l === 'mor') hwMoradores(); else if (l === 'for') hwForca(); });

// ---- painel-resumo que sobe de baixo, com abas embaixo
function hwSheet(tit, extra, corpo, abas, ativa, aoAba) {
  document.querySelectorAll('.hw-sh').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh';
  ov.innerHTML = `<div class="hw-cx"><div class="hw-top"><b>${tit}</b>${extra || ''}<button class="hw-x" aria-label="Fechar">✕</button></div><div class="hw-corpo">${corpo}</div>${abas ? `<div class="hw-abas">${abas.map(([k, t]) => `<button data-a="${k}" class="${k === ativa ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}</div>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('.hw-x').onclick = () => ov.remove(); ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.querySelectorAll('.hw-abas button').forEach(b => b.onclick = () => aoAba(b.dataset.a));
  return ov;
}
function hwResumo(aba = 'rot') {
  const h = horaJ(), ro = rotinaAgora(), n = J.nec || {}, tx = taxas(), M = J.mochila || {};
  let corpo;
  if (aba === 'rot') {
    const i0 = ROTINA.indexOf(ro), lista = ROTINA.slice(i0).concat(ROTINA.slice(0, i0)).filter((r, i, L) => !(i === L.length - 1 && r.k === 'sono' && L[0].k === 'sono' && r.a === 0));
    corpo = lista.map((r, i) => i === 0 ? `<div class="hw-ro on"><i>${hic(ROT_IC[r.k])}</i><div><b>${r.t}</b><span>${r.d}</span><div class="hw-pb"><small>${hhmm(r.a)}</small><p><s style="width:${Math.round(100 * (h - r.a) / (r.b - r.a))}%"></s></p><small>${hhmm(r.b)}</small></div></div></div>`
      : `<div class="hw-ro"><i>${hic(ROT_IC[r.k])}</i><div><b>${r.t}</b><span>${r.d}</span></div><em>${hhmm(r.a)}<br>–<br>${hhmm(r.b)}</em></div>`).join('');
  } else {
    const lin = (ic, nome, taxa, tot, falta) => `<div class="hw-pr"><img src="img/ic/${ic}.webp" alt=""><span>${nome}</span><em class="${String(taxa).startsWith('-') ? 'neg' : ''}">${taxa}</em><b class="${falta ? 'neg' : ''}">${tot}</b></div>`;
    const t = v => (v > 0 ? '+' : '') + String(v).replace('.', ',') + '/h';
    corpo = `<div class="hw-prh"><span>Recurso</span><em>Produção</em><b>Tem</b></div>
      ${lin('oxigenio', 'Oxigênio', t(tx.o2), Math.round(n.o2 || 0) + '%', n.o2 < 35)}${lin('comida', 'Comida', t(tx.comida), Math.round(n.comida || 0) + '%', n.comida < 35)}${lin('kitmed', 'Saúde', t(tx.saude), Math.round(n.saude || 0) + '%', n.saude < 35)}
      ${lin('metal', 'Metal', 'turnos e bolhas', kfmt(M.metal || 0))}${lin('madeira', 'Madeira', 'turnos e bolhas', kfmt(M.madeira || 0))}${lin('moeda', 'Créditos', 'missões e turnos', kfmt(J.cred || 0))}
      <p class="hw-nota">A produção dos prédios aparece em bolhas no mapa: toque nelas para recolher.</p>`;
  }
  hwSheet('Resumo', `<span class="hw-rel">🕐 ${hhmm(h)}</span>`, corpo, [['rot', 'Rotina'], ['prod', 'Produção']], aba, a => hwResumo(a));
}
function hwMoradores() {
  const pop = J.sobreviventes || 12, ro = rotinaAgora(), n = J.nec || {}, turnos = Object.keys(J.turnoAt || {}).length;
  const doente = (n.saude || 100) < 60 ? Math.min(pop, Math.ceil((60 - n.saude) / 12)) : 0, sono = ro.k === 'sono';
  const trab = sono ? 0 : Math.min(pop - doente, turnos * 3 + (ro.k === 'trab' ? 2 : 0)), lazer = Math.max(0, pop - doente - trab);
  const mods = [...new Set((J.mods || []).filter(m => NOMEP[m]))];
  const corpo = `<div class="hw-st"><div class="hw-sth"><b>Resumo do status</b><span>${hic('moradores')} ${pop}</span></div><div class="hw-stn">
      <div><i class="v">${hic('trabalho')}</i><small>Trabalhando</small><b>${trab}</b></div><div><i class="r">${hic('doente')}</i><small>Doentes</small><b>${doente}</b></div><div><i class="c">${hic(sono ? 'sono' : 'lazer')}</i><small>${sono ? 'Dormindo' : 'Ao lazer'}</small><b>${lazer}</b></div></div></div>
    <div class="hw-gr">${mods.map(m => { const ch = Object.keys(HEROIS).find(k => HEROIS[k].mod === m && (J.herois || []).includes(k));
      return `<button class="hw-pd" data-m="${m}"><span class="hw-pdi"><img src="${PW_ART(m, nv(m))}" alt="" onerror="this.style.visibility='hidden'">${ch ? `<img class="hw-ch2" src="img/heroi-${ch}.webp?v=2" alt="${HEROIS[ch].nome}">` : ''}</span><span class="hw-pdt"><b>${NOMEP[m]}</b><small>Nv. ${nv(m)}${ch ? ' · ' + HEROIS[ch].nome.replace(/^(Seu|Dona|Dra?\.?) /, '').split(' ')[0] : ''}</small></span></button>`; }).join('')}</div>`;
  const ov = hwSheet('Moradores', '', corpo);
  ov.querySelectorAll('.hw-pd').forEach(b => b.onclick = () => { ov.remove(); painelPredio(b.dataset.m, null); });
}
function hwForca() {
  const P = J.pred || {}, A = J.agro || {}, mods = J.mods || [];
  const fp = mods.reduce((s, m) => s + 300 + 150 * ((P[m] || 1) - 1), 0), fr = 500 * ((P.reator || 1) - 1), fm = 40 * (J.sobreviventes || 12), fa = 250 * ['A', 'B', 'C', 'D'].reduce((s, k) => s + (A[k] || 0), 0), fh = 600 * (J.herois || []).length, tot = fp + fr + fm + fa + fh || 1;
  const nota = v => { const p = v / tot; return p > .35 ? 'S' : p > .2 ? 'A' : p > .1 ? 'B' : 'C'; };
  const L = [['🏗️', 'Prédios', fp, 'pred'], ['⚛️', 'Reator', fr, 'reator'], ['👥', 'Moradores', fm, 'mor'], ['🌳', 'Agrofloresta', fa, 'agro'], ['🦸', 'Heróis', fh, 'her']];
  const corpo = `<div class="hw-fz">${hic('forca', 'g')}<div><small>Força do distrito</small><b>⚡ ${tot.toLocaleString('pt-BR')}</b></div></div>
    ${L.map(([ic, t, v, k]) => `<div class="hw-fl"><div><span>${ic} ${t}</span><p><s style="width:${Math.max(4, Math.round(100 * v / tot))}%"></s><u>${v.toLocaleString('pt-BR')}</u></p></div><em>${nota(v)}</em><button data-k="${k}">Ir</button></div>`).join('')}`;
  const ov = hwSheet('Força', '', corpo);
  ov.querySelectorAll('.hw-fl button').forEach(b => b.onclick = () => { ov.remove(); const k = b.dataset.k;
    if (k === 'reator' || k === 'pred') painelPredio('reator', null); else if (k === 'mor') hwMoradores(); else if (k === 'agro') painelAgro('B'); else painelHerois(); });
}

// ---- gaveta da esquerda (como a do WOS): atalhos do que dá para fazer agora
function hwItens(aba) {
  const L = [], M = J.mods || [];
  if (aba === 'dist') {
    for (const o of (J.obras || [])) L.push(['🔨', NOMEP[o.id] || o.id, `Obra · ${fmt(o.fim - Date.now())}`, () => painelPredio(o.id, null), 'ir']);
    for (const id of Object.keys(PROD)) { const q = prodTem(id); if (q > 0) L.push(['📦', NOMEP[id] || id, `Produção pronta: ${q}`, () => coletaProd(id), 'ok']); }
    for (const id of Object.keys(MOD2K)) if (M.includes(id) && !(J.turnoAt || {})[MOD2K[id]] && !(descansaAte(MOD2K[id]) > Date.now())) L.push(['🛠️', NOMEP[id], 'Turno disponível', () => IR.turnos(), 'ir']);
    if (M.includes('alojamento') && !mobPronta()) L.push(['🛏️', 'Alojamento', 'Mobília para montar', () => painelPredio('alojamento', null), 'ir']);
    if (M.includes('refeitorio') && !mobRefPronta()) L.push(['🍽️', 'Refeitório', 'Mobília para montar', () => painelPredio('refeitorio', null), 'ir']);
  } else if (aba === 'mata') {
    if (M.includes('hangar')) { const E = expl(), pr = E.sinais.filter(x => x.est === 'pronto').length, lv = E.sinais.filter(x => x.est === 'livre').length, fo = E.sinais.filter(x => x.est === 'indo').length;
      if (pr) L.push(['🛸', 'Drones', `${pr} voltaram com recompensa`, () => abreMapa(), 'ok']);
      if (lv) L.push(['📡', 'Sinais na mata', `Disponíveis: ${lv}`, () => abreMapa(), 'ir']);
      if (fo) L.push(['🛸', 'Drones no ar', `${fo} em missão`, () => abreMapa(), 'ir']); }
    else L.push(['🛸', 'Drones', 'Construa o hangar', () => apontaLote('hangar', 'Construa o hangar para mandar drones.'), 'ir']);
    if (M.includes('escola')) L.push(['🪖', 'Escola de Pilotos', 'Treinar pilotos', () => painelExplorar('escola'), 'ir']);
    L.push(['🦫', 'Fauna', 'Contenção de animais', () => painelExplorar('fauna'), 'ir']);
  } else {
    const D = diario(); for (const m of DIARIAS) { const v = D[m.k] || 0, pego = D.pegos.includes(m.k); if (!pego) L.push(['📋', m.t, v >= m.meta ? 'Recompensa pronta!' : `${v}/${m.meta}`, () => painelEventos('diarias'), v >= m.meta ? 'ok' : 'ir']); }
    if (typeof cxLib === 'function' && cxLib()) L.push(['💌', 'Caixa de Sugestões', 'Cartinhas dos moradores', () => painelCaixa('sos'), 'ir']);
  }
  return L;
}
function hwGaveta() {
  const st = document.getElementById('setor'); if (!st || J.fase !== 'fim1') return;
  let t = st.querySelector('.hw-gv-tab'); if (!t) { t = document.createElement('button'); t.className = 'hw-gv-tab'; t.innerHTML = '<span>▶</span>'; t.setAttribute('aria-label', 'Atalhos'); st.appendChild(t); t.onclick = () => hwAbreGaveta(); }
  const tem = ['dist', 'mata', 'dia'].some(a => hwItens(a).some(x => x[4] === 'ok')); t.classList.toggle('tem', tem);
}
function hwAbreGaveta(aba = 'dist') {
  const st = document.getElementById('setor'); st.querySelectorAll('.hw-gv').forEach(x => x.remove());
  const g = document.createElement('div'); g.className = 'hw-gv'; const L = hwItens(aba);
  g.innerHTML = `<div class="hw-gva">${[['dist', 'Distrito'], ['mata', 'Mata'], ['dia', 'Diário']].map(([k, t]) => `<button data-a="${k}" class="${k === aba ? 'on' : ''}">${t}${hwItens(k).some(x => x[4] === 'ok') ? '<em></em>' : ''}</button>`).join('')}</div>
    <div class="hw-gvl">${L.length ? L.map(([ic, t, s, , tipo], i) => `<div class="hw-gi"><i>${ic}</i><div><b>${t}</b><span class="${tipo === 'ok' ? 'ok' : ''}">${s}</span></div><button data-i="${i}" class="${tipo}">${tipo === 'ok' ? '✓' : '➜'}</button></div>`).join('') : '<p class="hw-vz">Tudo em dia por aqui ✨</p>'}</div><button class="hw-gvx">◀</button>`;
  st.appendChild(g); requestAnimationFrame(() => g.classList.add('on'));
  const fecha = () => { g.classList.remove('on'); setTimeout(() => g.remove(), 220); };
  g.querySelector('.hw-gvx').onclick = fecha;
  g.querySelectorAll('.hw-gva button').forEach(b => b.onclick = () => hwAbreGaveta(b.dataset.a));
  g.querySelectorAll('.hw-gi button').forEach(b => b.onclick = () => { const it = L[+b.dataset.i]; if (it[4] === 'ok') { it[3](); setTimeout(() => hwAbreGaveta(aba), 300); } else { fecha(); it[3](); } });
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { resumo: a => hwResumo(a), mor: () => hwMoradores(), forca: () => hwForca(), gaveta: a => hwAbreGaveta(a) }); }, 0);

// ícones novos do kit nos botões laterais (Eventos, Mercador, Correio)
function hwIcones() { const st = document.getElementById('setor'); if (!st) return;
  st.querySelectorAll('.s-ev').forEach(b => { const im = b.querySelector('img'); if (!im || im.dataset.hw) return;
    const n = b.classList.contains('s-mer') ? 'mercador' : b.classList.contains('s-cor') ? 'correio' : b.classList.contains('s-cx') ? '' : 'eventos'; if (n) { im.src = `img/hud/${n}.webp`; im.dataset.hw = 1; } }); }
// a gaveta só existe no mapa: some (e fecha) quando qualquer painel ou menu está aberto
const HW_OVS = '#predio,#painel-herois,#momento,#posto,#mapa,#ficha,#dossie,#dlg-wos,#micro,#grupo,#guia,#revela,#zerog,.hw-sh,.rv-cap,.cfg-ov,.xp-cena';
setInterval(() => { try { const st = document.getElementById('setor'); if (!st) return; const t = st.querySelector('.hw-gv-tab'), outro = [...document.querySelectorAll(HW_OVS)].some(e => e.offsetWidth > 0);
  if (t) t.style.display = outro || st.querySelector('.hw-gv') ? 'none' : '';
  if (outro) st.querySelectorAll('.hw-gv').forEach(g => g.remove()); } catch (e) { } }, 300);
// ---------- Primeira vitória (pacote 3) ----------
// Uma capivara entra na estufa logo no início. O jogador escolhe como conduzir (capim fresco), guia com calma e ela volta à lagoa.
// Depois, quando a Iara chega, ela leva o jogador direto à primeira exploração do domo lacrado.
function pv1() { return J.pv1 || null; }
const pvOcupado = () => [...document.querySelectorAll('#dlg-wos, #revela, #predio, .rv-cap, .hw-sh, #painel-herois, #momento')].some(e => e.offsetWidth > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0');
function pvChecar() {
  if (J.fase !== 'fim1' || !setorCtl || !setorCtl.intrusa) return;
  const M = J.mods || [];
  if (!J.pv1 && M.includes('estufa') && M.includes('alojamento') && nv('reator') >= 6 && ((J.stats || {}).turnos || 0) >= 1 && !(J.obras || []).length && !pvOcupado()) {
    J.pv1 = { st: 'estufa', t0: Date.now() }; salvaJ(); setorCtl.intrusa('entra');
    faixa('🦫 Uma capivara entrou pelo portão do viveiro!', 0);
    if (sfxLigado()) try { const c = sfxCtx(), t = c.currentTime; [0, .25, .5].forEach(d => tom(c, t + d, 880, .18, .06, 'square', 700)); } catch (e) { }
    const guia1 = () => guiaT('Toque na capivara quando ela chegar na estufa.', 'Ajudar a capivara a voltar à lagoa', null, () => painelCapivara());
    setTimeout(() => (J.herois || []).includes('damiao') ? dialogo('damiao', 'Deixaram o portão do viveiro aberto e uma capivara entrou! Ela está indo para a estufa atrás das folhas. Me ajuda a levar ela de volta, sem susto.', guia1) : guia1(), 1200);
  } else if (J.pv1 && !pvChecar.mapa && ['estufa', 'guia', 'portao'].includes(J.pv1.st)) { pvChecar.mapa = setorCtl; if (J.pv1.st === 'estufa') setorCtl.intrusa('estufa'); else { J.pv1.st = 'portao'; salvaJ(); setorCtl.portao('A', true); } }
  if (pvChecar.mapa && pvChecar.mapa !== setorCtl) pvChecar.mapa = null;
}
setInterval(() => { try { if (J) pvChecar(); } catch (e) { } }, 2500);

function painelCapivara(passo = 1) {
  if (!J.pv1 || J.pv1.st !== 'estufa') return;
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio'; ov.className = 'pw pv';
  const corpo = passo === 1 ? `<p class="pv-q">Como levar a capivara de volta sem assustá-la?</p>
      <div class="pv-ops">${[['capim', '🌿', 'Capim fresco'], ['barulho', '📢', 'Fazer barulho'], ['pao', '🥖', 'Oferecer pão']].map(([k, ic, t]) => `<button data-k="${k}"><i>${ic}</i><span>${t}</span></button>`).join('')}</div>`
    : `<p class="pv-q">Ande devagar na frente dela com o capim. <b>Segure o botão</b> até ela seguir você.</p>
      <div class="pw-bar pv-bar"><i style="width:0%;background-size:100% 100%"></i><span>🦫 Guiando…</span></div><button class="pw-bt verde pv-seg">Segure para guiar</button>`;
  ov.innerHTML = `<div class="pw-cx"><div class="pw-top"><b>Capivara na estufa</b><button class="pr-x pw-x" aria-label="Fechar">✕</button></div>
    <div class="pw-palco"><div class="pw-luz"></div><div class="pv-capi"></div>${(J.herois || []).includes('damiao') ? '<img class="pv-dam" src="img/heroi-damiao.webp?v=2" alt="">' : ''}</div>
    <div class="pw-corpo">${corpo}<p class="pv-dica">Capivaras são calmas, mas se assustam com barulho. Elas comem capim e plantas aquáticas.</p></div></div>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('.pw-x').onclick = () => ov.remove();
  ov.querySelectorAll('.pv-ops button').forEach(b => b.onclick = () => { const k = b.dataset.k;
    if (k === 'capim') { somClique(); painelCapivara(2); }
    else { b.classList.add('nao'); aviso(k === 'barulho' ? '😟 Assustada, ela pode se machucar e pisotear os canteiros.' : '😟 Pão faz mal para capivaras. Elas comem capim e plantas.'); } });
  const seg = ov.querySelector('.pv-seg');
  if (seg) { const bar = ov.querySelector('.pv-bar i'); let p = 0, tm = null;
    const sobe = () => { clearInterval(tm); tm = setInterval(() => { p = Math.min(100, p + 4); bar.style.width = p + '%'; if (p % 20 === 0) somClique(); if (p >= 100) { clearInterval(tm); fim(); } }, 90); };
    const solta = () => { clearInterval(tm); if (p < 100) tm = setInterval(() => { p = Math.max(0, p - 3); bar.style.width = p + '%'; if (!p) clearInterval(tm); }, 90); };
    seg.addEventListener('pointerdown', e => { e.preventDefault(); sobe(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => seg.addEventListener(ev, solta));
    const fim = () => { J.pv1.st = 'guia'; salvaJ(); ov.remove(); setorCtl && setorCtl.intrusa('guia'); faixa('🌿 A capivara segue o capim pelas ruas até o portão da lagoa…', 0);
      setTimeout(() => { if (J.pv1 && J.pv1.st === 'guia') pvIntrusa('lagoa'); }, 60000); }; }
}
function pvIntrusa(e) {
  if (e !== 'lagoa' || !J.pv1 || J.pv1.st !== 'guia') return;
  J.pv1.st = 'portao'; salvaJ(); setorCtl && setorCtl.portao('A', true);
  dialogo((J.herois || []).includes('damiao') ? 'damiao' : 'robo', 'Pronto, ela voltou para a lagoa pelo portão de acesso. Agora feche o portão! Se ele ficar aberto, outros bichos entram no distrito.', () =>
    guiaT('Toque no portão da lagoa para fechar.', 'Fechar o portão da lagoa', null, () => setorCtl && setorCtl.portao('A', true)));
}
function pvPortao(id) {
  if (!J.pv1 || J.pv1.st !== 'portao' || id !== 'A') return;
  J.pv1.st = 'ok'; conta('capivara1'); salvaJ(); setorCtl && setorCtl.portao('A', false);
  if (sfxLigado()) try { const c = sfxCtx(), t = c.currentTime; tom(c, t, 180, .25, .18, 'square', 90); tom(c, t + .12, 120, .3, .15, 'square', 70); } catch (e) { }
  faixa('🔒 Portão da lagoa fechado', 0);
  const r = { cristais: 15, polen: 10, metal: 5, madeira: 5 };
  setTimeout(() => celebraCapitulo('Capivara salva!', r, () => { daPremio(r); popForca(120);
    setTimeout(() => dialogo((J.herois || []).includes('damiao') ? 'damiao' : 'robo', 'Com calma e capim, todo bicho volta pra casa. E portão de acesso sempre fechado, combinado? Assim a fauna fica na reserva e a estufa fica inteira.', () => barraMissao()), 900); }, 'Primeira vitória'), 900);
}

// ---- Iara: primeira exploração guiada logo depois que ela chega
{ const ci = chegadaIara; chegadaIara = function () { const antes = J.iaraVem; ci(); if (!antes && J.iaraVem) J.pvIara = 'vem'; }; }
setInterval(() => { try { if (J && J.pvIara === 'vem' && (J.herois || []).includes('iara') && !pvOcupado()) { J.pvIara = 'convite'; salvaJ();
  dialogo('iara', 'Os três batedores que vieram na minha nave já estão prontos. Vamos espiar o portão do domo lacrado agora mesmo?', () => { painelExplorar('domo'); setTimeout(() => { const b = document.querySelector('.xp-ir'); if (b) b.classList.add('pv-aponta'); }, 400); }, 'neutra'); } } catch (e) { } }, 3000);
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { capi: p => painelCapivara(p), portao: id => pvPortao(id), pvj: () => J.pv1 }); }, 0);
// ---------- Pesquisa Tecnológica (kit do estúdio "pesquisa-tecnologica") ----------
// Três árvores sem batalha: Crescimento, Ecologia e Exploração. Uma pesquisa por vez, no Laboratório.
// Custa créditos de pesquisa (que o próprio laboratório produz) e metal; cada linha pede um nível maior do Laboratório.
// Os efeitos são aplicados nas regras com pq('id') (produção, obras, drones, prosperidade etc.).
function pq(id) { return !!(J.pesq && J.pesq.feitas && J.pesq.feitas.includes(id)); }
const PQ_ARVORES = [
  ['crescimento', 'Crescimento', [
    ['obras-rapidas', 'Obras rápidas', 'Obras dos prédios 10% mais rápidas.'],
    ['estufa-produtiva', 'Estufa produtiva', 'A estufa produz 15% mais biocompósito.'],
    ['oficina', 'Oficina afinada', 'A oficina produz 15% mais metal reciclado.'],
    ['reciclagem-metal', 'Reciclagem de metal', 'O reciclador do reator produz 15% mais.'],
    ['armazenamento', 'Armazenamento', 'A produção parada acumula até 10 h, em vez de 8 h.'],
    ['logistica', 'Logística', 'Os cargueiros trazem 15% mais carga das coletas.'],
    ['eficiencia-energia', 'Eficiência de energia', 'O laboratório rende 15% mais créditos de pesquisa.'],
    ['mais-vagas', 'Mais vagas', 'Beliches novos custam 20% menos.']]],
  ['ecologia', 'Ecologia', [
    ['mudas-fortes', 'Mudas fortes', 'Lagoa, viveiro e jardins crescem 25% mais rápido.'],
    ['polinizacao', 'Polinização', 'Todo pólen recebido vale 20% a mais.'],
    ['captacao-chuva', 'Captação de chuva', 'Quando chove, a estufa produz 20% a mais.'],
    ['regeneracao-solo', 'Regeneração do solo', '+2 de prosperidade no distrito.'],
    ['filtracao-agua', 'Filtração da água', '+2 de prosperidade no distrito.'],
    ['habitat-fauna', 'Habitat de fauna', '+2 de prosperidade: mais bichos aparecem.'],
    ['corredor-ecologico', 'Corredor ecológico', '+2 de prosperidade e fauna mais frequente.'],
    ['monitoramento-clima', 'Monitoramento do clima', 'Avisa a mudança do tempo 20 min antes.']]],
  ['exploracao', 'Exploração', [
    ['cartografia', 'Cartografia', 'Coletas fora do distrito 15% mais rápidas.'],
    ['drones-rapidos', 'Drones rápidos', 'Voos dos drones 15% mais curtos.'],
    ['treino-pilotos', 'Treino de pilotos', 'Cada turma da Escola forma 4 pilotos, em vez de 3.'],
    ['tanque-maior', 'Tanque maior', '+2 de combustível máximo no hangar.'],
    ['scanner-domo', 'Scanner do domo', 'O baú do domo rende 15% a mais.'],
    ['drone-cargueiro', 'Drone extra', '+1 drone no hangar.'],
    ['radio-longo-alcance', 'Rádio de longo alcance', '+1 sinal misterioso por dia (com a torre).'],
    ['baliza-resgate', 'Baliza de resgate', 'Prepara a baliza para os resgates na Terra (quando a rota abrir).']]]];
// posição na árvore (coluna 0–2, linha 0–4) e pré-requisitos, iguais nas três árvores
const PQ_POS = [[1, 0], [0, 1], [2, 1], [0, 2], [2, 2], [1, 3], [0, 4], [2, 4]];
const PQ_REQ = [[], [0], [0], [1], [2], [3, 4], [5], [5]];
const PQ_CUSTO = [{ cred: 60, metal: 0, min: 10, lab: 1 }, { cred: 150, metal: 5, min: 30, lab: 2 }, { cred: 300, metal: 10, min: 60, lab: 3 }, { cred: 500, metal: 20, min: 120, lab: 4 }, { cred: 800, metal: 30, min: 240, lab: 5 }];
function pqEst() { J.pesq = J.pesq || { feitas: [], em: null }; J.pesq.feitas = J.pesq.feitas || []; return J.pesq; }
function pqNo(id) { for (const [a, , L] of PQ_ARVORES) { const i = L.findIndex(x => x[0] === id); if (i >= 0) return { arv: a, i, id, nome: L[i][1], txt: L[i][2], req: PQ_REQ[i].map(k => L[k][0]), c: PQ_CUSTO[PQ_POS[i][1]] }; } return null; }
const pqMin = c => c.min * ((J.herois || []).includes('lia') ? .8 : 1);
function pqEstado(id) { const P = pqEst(), N = pqNo(id); if (P.feitas.includes(id)) return 'feita'; if (P.em && P.em.id === id) return 'andando';
  if (!N.req.every(r => P.feitas.includes(r))) return 'travada'; if (nv('laboratorio') < N.c.lab) return 'lab'; return 'livre'; }
const pqTempo = m => m < 60 ? Math.round(m) + ' min' : (m / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h';
const pqRest = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${String(m).padStart(2, '0')}min` : m ? `${m}min ${String(s % 60).padStart(2, '0')}s` : `${s}s`; };
function pqChecar() {
  const P = pqEst(); if (!P.em || Date.now() < P.em.fim) return false;
  const N = pqNo(P.em.id); P.feitas.push(P.em.id); P.em = null; conta('pesquisas'); salvaJ(); hud();
  try { somConquista(); } catch (e) { } faixa(`🔬 Pesquisa concluída: ${N.nome}`, 0);
  try { popForca(40 + 20 * PQ_POS[N.i][1]); } catch (e) { }
  return true;
}
setInterval(() => { try { if (J.fase === 'fim1' && pqChecar()) { const o = document.querySelector('.pq-ov'); if (o) o.pinta(); } } catch (e) { } }, 5000);
// previsão do tempo (Monitoramento do clima): mesma regra do clima, 20 min à frente
{ let avisado = 0; setInterval(() => { try { if (J.fase !== 'fim1' || !pq('monitoramento-clima') || typeof tempoAgora !== 'function') return;
  const i = Math.floor(Date.now() / (3 * 36e5)), prox = (i + 1) * 3 * 36e5; if (prox - Date.now() > 20 * 60e3 || avisado === i) return;
  const chuva = estacaoAgora()[2], r = ((Math.sin((i + 1) * 12.9898) * 43758.5453) % 1 + 1) % 1, tp = r < chuva * .08 ? 'chuva-forte' : r < chuva * .32 ? 'chuva' : r < chuva * .32 + .14 ? 'vento' : 'sol';   // mesma regra de tempoAgora(), no próximo bloco de 3 h
  avisado = i; if (tp !== tempoAgora()) faixa('📡 Previsão: ' + { sol: 'o tempo vai abrir em breve', vento: 'ventania chegando', chuva: 'chuva em 20 minutos', 'chuva-forte': 'chuva forte em 20 minutos' }[tp], 0); } catch (e) { } }, 30e3); }

function painelPesquisa(aba) {
  pqChecar(); document.querySelectorAll('.pq-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh pq-ov'; let sel = null;
  aba = aba || (pqEst().em ? pqNo(pqEst().em.id).arv : 'crescimento');
  const fecha = () => { clearInterval(ov.tk); ov.remove(); };
  ov.pinta = () => {
    const P = pqEst(), L = PQ_ARVORES.find(a => a[0] === aba)[2], M = J.mochila || {}, lab = nv('laboratorio'), em = P.em && pqNo(P.em.id);
    const feitas = L.filter(x => P.feitas.includes(x[0])).length;
    // conectores: cotovelo (desce, atravessa, desce); dourado quando os dois lados já foram pesquisados
    const X = c => 17 + c * 33, Y = r => 7 + r * 21.5;
    let svg = ''; L.forEach((x, i) => PQ_REQ[i].forEach(k => { const [c1, r1] = PQ_POS[k], [c2, r2] = PQ_POS[i], ym = (Y(r1) + Y(r2)) / 2, ok = P.feitas.includes(L[k][0]), ok2 = P.feitas.includes(x[0]);
      svg += `<path d="M${X(c1)} ${Y(r1)} V${ym} H${X(c2)} V${Y(r2)}" class="${ok && ok2 ? 'ou' : ok ? 'te' : ''}"/>`; }));
    const nos = L.map((x, i) => { const st = pqEstado(x[0]), [c, r] = PQ_POS[i], bor = st === 'feita' ? 'concluido' : st === 'livre' || st === 'andando' ? 'disponivel' : 'travado';
      return `<button class="pq-no pq-${st}${sel === x[0] ? ' sel' : ''}" data-id="${x[0]}" style="left:${X(c)}%;top:${Y(r)}%"><img class="pq-bor" src="img/pq/no-${bor}.webp" alt=""><img class="pq-ic" src="img/pq/ic/${aba}-${x[0]}.webp" alt="">${st === 'andando' ? '<i class="pq-rel">⏳</i>' : st === 'feita' ? '<i class="pq-ok">✓</i>' : st === 'travada' || st === 'lab' ? '<i class="pq-cad">🔒</i>' : ''}<span>${x[1]}</span></button>`; }).join('');
    let det = '';
    if (sel) { const N = pqNo(sel), st = pqEstado(sel), c = N.c, falta = J.cred < c.cred ? 'créditos' : (M.metal || 0) < c.metal ? 'metal' : '';
      const req = N.req.filter(r => !P.feitas.includes(r)).map(r => pqNo(r).nome);
      det = `<div class="pq-det"><img src="img/pq/ic/${aba}-${sel}.webp" alt=""><div class="pq-dt"><b>${N.nome}</b><p>${N.txt}</p>
        ${st === 'feita' ? '<em class="ok">✓ Pesquisado</em>' : st === 'andando' ? `<em>Pesquisando… ${pqRest(P.em.fim - Date.now())}</em>`
        : st === 'travada' ? `<em>Precisa antes: ${req.join(' e ')}</em>` : st === 'lab' ? `<em>Precisa do Laboratório nível ${c.lab}</em>`
        : `<div class="pq-custo"><span class="${J.cred < c.cred ? 'f' : ''}"><img src="img/ic/moeda.webp" alt="">${c.cred}</span>${c.metal ? `<span class="${(M.metal || 0) < c.metal ? 'f' : ''}"><img src="img/ic/metal.webp" alt="">${c.metal}</span>` : ''}<span>⏱ ${pqTempo(pqMin(c))}</span></div>
          <button class="btn pq-ir" ${P.em || falta ? 'disabled' : ''}>${P.em ? 'Laboratório ocupado' : falta ? 'Faltam ' + falta : 'Pesquisar'}</button>`}</div></div>`; }
    const barra = em ? (() => { const pc = Math.max(2, Math.min(100, 100 - (P.em.fim - Date.now()) / P.em.dur * 100)), acs = [['acel5', 5], ['acel15', 15], ['acel60', 60]].filter(([k]) => M[k]);
      return `<div class="pq-em"><img src="img/pq/ic/${em.arv}-${em.id}.webp" alt=""><div><b>${em.nome}</b><div class="pq-bar"><i style="width:${pc}%"></i><s>${pqRest(P.em.fim - Date.now())}</s></div></div>${acs.length ? `<button class="pq-acel" data-k="${acs[0][0]}" data-m="${acs[0][1]}">⏩ ${acs[0][1]} min <small>×${M[acs[0][0]]}</small></button>` : ''}</div>`; })()
      : `<div class="pq-em vazio">🔬 Laboratório livre: escolha uma pesquisa</div>`;
    ov.innerHTML = `<div class="pq-cx"><div class="pq-top"><b>Pesquisa</b><span class="pq-lab">Laboratório nv. ${lab} · <img src="img/ic/moeda.webp" alt="">${J.cred}</span><button class="pr-x pq-x" aria-label="Fechar">✕</button></div>
      ${barra}<div class="pq-abas">${PQ_ARVORES.map(([a, n, LL]) => `<button data-a="${a}" class="${a === aba ? 'on' : ''}">${n} <small>${LL.filter(x => P.feitas.includes(x[0])).length}/8</small></button>`).join('')}</div>
      <div class="pq-arv"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${svg}</svg>${nos}</div>${det}</div>`;
    ov.querySelector('.pq-x').onclick = fecha;
    ov.querySelectorAll('.pq-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; sel = null; ov.pinta(); });
    ov.querySelectorAll('.pq-no').forEach(b => b.onclick = () => { sel = sel === b.dataset.id ? null : b.dataset.id; ov.pinta(); });
    const ir = ov.querySelector('.pq-ir'); if (ir) ir.onclick = () => { const N = pqNo(sel), c = N.c, P2 = pqEst(); if (P2.em || pqEstado(sel) !== 'livre' || J.cred < c.cred || ((J.mochila || {}).metal || 0) < c.metal) return;
      J.cred -= c.cred; J.mochila.metal = (J.mochila.metal || 0) - c.metal; const dur = pqMin(c) * 60e3; P2.em = { id: sel, fim: Date.now() + dur, dur }; salvaJ(); hud();
      try { somConquista(); } catch (e) { } faixa(`🔬 Pesquisa iniciada: ${N.nome}`, 0); ov.pinta(); };
    const ac = ov.querySelector('.pq-acel'); if (ac) ac.onclick = () => { const P2 = pqEst(), k = ac.dataset.k; if (!P2.em || !(J.mochila[k] > 0)) return; J.mochila[k]--; P2.em.fim -= ac.dataset.m * 60e3; salvaJ(); if (!pqChecar()) ov.pinta(); else ov.pinta(); };
    ov.onclick = e => { if (e.target === ov) fecha(); };
  };
  document.getElementById('setor').appendChild(ov); ov.pinta();
  ov.tk = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(ov.tk); const e = ov.querySelector('.pq-bar s'), P = pqEst(); if (e && P.em) { e.textContent = pqRest(P.em.fim - Date.now()); ov.querySelector('.pq-bar i').style.width = Math.max(2, Math.min(100, 100 - (P.em.fim - Date.now()) / P.em.dur * 100)) + '%'; } }, 1000);
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.pesq = a => painelPesquisa(a); }, 0);
// ---------- Pólen Estelar, Mercador do Porto, Correio e barra de missão (navegação estilo WOS) ----------
const MERC_JANELA = 8 * 3600e3;
const MERC_POOL = [
  { id: 'a5', ic: '⏩', nome: '3× acelerador 5 min', preco: 60, ef: () => { J.mochila.acel5 = (J.mochila.acel5 || 0) + 3; } },
  { id: 'a15', ic: '⏩', nome: '2× acelerador 15 min', preco: 90, ef: () => { J.mochila.acel15 = (J.mochila.acel15 || 0) + 2; } },
  { id: 'a60', ic: '⏩', nome: 'Acelerador 1 hora', preco: 120, ef: () => { J.mochila.acel60 = (J.mochila.acel60 || 0) + 1; } },
  { id: 'a8h', ic: '⏩', nome: 'Acelerador 8 horas', preco: 640, ef: () => { J.mochila.acel60 = (J.mochila.acel60 || 0) + 8; } },
  { id: 'met', ic: '<img class="ic" src="img/ic/metal.webp" alt="">', nome: '15 de metal', preco: 80, ef: () => { J.mochila.metal = (J.mochila.metal || 0) + 15; } },
  { id: 'mad', ic: '<img class="ic" src="img/ic/madeira.webp" alt="">', nome: '15 de madeira', preco: 80, ef: () => { J.mochila.madeira = (J.mochila.madeira || 0) + 15; } },
  { id: 'rep', ic: '<img class="ic" src="img/ic/caixaferr.webp" alt="">', nome: '2 kits de reparo', preco: 100, ef: () => { J.mochila.reparo = (J.mochila.reparo || 0) + 2; } },
  { id: 'comb', ic: '<img class="ic" src="img/ic/combustivel.webp" alt="">', nome: '3 de combustível de drone', preco: 70, ef: () => { const E = expl(); E.comb = (E.comb || 0) + 3; } },
  { id: 'pista', ic: '<img class="ic" src="img/ic/pista.webp" alt="">', nome: '3 pistas de um herói', preco: 150, ef: () => { const hs = ['lia', 'tome', 'jaci', 'damiao', 'iara']; ganhaPista(hs[Math.floor(Math.random() * hs.length)], 3); } },
  { id: 'cred', ic: '<img class="ic" src="img/ic/moeda.webp" alt="">', nome: '100 créditos', preco: 75, ef: () => { J.cred += 100; } },
  { id: 'muda', ic: '<img class="ic" src="img/ic/semente.webp" alt="">', nome: 'Caixa de mudas nativas', preco: 110, ef: () => { J.mochila.metal = (J.mochila.metal || 0) + 4; J.mochila.madeira = (J.mochila.madeira || 0) + 10; } }
];
function sorteia(seed) { let x = (seed * 48271) % 2147483647 || 7; for (let k = 0; k < 5; k++) x = x * 16807 % 2147483647; return () => (x = x * 16807 % 2147483647) / 2147483647; }
function merc() {
  const jan = Math.floor(Date.now() / MERC_JANELA);
  if (!J.merc || J.merc.jan !== jan) J.merc = { jan, giro: 0, itens: null };
  if (!J.merc.itens) {
    const r = sorteia(jan * 31 + J.merc.giro * 977 + 13), pool = MERC_POOL.slice(), out = [];
    while (out.length < 9) { const it = pool.length ? pool.splice(Math.floor(r() * pool.length), 1)[0] : MERC_POOL[Math.floor(r() * MERC_POOL.length)];
      const d = [0, 0, 0, 0, 0, 10, 0, 20, 0, 50][(jan * 7 + out.length * 3 + J.merc.giro * 5) % 10]; out.push({ id: it.id, d, ok: false }); }
    J.merc.itens = out; salvaJ();
  }
  return J.merc;
}
function mercador() {
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'merc';
  document.getElementById('setor').appendChild(ov);
  let tm = null;
  const pinta = () => {
    const M = merc(), resta = (M.jan + 1) * MERC_JANELA - Date.now(), custo = 10 * (M.giro + 1);
    ov.innerHTML = `<div class="ph-tit">⚓ Mercador do Porto</div>
      <div class="mc-top"><span class="mc-s">${POLEN}<b>${J.polen || 0}</b></span><span class="mc-s">${CRISTAL}<b>${J.cristais || 0}</b></span></div>
      <p class="ph-txt">Cargueiros que atracam no porto trazem itens raros, pagos com <b>pólen estelar</b>. A carga muda a cada 8 horas.</p>
      <div class="mc-rel"><span>🔄 Nova carga em <b class="mc-t">${fmtResta(resta)}</b></span><button class="btn mc-gira">Trocar agora · ${CRISTAL} ${custo}</button></div>
      <div class="mc-g">${M.itens.map((x, i) => { const it = MERC_POOL.find(p => p.id === x.id), pr = Math.round(it.preco * (1 - x.d / 100));
        return `<div class="mc-i${x.ok ? ' ok' : ''}">${x.d ? `<em>-${x.d}%</em>` : ''}<i>${it.ic}</i><b>${it.nome}</b><small>${x.ok ? 'Esgotado' : 'Restante: 1'}</small><button data-i="${i}" ${x.ok ? 'disabled' : ''}>${POLEN} ${pr}</button></div>`; }).join('')}</div>
      <button class="btn claro">Fechar</button>`;
    ov.querySelector('.btn.claro').onclick = () => { clearInterval(tm); ov.remove(); };
    ov.querySelector('.mc-gira').onclick = () => { if ((J.cristais || 0) < custo) { aviso('Faltam cristais para trocar a carga agora.'); return; } J.cristais -= custo; M.giro++; M.itens = null; salvaJ(); somConquista(); pinta(); necessidades(); };
    ov.querySelectorAll('.mc-i button').forEach(b => b.onclick = () => {
      const x = M.itens[+b.dataset.i], it = MERC_POOL.find(p => p.id === x.id), pr = Math.round(it.preco * (1 - x.d / 100));
      if ((J.polen || 0) < pr) { b.textContent = 'Falta pólen'; setTimeout(pinta, 1200); return; }
      J.mochila = J.mochila || {}; J.polen -= pr; it.ef(); x.ok = true; conta('merc'); salvaJ(); hud(); somConquista(); pinta(); necessidades();
    });
  };
  pinta(); tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); const M = merc(); const t = ov.querySelector('.mc-t'); if (!M.itens || !t) return pinta(); t.textContent = fmtResta((M.jan + 1) * MERC_JANELA - Date.now()); }, 1000);
}
const txtSimples = r => Object.entries(r).map(([k, v]) => `+${v} ${({ cred: 'créditos', cristais: 'cristais', polen: 'pólen estelar', metal: 'metal', madeira: 'madeira', reparo: 'kits de reparo', acel5: '⏩5min', acel15: '⏩15min', acel60: '⏩1h' })[k] || k}`).join(', ');
function correio(aba, tit, txt, premio) {
  J.correio = J.correio || [];
  J.correio.unshift({ id: Date.now() + Math.random(), aba, tit, txt, premio: premio || null, t: Date.now(), lido: false, pego: false });
  J.correio = J.correio.slice(0, 60); pontoCorreio();
}
function pontoCorreio() { const b = document.querySelector('#setor .s-cor'); if (b) b.classList.toggle('tem', (J.correio || []).some(m => !m.lido || (m.premio && !m.pego))); }
function painelCorreio(aba = 'sistema') {
  if (!J.correioOk) { J.correioOk = true; correio('sistema', 'Boas-vindas da Comandante', 'Líder, o distrito agora é seu. Aqui chegam os avisos do Comando Central e os relatórios do distrito. Para começar, um pouco de pólen estelar para o Mercador do Porto.', { polen: 30, cristais: 5 }); salvaJ(); }
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev cor';
  document.getElementById('setor').appendChild(ov);
  const data = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const pinta = () => {
    const L = (J.correio || []).filter(m => m.aba === aba), nao = a => (J.correio || []).some(m => m.aba === a && (!m.lido || (m.premio && !m.pego)));
    ov.innerHTML = `<div class="ph-tit">✉️ Correio</div>
      <div class="ev-abas cor-abas">${[['sistema', 'Sistema'], ['relatorios', 'Relatórios'], ['alianca', 'Aliança']].map(([k, n]) => `<button data-a="${k}" class="${aba === k ? 'on' : ''}${nao(k) ? ' dot' : ''}">${n}</button>`).join('')}</div>
      <div class="cor-l">${aba === 'alianca' ? (J.alianca ? '<p class="ph-txt">Nenhuma mensagem da aliança ainda.</p>' : '<p class="ph-txt">🔒 Entre ou crie uma aliança (Reator 7).</p>') : L.length ? L.map(m => `<div class="cor-i${m.lido ? ' lido' : ''}" data-id="${m.id}"><i>${m.aba === 'sistema' ? '<img src="img/comandante-neutra.webp" alt="">' : '<img src="img/ic/antena.webp" alt="">'}</i><div><b>${m.tit}</b><span>${m.txt}</span><small>${data(m.t)}</small></div>${m.premio ? `<button ${m.pego ? 'disabled' : ''}>${m.pego ? '✓' : '🎁'}</button>` : ''}${!m.lido ? '<u></u>' : ''}</div>`).join('') : '<p class="ph-txt">Nenhuma mensagem por aqui.</p>'}</div>
      <div class="cor-pe"><button class="btn claro cor-del">🗑️ Excluir lidas</button><button class="btn cor-tudo">📬 Ler e resgatar tudo</button></div>
      <button class="btn claro cor-x">Fechar</button>`;
    ov.querySelectorAll('.cor-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    ov.querySelectorAll('.cor-i').forEach(el => el.onclick = e => { const m = J.correio.find(x => String(x.id) === el.dataset.id); m.lido = true;
      if (m.premio && !m.pego) { m.pego = true; daPremio(m.premio); aviso('🎁 ' + txtSimples(m.premio)); } el.classList.toggle('aberto'); salvaJ(); pontoCorreio(); if (!el.classList.contains('aberto')) pinta(); necessidades(); });
    ov.querySelector('.cor-tudo').onclick = () => { const tot = {}; (J.correio || []).filter(m => m.aba === aba).forEach(m => { m.lido = true; if (m.premio && !m.pego) { m.pego = true; for (const k in m.premio) tot[k] = (tot[k] || 0) + m.premio[k]; } });
      if (Object.keys(tot).length) { daPremio(tot); aviso('🎁 ' + txtSimples(tot)); } salvaJ(); pontoCorreio(); pinta(); necessidades(); };
    ov.querySelector('.cor-del').onclick = () => { J.correio = (J.correio || []).filter(m => m.aba !== aba || !m.lido || (m.premio && !m.pego)); salvaJ(); pinta(); };
    ov.querySelector('.cor-x').onclick = () => { ov.remove(); pontoCorreio(); };
  };
  pinta();
}
function premioConta() {   // presente por conectar a conta (uma vez)
  const N = window.PVNuvem; if (!N || !N.conta || J.contaPremio) return;
  if (!N.conta().anonima) { J.contaPremio = true; correio('sistema', 'Conta conectada! 🎉', 'Agora o seu distrito está salvo com o seu e-mail e você pode jogar em qualquer aparelho. Um presente da Comandante por isso!', { polen: 50, cristais: 20 }); salvaJ(); pontoCorreio(); aviso('🎁 Conta conectada! Seu presente está no Correio.'); }
}
// ---------- atualizar o jogo (quem joga pelo ícone da tela de início não tem botão de recarregar) ----------
const VERSAO = (document.querySelector('script[src*="treino.js"]') || {}).src || '';
async function temVersaoNova() { try { const h = await (await fetch('play.html?t=' + Date.now(), { cache: 'no-store' })).text(); const m = h.match(/js\/treino\.js\?v=\d+/); return m && !VERSAO.includes(m[0]); } catch (e) { return false; } }
function avisaVersao() { temVersaoNova().then(n => { if (!n || document.querySelector('.s-nova')) return; const b = document.createElement('button'); b.className = 's-nova'; b.innerHTML = '✨ Versão nova do jogo! Toque para atualizar'; b.onclick = () => location.reload(); (document.getElementById('setor') || app).appendChild(b); }); }
setInterval(avisaVersao, 5 * 60e3); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') avisaVersao(); });
const mercLib = () => J.mercVisto || (J.cap && J.cap.i >= 1) || (J.nivel || 1) >= 3;   // o Mercador abre no capítulo 3
function liberaMercador() {
  const st = document.getElementById('setor'); if (!st || st.querySelector('.s-mer') || !mercLib()) return;
  const b = document.createElement('button'); b.className = 's-ev s-mer nova'; b.innerHTML = '<img src="img/ic/polen.webp" alt=""><span>Mercador</span>'; b.onclick = () => { b.classList.remove('nova'); mercador(); };
  st.appendChild(b); if (!J.mercVisto) { J.mercVisto = true; salvaJ(); faixa('⚓ Novo: Mercador do Porto!', 0); }
}
function laterais(ov) {
  const mk = (cls, ic, nome, fn) => { const b = document.createElement('button'); b.className = 's-ev ' + cls; b.innerHTML = `<img src="${ic}" alt=""><span>${nome}</span>`; b.onclick = fn; ov.appendChild(b); return b; };
  if (mercLib()) mk('s-mer', 'img/ic/polen.webp', 'Mercador', mercador); premioConta(); setTimeout(premioConta, 4000); avisaVersao();
  mk('s-cor', 'img/ic/antena.webp', 'Correio', () => painelCorreio());
  const bm = document.createElement('button'); bm.className = 's-mis'; ov.appendChild(bm);
  if (!J.correioOk) pontoCorreio(), setTimeout(() => { const b = ov.querySelector('.s-cor'); if (b) b.classList.add('tem'); }, 100);
}
function barraMissao() {
  liberaMercador(); liberaCaixa(); if (J.cap && J.cap.i >= 2 && !J.iaraVem) chegadaIara();
  const b = document.querySelector('#setor .s-mis'); if (!b) return;
  if (capAtivo()) { const C = cap(), K = CAPS[C.i], pr = K.m.findIndex((m, i) => !C.pegos.includes(i) && m.v() >= m.meta), tudo = C.pegos.length === K.m.length;
    b.style.display = '';
    if (pr >= 0 || tudo) { b.className = 's-mis pronto'; b.innerHTML = `<i>📜</i><span><small>Cap. ${C.i + 2} · ${K.tit}</small>${tudo ? 'Capítulo completo! Pegue o prêmio' : '✓ ' + K.m[pr].t}</span>`; b.onclick = painelCap; return; }
    const k = K.m.findIndex((m, i) => !C.pegos.includes(i)), m = K.m[k], v = Math.min(m.v(), m.meta);
    b.className = 's-mis'; b.innerHTML = `<i>📜</i><span><small>Cap. ${C.i + 2} · ${K.tit}</small>${m.t}${m.meta > 1 ? ` (${v}/${m.meta})` : ''}</span>`; b.onclick = e => e.target.closest('i') ? painelCap() : m.ir(); return; }
  const nov = J.novato || [], D = diario();
  if (temPremio()) { b.innerHTML = '<i>🎁</i><span>Prêmio pronto! Toque para pegar</span>'; b.className = 's-mis pronto'; b.onclick = () => painelEventos(); return; }
  let i = NOVATO.findIndex((m, k) => !nov.includes(k) && m.v() < m.meta), m = NOVATO[i], txt, ir;
  if (m) { txt = `${m.t} (${Math.min(m.v(), m.meta)}/${m.meta})`; ir = m.ir; }
  else { const d = DIARIAS.find(x => !D.pegos.includes(x.k) && (D[x.k] || 0) < x.meta); if (d) { txt = `${d.t} (${D[d.k] || 0}/${d.meta})`; ir = d.k; } }
  if (!txt) { b.style.display = 'none'; return; }
  b.style.display = ''; b.className = 's-mis'; b.innerHTML = `<i>📜</i><span>${txt}</span>`; b.onclick = () => IR[ir] && IR[ir]();
}

})();
