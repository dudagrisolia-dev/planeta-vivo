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

