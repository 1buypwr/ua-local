/* Skin 1.0.1 · автономне оформлення Lampa / Siaivo · 1buypwr */
(function (w, d) {
'use strict';
if(w.__uaSkinV1)return;
var app=w.__uaSkinV1={version:'1.0.1'}, L=w.Lampa, attempts=0, ready=false;
var key='ua_skin_', config={}, defaults={}, choices={}, accent={mint:'#a2f4ce',amber:'#f5d383',ice:'#9cd6ff',rose:'#ffb3bc',white:'#ffffff'};
var lastFull=null, home=null, online=null, pendingStart=null, refreshTimer=0, paintTimer=0;
var markup=
".sk-home,.sk-detail,.sk-online-head{position:relative;isolation:isolate;box-sizing:border-box;color:#f6faf9;--sk-dim:#b7c7c9;--sk-dark:#0b141b}\n" +
".sk-home *,.sk-online-head *,.sk-badges,.sk-detail-art{box-sizing:border-box}\n" +
".sk-home [hidden],.sk-online [hidden],.sk-source-note:empty,.sk-more:empty,.sk-badges:empty{display:none!important}\n" +
".sk-home{margin:.35em 1.55em 1.45em}\n" +
".sk-hero{height:clamp(20em,48vh,32em);min-height:21em;background:linear-gradient(118deg,#0b141b 25%,#193639);overflow:hidden;border-radius:1.35em;display:flex;align-items:center;border:1px solid #ffffff17}\n" +
".sk-hero-bg,.sk-background,.sk-detail-art,.sk-hero:after,.sk-detail-art:after,.sk-online-head:after{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;left:0;top:0}\n" +
".sk-background{object-fit:cover;object-position:66% 37%;border:0}\n" +
".sk-hero-bg{left:20%;width:80%}\n" +
".sk-hero:after,.sk-detail-art:after,.sk-online-head:after{content:\"\";background:linear-gradient(90deg,#0b141b 20%,rgba(11,20,27,.85) 36%,rgba(9,15,21,.04) 80%),linear-gradient(0deg,rgba(6,12,17,.88),transparent 52%);z-index:0}\n" +
".sk-copy,.sk-arrows,.sk-ticks,.sk-online-copy{position:relative;z-index:1}\n" +
".sk-copy{padding:1.45em 3.2%;width:62%}\n" +
".sk-kicker,.sk-rail-title,.sk-number,.sk-quality,.sk-rate,.sk-index{font-weight:700}\n" +
".sk-kicker{display:flex;align-items:center;font-size:.81em;line-height:1.5;letter-spacing:.14em;color:var(--sk-a);text-transform:uppercase}\n" +
".sk-kicker:before{content:\"\";background:currentColor;width:1.9em;height:.2em;border-radius:1em;margin-right:.8em}\n" +
".sk-heading{font-size:3.05em;letter-spacing:-.035em;font-weight:750;line-height:1.04;margin:.32em 0 .3em;max-width:100%;overflow-wrap:anywhere}\n" +
".sk-heading,.sk-story,.sk-cast{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}\n" +
".sk-logo{display:none}\n" +
".sk-mark .sk-logo{display:block;width:auto;height:auto;max-width:92%;max-height:1.95em;object-fit:contain;object-position:left;filter:drop-shadow(0 .04em .12em #0008)}\n" +
".sk-facts,.sk-badges,.sk-actions,.sk-arrows,.sk-more,.sk-btn,.sk-ticks,.sk-brands{display:flex;align-items:center}\n" +
".sk-facts,.sk-badges{font-size:1em;font-weight:500;color:#e0ebed;flex-wrap:wrap}\n" +
".sk-facts>span,.sk-badges>span{margin-right:.78em;line-height:1.4}\n" +
".sk-facts>span:last-child,.sk-badges>span:last-child{margin-right:0}\n" +
".sk-rate,.sk-year,.sk-quality{font-variant-numeric:tabular-nums;white-space:nowrap}\n" +
".sk-good,.sk-q4K{color:var(--sk-a)}.sk-poor,.sk-qTS{color:#ff9f94}.sk-mid{color:#ffd67b}.sk-qFHD,.sk-qHD{color:#b3daff}\n" +
".sk-quality{font-size:.85em;padding:0 .36em;border:1px solid currentColor;border-radius:.32em}\n" +
".sk-story{font-size:var(--sk-font);line-height:1.43;color:#dee7e9;margin-top:.7em;max-width:42em;text-shadow:0 1px 5px #0007}\n" +
".sk-cast,.sk-source-note{font-size:.92em;line-height:1.35;color:var(--sk-dim);margin-top:.52em;white-space:nowrap;text-overflow:ellipsis;display:block;overflow:hidden}\n" +
".sk-actions,.sk-more{flex-wrap:wrap;margin-top:.8em}\n" +
".sk-btn{border-radius:2em;padding:0 1.25em;color:#fff;background:rgba(31,45,55,.9);box-shadow:inset 0 0 0 1px #ffffff28;justify-content:center;min-height:2.85em;min-width:2.85em;margin:.2em .58em .2em 0;font-size:1em;cursor:pointer;white-space:nowrap;flex-shrink:0;font-weight:600}\n" +
".sk-btn>*{pointer-events:none}\n" +
".sk-btn svg{width:1.25em;height:1.25em;display:block}\n" +
".sk-btn[aria-pressed=true]{color:var(--sk-a)}\n" +
".sk-btn.sk-ico{padding:0}\n" +
".sk-btn.sk-main{background:var(--sk-a);color:#081b1b}\n" +
".sk-main svg{margin-right:.58em}\n" +
".sk-btn.focus,.sk-btn:focus-visible,.sk-detail .full-start__button.focus,.sk-online .ual-tile.focus,.sk-online .online-prestige.focus,.sk-online .uakino-online__item.focus,.sk-detail .ual-filter.focus{box-shadow:0 0 0 .12em #0e1820,0 0 0 .32em var(--sk-a)!important;outline:0}\n" +
".sk-btn.focus{background:#f3fff9;color:#09171d}\n" +
"@media(hover:hover){.sk-btn:hover{background:white;color:#0d1719}}\n" +
".sk-arrows{position:absolute;right:2.3%;bottom:1.5em;font-size:.9em}\n" +
".sk-arrows .sk-btn svg{pointer-events:none}.sk-arrows .sk-btn{cursor:pointer;background:#09141dc9;margin:0 .25em}\n" +
".sk-arrows .sk-btn.focus{background:var(--sk-a);color:#101516}\n" +
".sk-index{padding:0 .62em;font-size:.95em;text-shadow:0 1px 4px #000}\n" +
".sk-ticks{position:absolute;left:3.2%;bottom:.94em;width:40%}\n" +
".sk-ticks i{height:.19em;width:1.55em;margin-right:.36em;background:#ffffff48;border-radius:.4em}\n" +
".sk-ticks .sk-on{background:var(--sk-a);width:3.1em}\n" +
".sk-rail-title{font-size:1.25em;letter-spacing:-.02em;margin-bottom:.26em}\n" +
".sk-brands{position:relative;overflow:auto;padding:.45em;scrollbar-width:none;margin:0 -.45em}\n" +
".sk-brands::-webkit-scrollbar{display:none}\n" +
".sk-btn.sk-brand{height:4.28em;width:calc((100% - 4.2em)/7);min-width:7.3em;margin:0 .7em 0 0;overflow:hidden;border-radius:.82em;background:linear-gradient(125deg,#243640,#111c24);font-size:1.09em;letter-spacing:-.02em;padding:0 .5em;font-weight:750}\n" +
".sk-brand span{overflow:hidden;text-overflow:ellipsis}\n" +
".sk-btn.sk-brand:last-child{margin-right:0}\n" +
".sk-brand[data-station=\"8\"]{color:#ff6573;background:linear-gradient(125deg,#441b28,#16161e);text-transform:uppercase;letter-spacing:.035em}\n" +
".sk-brand[data-station=\"9\"]{background:linear-gradient(135deg,#0e4665,#0c2134);color:#91ddff}\n" +
".sk-brand[data-station=\"337\"]{background:linear-gradient(130deg,#124550,#141d3f)}\n" +
".sk-brand[data-station=\"1899\"]{background:linear-gradient(135deg,#3c2965,#201d3f)}\n" +
".sk-brand[data-station=\"350\"]{background:linear-gradient(130deg,#363a3f,#101319)}\n" +
".sk-brand[data-station=\"210\"]{color:#8deddd;text-transform:uppercase}\n" +
".sk-brand[data-station=\"283\"]{background:linear-gradient(130deg,#542e21,#201d1d);color:#ffb080}\n" +
".sk-card .card__title{font-size:1.09em;line-height:1.22;font-weight:600;-webkit-line-clamp:2;max-height:2.44em}\n" +
".sk-card .card__view{margin-bottom:.68em}\n" +
".sk-card .card__age,.sk-has-rating .card__vote,.sk-has-quality .card__quality,.sk-episode.card--tv .card__type{display:none}\n" +
".sk-card .card__img,.sk-cover{border-radius:.85em}\n" +
".sk-card.focus .card__view:after{border-color:var(--sk-a)!important}\n" +
".sk-card.focus .card__title{color:var(--sk-a)}\n" +
".sk-badges{font-size:.88em;margin-top:.45em}\n" +
".sk-genres{color:#bfccd1;font-size:.86em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;margin-top:.18em}\n" +
".sk-number{position:absolute;top:.58em;left:.58em;padding:.32em .52em;border-radius:.45em;font-size:.81em;background:#08131be8;color:#fff;pointer-events:none}\n" +
".sk-cover{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;pointer-events:none}\n" +
".sk-cover~.card__marker,.sk-card .card__marker,.sk-card .card__icons,.sk-card .card__type,.sk-card .card__vote,.sk-card .card__quality{z-index:1}\n" +
".sk-noir:not(.focus):not(:hover) .card__img,.sk-noir:not(.focus):not(:hover) .sk-cover,.sk-grey:not(.focus):not(:hover) .sk-badges,.sk-mono:not(.sk-lit):not(:hover) .sk-background{filter:grayscale(1)}\n" +
".sk-detail{font-size:var(--sk-scale);padding:1.4em 2em calc(2.2em + var(--sk-lift))!important;overflow:visible}\n" +
".sk-detail .full-start-new__body,.sk-detail .full-start__body{position:relative;z-index:0}.sk-detail-art{z-index:-1;overflow:hidden;border-radius:1.24em;pointer-events:none}\n" +
".sk-detail-art:after{background:linear-gradient(90deg,#061017eb 0%,#08151ed9 26%,#0711194d 90%),linear-gradient(0deg,rgba(8,15,20,.94),transparent 75%)}\n" +
".sk-detail .full-start-new__body{align-items:center}\n" +
".sk-detail .full-start-new__left{width:14.6em;margin-right:2.3em}\n" +
".sk-detail .full-start-new__right,.sk-detail .full-start__right{min-width:0}\n" +
".sk-detail .full-start-new__poster{box-shadow:0 .6em 2em #0005;border-radius:1em}\n" +
".sk-detail .full-start-new__title,.sk-detail .full-start__title{font-size:3em;line-height:1.12;-webkit-line-clamp:2;max-height:2.3em}\n" +
".sk-title-wrap .sk-heading:not(.sk-mark){display:none}\n" +
".sk-title-wrap:not(.sk-show){display:none}\n" +
".sk-title-wrap.sk-show+.full-start-new__title,.sk-title-wrap.sk-show+.full-start__title{display:none}\n" +
".sk-detail .full-start-new__details,.sk-detail .full-start-new__rate-line{margin-top:.6em;margin-bottom:.45em;flex-wrap:wrap}\n" +
".sk-detail .full-start-new__head{color:var(--sk-a);font-weight:600}\n" +
".sk-detail .full-start-new__buttons,.sk-detail .full-start__buttons{display:flex;align-items:center;flex-wrap:wrap;overflow:visible}\n" +
".sk-detail .full-start__button{border-radius:1.7em;margin-top:.25em;margin-bottom:.25em}\n" +
".sk-detail .sk-info{font-size:1em;min-height:2.75em;min-width:2.75em;margin-left:.7em}\n" +
".sk-detail .sync12-line{color:var(--sk-a)!important}\n" +
".sk-detail .ual-card{position:relative;margin-top:.8em}\n" +
".sk-detail .ual-filter[aria-pressed=true],.sk-online .ual-filter[aria-pressed=true]{box-shadow:0 0 0 .13em var(--sk-a)!important}\n" +
".sk-synopsis{margin-bottom:.75em;max-width:50em}\n" +
".sk-description{line-height:1.56;white-space:pre-wrap;overflow-wrap:anywhere}\n" +
".sk-detail-q{margin-left:.8em}\n" +
".sk-online-head{padding:1em 1.45em;margin:0 .42em 1.2em;border-radius:1em;position:relative;overflow:hidden;background:#0c1c24;isolation:isolate;box-sizing:border-box}\n" +
".sk-online-head.sk-with-image{min-height:14em;display:flex;align-items:center}\n" +
".sk-online-head .sk-heading{font-size:2.15em}\n" +
".sk-online-head .sk-online-copy{width:100%;max-width:100%;box-sizing:border-box}\n" +
".sk-online-head.sk-fade:after{box-shadow:inset 0 0 2em 1em rgba(4,10,15,.5)}\n" +
".sk-online[data-sk-view=\"local\"] .sk-online-head{min-height:0;padding:.75em 1.2em}\n" +
".sk-online[data-sk-view=\"local\"] .sk-heading{display:none}\n" +
".sk-online .sk-actions,.sk-online .sk-more{margin-top:.42em}\n" +
".sk-online .sk-btn{font-size:.9em;min-height:2.55em;max-width:96%;overflow:hidden}\n" +
".sk-online .sk-btn span{max-width:100%;overflow:hidden;text-overflow:ellipsis}\n" +
".sk-total{height:.24em;background:#ffffff32;width:24em;max-width:88%;border-radius:2em;overflow:hidden;margin:.72em 0}\n" +
".sk-total div,.sk-online .ual-meter>div{background:var(--sk-a)!important;height:100%}\n" +
".sk-online.sk-wide .explorer__info{display:none}\n" +
".sk-online.sk-wide .explorer__files{width:100%;padding-left:0}\n" +
".sk-online.sk-wide .sk-with-image{min-height:min(38vh,23em)}\n" +
".sk-online.sk-wide[data-sk-view=\"local\"] .sk-with-image{min-height:0}\n" +
".sk-online .online-prestige,.sk-online .ual-tile,.sk-online .uakino-online__item{border-radius:.8em;background-color:#17262f;color:#f5fcfa;box-sizing:border-box}\n" +
".sk-online[data-sk-layout=\"grid\"] .sk-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:1em;padding:.4em}\n" +
".sk-online .sk-grid>*:not(.sk-row){grid-column:1/-1}\n" +
".sk-online .sk-grid>.sk-row{width:100%!important;min-width:0;margin:0!important;flex-direction:column;align-items:stretch;overflow:hidden}\n" +
".sk-online .sk-grid .online-prestige__img{width:100%;margin:0;max-width:none}\n" +
".sk-online .sk-grid .online-prestige__body{width:auto;padding:.8em}\n" +
".sk-online[data-sk-layout=\"list\"] .ual-tile{width:98.4%!important;display:flex;align-items:center}\n" +
".sk-online[data-sk-layout=\"list\"] .ual-row{width:28%;flex-shrink:0}\n" +
".sk-online[data-sk-layout=\"list\"] .ual-caption{height:auto}\n" +
".sk-online[data-sk-layout=\"list\"] .uakino-online__item{width:100%!important;grid-column:1/-1}\n" +
".sk-online .ual-tile.focus,.sk-online .online-prestige.focus,.sk-online .uakino-online__item.focus{background-color:#183645;color:#fff}\n" +
"@media(min-width:1550px){.sk-copy{width:57%}}\n" +
"@media(max-width:1000px){.sk-btn.sk-brand{min-width:8.5em}.sk-hero{height:24em}.sk-copy{width:71%}.sk-online[data-sk-layout=\"grid\"] .sk-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}\n" +
"@media(max-width:760px){.sk-hero{height:23em}.sk-heading{font-size:2.3em}.sk-copy{width:78%}.sk-arrows{font-size:.8em}.sk-online[data-sk-layout=\"grid\"] .sk-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.sk-detail .full-start-new__left{display:none}.sk-detail .full-start-new__right{padding:0;margin:0;overflow:visible}.sk-detail .full-start-new__title{font-size:2.25em}.sk-detail{padding:1em 1.35em!important}}\n" +
"@media(max-width:600px),(orientation:portrait){.sk-home{margin:.45em 1em 1.1em}.sk-hero{height:32em;min-height:26em;align-items:flex-end}.sk-hero-bg{left:0;width:100%}.sk-background{object-position:58% 20%}.sk-hero:after{background:linear-gradient(0deg,#0b141b 23%,#0b141bc4 58%,transparent)}.sk-copy{width:100%;padding:1.4em 1.2em 4.6em}.sk-actions{font-size:.92em}.sk-arrows{bottom:1em;right:1em}.sk-ticks{bottom:2.1em;left:1.3em;width:35%}.sk-story{font-size:.96em}.sk-online .sk-kicker{letter-spacing:.06em}.sk-heading{font-size:2em}.sk-online .sk-facts{font-size:.9em}.sk-facts{font-size:.89em}.sk-online .sk-grid .online-prestige__body{padding:.4em}.sk-online .sk-grid .online-prestige__title{overflow-wrap:anywhere}.sk-card .sk-badges{font-size:.82em}}\n" +
"@media(max-height:540px) and (orientation:landscape){.sk-hero{height:18em;min-height:18em}.sk-copy .sk-story{display:none}.sk-heading{font-size:2.35em}.sk-hero .sk-actions{font-size:.9em}}\n" +
".sk-btn.sk-ico{width:2.85em}\n" +
".sk-detail .sk-info.sk-ico{width:2.75em}\n" +
".sk-detail .full-start-new__buttons .ual-full-search span{display:inline!important}\n" +
".sk-detail .full-start-new__buttons .ual-full-search{background:var(--sk-a);color:#08191c}\n" +
".sk-online .sk-actions .sk-btn[hidden]{display:none!important}\n" +
"@media(max-width:600px){.sk-detail .full-start-new__buttons .full-start__button{margin-right:.44em;font-size:.92em}.sk-detail .sk-info{margin-left:0}}\n" +
".sk-detail{padding:.6em 1.65em 1.5em!important}\n" +
".sk-detail .full-start-new__body,.sk-scene{position:relative;isolation:isolate;box-sizing:border-box;overflow:hidden;border-radius:1.2em;background:#090b11;box-shadow:0 0 0 1px #ffffff10;display:flex;align-items:flex-end;min-height:45vh;padding:1.5em 1.8em}\n" +
".sk-detail .full-start-new__left{display:none}\n" +
".sk-detail .full-start-new__right{position:relative;padding:0;margin:0;max-width:100%;overflow:visible}\n" +
".sk-detail .full-start-new__head{font-size:.91em}\n" +
".sk-detail .full-start-new__title{font-size:2.5em;letter-spacing:-.035em;font-weight:750;margin:.2em 0}\n" +
".sk-detail .full-start-new__details{font-size:.94em;color:#dee0e5}\n" +
".sk-detail .full-start-new__rate-line{font-size:.92em}\n" +
".sk-detail .full-start__button{font-size:.95em}\n" +
".sk-detail-art:after,.sk-scene:after{content:\"\";position:absolute;inset:0;top:0;left:0;width:100%;height:100%;pointer-events:none;background:linear-gradient(90deg,#08090eef 1%,#07080d94 29%,#07080d24 65%,#07080d3b),linear-gradient(0deg,#05060df7 0%,#06070a3b 63%,transparent 100%)}\n" +
".sk-detail .sk-story,.sk-scene .sk-story{max-width:48em;font-size:calc(.94 * var(--sk-font));color:#d2d4dc;margin:.65em 0}\n" +
".sk-chips{display:flex;flex-wrap:wrap;margin-top:.4em}\n" +
".sk-chips span{background:#ffffff17;color:#eeeef2;margin:0 .55em .2em 0;font-size:.82em;line-height:1.8;border-radius:1em;padding:0 .85em;white-space:nowrap}\n" +
".sk-chips span:before{content:\"\";display:inline-block;width:.4em;height:.4em;border-radius:50%;margin:0 .5em .15em 0;background:var(--sk-a)}\n" +
".sk-detail.ual-host .ual-card{margin-top:.86em}\n" +
".sk-detail .ual-card .ual-quality,.sk-detail .ual-card .ual-voice em{background:var(--sk-a)}\n" +
".sk-online.sk-wide .explorer__left{display:none}\n" +
".sk-online .sk-online-head{isolation:isolate;padding:.12em;margin:0 0 .56em;border-radius:0;overflow:visible;background:transparent}\n" +
".sk-online-head:after{display:none}\n" +
".sk-scene:not(.sk-with-image){min-height:0}\n" +
".sk-scene.sk-fade:after{box-shadow:inset 0 0 3em 1em #0304085c}\n" +
".sk-scene .sk-heading{font-weight:750;font-size:2.6em;margin:.15em 0 .22em}\n" +
".sk-scene .sk-facts{font-size:.91em}\n" +
".sk-scene .sk-rate{color:#fff}\n" +
".sk-scene .sk-season-tag{border-radius:.42em;color:#151211;background:var(--sk-a);font-weight:800;text-transform:uppercase;padding:.06em .68em;font-size:.83em}\n" +
".sk-scene .sk-main{font-size:1em;font-weight:750;padding:0 1.65em;min-height:2.7em}\n" +
".sk-scene .sk-source-note{font-size:.88em;margin:0 0 0 .65em;color:#c7c9cc}\n" +
".sk-scene .sk-total{position:absolute;bottom:0;left:0;width:100%;height:.23em;z-index:2;margin:0;background:#ffffff22}\n" +
".sk-online .sk-more{display:block;margin:.95em 0 0}\n" +
".sk-online .sk-options{display:flex;flex-wrap:wrap;margin-bottom:.52em}\n" +
".sk-online .sk-options .sk-btn,.sk-online .sk-tools .sk-btn,.sk-online .sk-more>.sk-btn{display:inline-flex;margin:.12em .4em .18em 0;border-radius:2em;background:#202127;max-width:98%}\n" +
".sk-online .sk-options .sk-track{background:#17181c;padding:.78em 1.18em;border-radius:.38em;font-weight:600;font-size:.96em;margin:.13em .42em .18em 0}\n" +
".sk-options .sk-available:after{content:\"\";width:.45em;height:.45em;border-radius:50%;margin-left:.6em;background:#4bd98b}\n" +
".sk-online .sk-options .sk-btn[aria-pressed=true]{box-shadow:inset 0 0 0 .11em var(--sk-a)}\n" +
".sk-online .sk-options .sk-btn.focus,.sk-online .sk-tools .sk-btn.focus,.sk-online .sk-more>.sk-btn.focus{color:#171719;background:var(--sk-a)}\n" +
".sk-overall{margin-right:1.5em;color:#c6cad2;font-size:.92em}\n" +
"@media(min-width:1001px){.sk-online[data-sk-layout=\"grid\"] .sk-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}\n" +
".sk-online .sk-grid .online-prestige__img{overflow:hidden;border-radius:.85em}\n" +
".sk-online .sk-grid .sk-row{background:#12171e}\n" +
".sk-online .sk-grid .online-prestige__body{padding:.65em}\n" +
"@media(max-width:700px){.sk-detail{padding:.7em!important}.sk-detail .full-start-new__body,.sk-scene{padding:1em;min-height:18em}.sk-detail .full-start-new__title,.sk-scene .sk-heading{font-size:2em}.sk-detail .full-start-new__buttons .full-start__button{margin-right:.4em}.sk-online .sk-options .sk-btn{font-size:.84em}}\n" +
"\n" +
".sk-online.sk-inline-filters .explorer__files-head{display:none}\n" +
".sk-online.sk-inline-filters .explorer__files-body{padding-top:1.15em}\n" +
".sk-detail .ual-host .ual-go:before{color:currentColor}\n" +
".sk-detail.sk-clear,.sk-detail.sk-clear .full-start-new__body,.sk-detail.sk-clear .full-start-new__right,.sk-detail.sk-clear .full-start__body,.sk-detail.sk-clear .full-start__right{background:none;border:0;outline:0;box-shadow:none;border-radius:0}\n" +
".sk-detail.sk-zoom{padding:.2em 1.1em 1.5em!important}\n" +
".sk-zoom .full-start-new__body{padding:.85em 1.2em}\n" +
".sk-zoom .full-start-new__title{margin:.06em 0}\n" +
".sk-zoom .full-start-new__tagline{font-size:1em;margin:.16em 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n" +
".sk-zoom .full-start-new__details,.sk-zoom .full-start-new__rate-line,.sk-zoom .sk-story,.sk-zoom .sk-cast{margin:.25em 0}\n" +
".sk-zoom .sk-synopsis{margin-bottom:.3em}.sk-zoom .sync12-line{margin:.25em 0!important}\n" +
".sk-zoom .full-start-new__reactions{min-height:0;font-size:.75em;margin:0}\n" +
".sk-detail.sk-edge{padding:0 0 1.5em!important;margin-top:calc(0px - var(--sk-inset,0px))}\n" +
".sk-detail.sk-edge .full-start-new__body,.sk-detail.sk-edge .full-start__body{box-sizing:border-box;border-radius:0;box-shadow:none;min-height:var(--sk-room,calc(100vh - 4em));padding:2em 4vw 6vh}\n" +
".sk-detail.sk-edge .sk-detail-art{border-radius:0}\n" +
".sk-detail.sk-edge>.ual-card{padding-left:4vw;padding-right:4vw}\n" +
"@media(min-width:791px) and (orientation:landscape){\n" +
"img.full-start__background{left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 38%}\n" +
".full-start__background.sk-page-art{position:fixed;left:0;top:0;width:100%;height:100vh;overflow:hidden;pointer-events:none;background:#080c13;-webkit-mask-image:none;mask-image:none;transition:none;animation:none!important}\n" +
".full-start__background.sk-page-art.loaded{opacity:1}.sk-page-art>.sk-background{object-position:50% 38%;transition:opacity .3s}.sk-page-art.dim>.sk-background{opacity:.28}\n" +
".sk-page-art:after{content:\"\";position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(90deg,rgba(6,9,16,.83),rgba(6,9,16,.58) 32%,rgba(6,9,16,.09) 72%),linear-gradient(180deg,rgba(4,7,13,.72),rgba(4,7,13,0) 24%,rgba(4,7,13,.06) 48%,rgba(4,7,13,.9))}\n" +
".sk-frame-base:before{content:\"\";position:fixed;top:0;left:0;width:100%;height:100vh;pointer-events:none;z-index:-1;background:#080c13}\n" +
".full-start__background.sk-behind-frame{visibility:hidden!important;opacity:0!important}\n" +
".sk-detail .full-start-new__title,.sk-detail .full-start__title,.sk-detail .sk-story,.sk-scene .sk-heading{text-shadow:0 .04em .22em #000c}\n" +
".sk-detail:not(.sk-edge) .full-start-new__body,.sk-scene.sk-with-image{min-height:52vh}\n" +
".sk-detail-art>.sk-background,.sk-scene>.sk-background,.sk-hero-bg>.sk-background{left:auto;right:0;width:auto;max-width:100%;min-width:68%;height:100%;object-fit:cover;object-position:50% 32%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 30%);mask-image:linear-gradient(90deg,transparent,#000 30%)}\n" +
".sk-hero-bg{left:0;width:100%}.sk-hero{min-height:52vh}\n" +
".sk-edge .sk-detail-art>.sk-background,.sk-hero.sk-edge .sk-hero-bg>.sk-background{width:100%;object-position:center 38%;-webkit-mask-image:none;mask-image:none}\n" +
".sk-detail-art>.sk-background.sk-portrait,.sk-scene>.sk-background.sk-portrait,.sk-hero-bg>.sk-background.sk-portrait{width:auto;min-width:0;right:4%;object-fit:contain;-webkit-mask-image:linear-gradient(90deg,transparent,#000 20%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 20%,#000 86%,transparent)}\n" +
"}\n";
function one(el,sel){return el&&el.querySelector(sel);}
function all(el,sel){return el?Array.prototype.slice.call(el.querySelectorAll(sel)):[];}
function raw(x){return x&&(x.nodeType?x:x[0]);}
function el(tag,cls,txt,parent){
 var node=d.createElement(tag);
 if(cls)node.className=cls;
 if(txt!=null)node.textContent=txt;
 if(parent)parent.appendChild(node);
 return node;
}
function text(x){return String(x==null?'':x).replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim();}
function put(n,s){s=String(s);if(n&&n.textContent!==s)n.textContent=s;}
function remove(n){if(n&&n.parentNode)n.parentNode.removeChild(n);}
function visible(n){return n&&n.getClientRects().length&&!n.closest('.hide,[hidden]');}
function alive(n){return n&&d.body.contains(n);}
function report(err){if(w.console&&console.warn)console.warn('Skin',err&&err.message||err);}
function toast(msg){if(L.Noty)L.Noty.show('Skin · '+msg);}
function current(){try{return L.Activity.active()||{};}catch(e){return {};}}
function rootOf(a){try{return raw(a.activity.render(true));}catch(e){return null;}}
function control(){try{return L.Controller.enabled().name;}catch(e){return '';}}
function restricted(){var p=L.ParentalControl;return p&&p.enabled&&String(p.enabled())==='true';}
function tv(c){return c.media_type==='tv'||c.method==='tv'||!!(c.original_name||c.first_air_date||c.number_of_seasons);}
function name(c){return text(c.name||c.title||c.original_name||c.original_title);}
function year(c){return (String(c.first_air_date||c.release_date||c.release_year||c.year||'').match(/(?:18|19|20|21)\d{2}/)||[])[0]||'';}
function tmId(c){return +(c.tmdb_id||c.themoviedb_id||(/^(tmdb|cub)$/.test(c.source||'tmdb')?c.id:0))||0;}
function ident(c){return (tv(c)?'t':'m')+'_'+(tmId(c)>0?'tmdb_'+tmId(c):(c.source||'')+'_'+(c.id||c.slug||name(c)+year(c)));}
function safeImage(path,sz){
 if(!path||typeof path!=='string'||/[\s<>"'\\]/.test(path))return '';
 if(/^https?:\/\//i.test(path))return path;
 if(!/^\/[a-z0-9_./-]+$/i.test(path)||path.indexOf('..')>=0)return '';
 try{return L.TMDB.image('t/p/'+sz+path);}catch(e){return '';}
}
function size(area){
 var v=config[area+'Art']||'auto';
 return v==='auto'?(config.light||w.innerWidth<=900?'w780':w.innerWidth>2000?'original':'w1280'):v;
}
// Resolve artwork only. Never pass a Hikka, MAL or Kinobaza number to TMDB
// as a movie/show ID, or replace the original card used by Sync and UA Local.
var showArt={
 32182:67075,37510:67075,50172:67075,
 38680:85991,40417:85991,42938:85991,
 21:37854,41923:107371,49574:107371,56215:107371,62248:107371,
 918:57041,9969:57041,15417:57041,28977:57041,34096:57041,35843:57041,36838:57041,37491:57041,
 52299:127532,58567:127532,52211:204832,55813:204832,
 54492:220542,58514:220542,61987:220542,34572:73223,61967:73223
};
function frameRef(c){
 var h=c.source==='hikka_ua'||/^hua_/.test(c.id);
 var kb=+c.kinobaza_id||(/^kb_\d+$/.test(c.id)&&+c.id.slice(3));
 var type=(tv(c)||(h&&/^(tv|ona)$/.test(c.hua_media)))?'tv':'movie';
 var id=+(c.tmdb_id||c.themoviedb_id||c.hua_art_id);
 if(h&&type==='tv'&&!id){
  id=showArt[+c.mal_id];
  if(!id&&+c.mal_id){
   var plans=L.Storage.get('ua_verified_seasons_v1',[]);
   var hits=Array.isArray(plans)&&plans.filter(function(p){
    return p&&p.tm>0&&Array.isArray(p.mal)&&p.mal.indexOf(+c.mal_id)>=0;
   });
   if(hits&&hits.length===1)id=+hits[0].tm;
  }
 }
 if(kb&&!id){
  if(c.source==='tmdb')id=+c.id;
  if(!id){
   var ref=(L.Storage.get('kbua_title_refs_v1',{})||{})['kb_'+kb];
   if(ref&&ref.type===type&&(!c.slug||c.slug===ref.slug))id=+ref.tm;
  }
 }
 if(!h&&!kb&&c.source!=='kbua_channels')id=tmId(c);
 return id>0&&Number.isSafeInteger(id)?{id:id,source:'tmdb',method:type}:null;
}
// Hikka dates each season separately. A parent show is only usable when
// its own season list verifies the number (or final season) and the year.
function animeSeason(title){
 var suffix=title.match(/[\s:–-]+(?:season\s*(\d{1,2})|(\d{1,2})(?:st|nd|rd|th)\s+season|(II|III|IV|V|VI|VII|VIII|IX|X)|(?:the\s+)?final\s+season)$/i);
 if(!suffix||suffix.index<2)return null;
 var n=suffix[3]?['','I','II','III','IV','V','VI','VII','VIII','IX','X'].indexOf(suffix[3].toUpperCase()):+(suffix[1]||suffix[2]||0);
 return {title:title.slice(0,suffix.index),number:n};
}
function findFrame(c,done){
 var title=text(c.original_title||c.original_name||c.title||c.name).trim();
 var release=year(c),type=tv(c)?'tv':'movie',anime=c.source==='hikka_ua'||/^hua_/.test(c.id);
 var imdb=!anime&&externalArtIds(c).imdb;
 function valid(x){
  return x&&!x.adult&&Number.isSafeInteger(+x.id)&&+x.id>0&&(!x.media_type||x.media_type===type);
 }
 // A verified IMDb reference takes precedence over regional release dates.
 if(imdb)return apiGet('find/'+imdb,{filter:{external_source:'imdb_id'}},function(data){
  var rows=data&&data[type+'_results'],x=Array.isArray(rows)&&rows.length===1&&rows[0];
  if(!valid(x)||x.imdb_id&&imdbId(x.imdb_id)!==imdb)return done(null);
  done({source:'tmdb',id:+x.id,method:type,frames:wideFrames(x)});
 });
 var poster=!anime&&/^\/[\w-]+\.(?:jpe?g|png|webp)$/i.test(c.poster_path||'')&&c.poster_path;
 if((!release&&!poster)||title.length<2)return done(null);
 var season=anime&&type==='tv'&&(!c.hua_media||/^(tv|ona)$/.test(c.hua_media))&&animeSeason(title);
 if(season)title=season.title;
 apiGet('search/'+type,{query:encodeURIComponent(title),langs:poster?'uk-UA':'en-US'},function(data){
  var rows=data&&Array.isArray(data.results)?data.results:[];
  // KB can show the English release date while TMDB shows the Ukrainian one.
  // Require the same TMDB poster AND original title to ignore a year mismatch.
  var hits=poster?rows.filter(function(x){
   return valid(x)&&x.poster_path===poster&&text(x.original_title||x.original_name).trim().toLowerCase()===title.toLowerCase();
  }):[];
  if(!hits.length&&release)hits=rows.filter(function(x){
   if(!valid(x))return false;
   if(anime&&(!Array.isArray(x.genre_ids)||x.genre_ids.indexOf(16)<0))return false;
   return (season?year(x)&&year(x)<=release:year(x)===release)&&[x.original_title,x.original_name,x.name,x.title].some(function(t){
    return text(t).trim().toLowerCase()===title.toLowerCase();
   });
  });
  if(hits.length!==1)return done(null);
  var ref={source:'tmdb',id:+hits[0].id,method:type};
  if(!season)return done(ref);
  apiGet('tv/'+ref.id,{},function(show){
   if(!show||show.adult||+show.id!==ref.id||!Array.isArray(show.seasons))return done(null);
   var n=season.number||show.status==='Ended'&&+show.number_of_seasons;
   var match=n>0&&show.seasons.some(function(s){
    return s&&+s.season_number===n&&String(s.air_date||'').slice(0,4)===release;
   });
   if(!match)return done(null);
   ref.frames=wideFrames(show);
   done(ref);
  });
 });
}
function wideFrames(data){
 var list=[],gallery=data.images&&data.images.backdrops||data.backdrops;
 function add(p){
  if(list.length<3&&typeof p==='string'&&/^\/[\w-]+\.(?:jpe?g|png|webp|avif)$/i.test(p)&&
     p!==data.poster_path&&list.indexOf(p)<0)list.push(p);
 }
 add(data.backdrop_path);
 if(Array.isArray(gallery)){
  var ranked=[];
  gallery.forEach(function(f,i){
   if(!f||!f.file_path)return;
   var ratio=f.width&&f.height?f.width/f.height:+f.aspect_ratio;
   if(ratio&&ratio<1.3)return;
   var score=(!f.iso_639_1?45:f.iso_639_1==='uk'?20:0)+
    (Math.abs(ratio-16/9)<.1?15:0)+Math.min(1920,+f.width||0)/120+(+f.vote_average||0);
   ranked.push({path:f.file_path,score:score,i:i});
  });
  ranked.sort(function(a,b){return b.score-a.score||a.i-b.i;});
  ranked.forEach(function(f){add(f.path);});
 }
 return list;
}
// Try a smaller image on TMDB's CDN if the selected image service fails.
// Use file paths from the response, never forward a proxy URL or query string.
function frameUrls(paths,quality){
 var out=[];
 function add(url){if(url&&out.indexOf(url)<0)out.push(url);}
 paths.forEach(function(path,i){
  if(typeof path!=='string'||!/^\/[\w-]+\.(?:jpe?g|png|webp|avif)$/i.test(path))return;
  var preferred=safeImage(path,quality);
  add(preferred);
  if(!i||!preferred||preferred.indexOf('https://image.tmdb.org/')!==0){
   var alt=quality==='w780'&&preferred==='https://image.tmdb.org/t/p/w780'+path?'w1280':'w780';
   add('https://image.tmdb.org/t/p/'+alt+path);
  }
 });
 return out;
}
function frame(box,c,area,native,onEmpty){
 var urls=[],sz=size(area);
 function add(path,quality){
  if(typeof path==='string'&&/^[\w-]+\.(jpe?g|webp|png|avif)$/i.test(path))path='/'+path;
  var url=safeImage(path,quality||sz);
  if(url&&urls.indexOf(url)<0)urls.push(url);
 }
 // Reuse Lampa's existing TV request in automatic mode when it is the same frame.
 if(native&&config.detailArt==='auto'&&c.backdrop_path&&/\/w1280\//.test(native.src)&&
    native.src.slice(-c.backdrop_path.length)===c.backdrop_path)add(native.src);
 if(!urls.length)add(c.backdrop_path);
 if(Array.isArray(c.kb_frames))c.kb_frames.slice(0,2).forEach(function(p){add(p);});
 if(!urls.length||!c.backdrop_path||!c.kinobaza_id||String(c.background_image).slice(-c.backdrop_path.length)!==c.backdrop_path)add(c.background_image);
 add(c.backdrop);
 var frames=c.images&&c.images.backdrops;
 if(!c.kinobaza_id&&Array.isArray(frames))frames.slice(0,2).forEach(function(f){add(f&&f.file_path);});
 add(c.poster_path,'w500');add(c.poster);add(c.img);
 if(!urls.length)return;
 var img=el('img','sk-background',null,box);
 img.alt='';img.decoding='async';img.referrerPolicy='no-referrer';
 img.onload=function(){
  if(img.naturalWidth&&img.naturalWidth<120)return img.onerror();
  img.classList.toggle('sk-portrait',img.naturalHeight>img.naturalWidth);
  if(native&&box.parentNode)native.classList.add('sk-behind-frame');
 };
 img.onerror=function(){
  if(urls.length&&img.parentNode===box&&box.parentNode)img.src=urls.shift();
  else {
   remove(img);
   if(area==='online')box.classList.remove('sk-with-image');
   if(onEmpty)return onEmpty();
   if(area==='detail'){
    var card=box.closest('.sk-detail');
    if(card)card.classList.add('sk-clear');
    remove(box);
   }
  }
 };
 img.src=urls.shift();
 return img;
}
// One priority list for an open title and the home slider. A provider is
// contacted only after the previous one actually failed to supply a wide image.
var backdropNames={tmdb:'TMDB',fanart:'Fanart.tv',metahub:'MetaHub',off:'Вимкнено'};
var defaultBackdrops='tmdb,fanart,metahub';
function backdropOrder(){
 var order=String(config.frameOrder||defaultBackdrops).split(',');
 if(order.length!==3||order[0]==='off'||order.some(function(s,i){
  return !Object.prototype.hasOwnProperty.call(backdropNames,s)||(s!=='off'&&order.indexOf(s)!==i);
 }))return defaultBackdrops.split(',');
 return order;
}
function setBackdropSlot(index,source){
 var order=backdropOrder(),other=order.indexOf(source);
 if((!index&&source==='off')||(other===0&&order[index]==='off'))return;
 if(source!=='off'&&other>=0)order[other]=order[index];
 order[index]=source;
 config.frameOrder=order.join(',');
 write('frameOrder',config.frameOrder);
}

// Keep the personal API key out of Lampa settings, backup/export, URLs and
// request events. IndexedDB is local to this Lampa origin, not a secret vault.
var fanKey='',fanMemo={},fanPending={},fanRevision=0,fanTemporary=false;
function fanStorage(value,done){
 var request,ended=false,write=value!==undefined;
 function end(ok,result){if(!ended){ended=true;done(ok,result);}}
 try{
  request=w.indexedDB.open('ua-skin-device',1);
  request.onupgradeneeded=function(){request.result.createObjectStore('keys');};
  request.onerror=request.onblocked=function(){end(false);};
  request.onsuccess=function(){
   var db=request.result;
   try{
    if(ended)return;
    var tx=db.transaction('keys',write?'readwrite':'readonly'),store=tx.objectStore('keys');
    var op=!write?store.get('fanart'):value?store.put(value,'fanart'):store.delete('fanart');
    tx.oncomplete=function(){end(true,op.result);};
    tx.onabort=function(){end(false);};
   }catch(e){end(false);}
   finally{db.close();}
  };
 }catch(e){end(false);}
}
function replaceFanKey(value){
 fanStorage(value,function(ok){
  if(!ok&&!value&&!fanTemporary)return toast('Не вдалося видалити ключ з пристрою');
  fanRevision++;fanKey=value;fanTemporary=!ok&&!!value;fanMemo={};fanPending={};
  scheduleRefresh();
  toast(fanTemporary?'Ключ діятиме лише до перезапуску':value?'Ключ Fanart.tv збережено на пристрої':'Ключ Fanart.tv видалено');
 });
}
function fanRequest(path,done){
 var controller,timer=setTimeout(function(){
  if(controller)controller.abort();
  finish(null);
 },5200),sent=false;
 function finish(data){if(sent)return;sent=true;clearTimeout(timer);done(data);}
 function fail(){finish(null);}
 var url='https://webservice.fanart.tv/v3/'+path,headers={'api-key':fanKey};
 try{
  if(w.AndroidJS&&w.AndroidJS.httpReq&&L.Android&&L.Android.httpReq){
   return L.Android.httpReq({url:url,type:'GET',dataType:'json',headers:headers,timeout:5000},{complite:finish,error:fail});
  }
  if(w.AbortController)controller=new w.AbortController();
  w.fetch(url,{headers:headers,signal:controller&&controller.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store'})
   .then(function(r){return r.ok?r.json():null;}).then(finish,fail);
 }catch(e){fail();}
}
function fanBackdrops(series,id,done){
 if(!fanKey||!Number.isSafeInteger(id)||id<1)return done([]);
 var path=(series?'tv/':'movies/')+id,memo=fanMemo[path],revision=fanRevision;
 if(memo&&memo.until>Date.now())return done(memo.urls);
 if(fanPending[path])return fanPending[path].push(done);
 var calls=fanPending[path]=[done];
 fanRequest(path,function(data){
  var urls=[],match=data&&+(series?data.thetvdb_id:data.tmdb_id)===id;
  var items=match&&(series?data.showbackground:data.moviebackground);
  if(Array.isArray(items))items.some(function(item){
   var url=String(item&&item.url||'').replace(/^http:/i,'https:');
   if(/^https:\/\/assets\.fanart\.tv\/fanart\/[\w/-]+\.(?:jpg|jpeg|webp|png)$/i.test(url)&&urls.indexOf(url)<0)urls.push(url);
   return urls.length===3;
  });
  if(revision!==fanRevision)return calls.forEach(function(cb){cb([]);});
  delete fanPending[path];
  var keys=Object.keys(fanMemo);
  if(keys.length>=50)delete fanMemo[keys[0]];
  fanMemo[path]={urls:urls,until:Date.now()+(urls.length?3600000:match?600000:30000)};
  calls.forEach(function(cb){cb(urls);});
 });
}
function imdbId(value){
 var n=String(value||'').replace(/^tt/,'');
 return /^\d{1,10}$/.test(n)&&+n>0?'tt'+(n.length<7?('0000000'+n).slice(-7):n):'';
}
function externalArtIds(c){
 var x=c.external_ids||{},id=+(x.tvdb_id||c.tvdb_id||c.thetvdb_id);
 return {imdb:imdbId(x.imdb_id||c.imdb_id),tvdb:Number.isSafeInteger(id)&&id>0?id:0};
}
// Verified cross-references for the existing multi-release Hikka mappings.
// These also work when the TMDB metadata service itself is offline.
var showIds={
 67075:{tvdb:307375,imdb:'tt5897304'},85991:{tvdb:357488,imdb:'tt9304350'},
 37854:{tvdb:81797,imdb:'tt0388629'},57041:{tvdb:79895,imdb:'tt0988818'},107371:{tvdb:388680,imdb:'tt13695606'}
};
var idLookups={};
function externalArt(ref,field,done){
 var id=ident(ref),old=cached(id),ids=old&&old.external||{};
 var known=ref.method==='tv'&&showIds[ref.id];
 if(ids[field]||known&&known[field])return done(ids[field]||known[field]);
 if(old&&old.checkedIds>Date.now())return done(null);
 function deliver(result){done(result[field]);}
 if(idLookups[id])return idLookups[id].push(deliver);
 var waiting=idLookups[id]=[deliver];
 apiGet(ref.method+'/'+ref.id+'/external_ids',{},function(data){
  if(idLookups[id]!==waiting)return;
  delete idLookups[id];
  var match=data&&+data.id===ref.id&&!data.adult&&(!data.media_type||data.media_type===ref.method);
  var found=match?externalArtIds(data):{},row=cached(id)||{until:Date.now()+86400000};
  row.external={imdb:found.imdb||ids.imdb,tvdb:found.tvdb||ids.tvdb};
  row.checkedIds=Date.now()+(match?86400000:30000);
  cache[id]=row;saveCache();
  waiting.forEach(function(fn){fn(row.external);});
 });
}
function catalogCard(c){
 return !!(c.kinobaza_id||/^(kbua_channels|hikka_ua)$/.test(c.source)||/^(kb|hua)_/.test(c.id));
}
// Only verified landscape frames may replace Lampa's background. A poster
// belonging to the same title is still a failed attempt, not a backdrop.
function catalogFrame(box,c,area,native,onFrame){
 var sources=L.Api&&L.Api.sources||{},provider=sources[c.kinobaza_id?'kbua_channels':c.source];
 var catalog=catalogCard(c);
 if(restricted()||c.adult)return area==='detail'?null:frame(box,c,area,native);
 var ref=frameRef(c),ids=externalArtIds(c),canLookup=sources.tmdb&&sources.tmdb.get;
 var wideOnly=area==='detail',order=backdropOrder().filter(function(s){return s!=='off'&&(s!=='fanart'||fanKey);});
 var series=ref?ref.method==='tv':tv(c),searched=false,stamp={},quality=size(area);
 box.__skFrame=stamp;
 // Retain the lightweight banner preview for older catalog-only providers.
 var initial=!wideOnly&&order[0]==='tmdb'&&!ref&&!ids.imdb&&!ids.tvdb?frame(box,c,area,native,function(){initial=null;}):null;
 function currentFrame(){return box.__skFrame===stamp&&alive(box)&&config.enabled&&!restricted();}
 function hidePortrait(){
  if(currentFrame()&&native.naturalHeight&&native.naturalWidth<native.naturalHeight*1.3)native.classList.add('sk-behind-frame');
 }
 if(native){
  if(native.naturalWidth)hidePortrait();
  else if(native.addEventListener)native.addEventListener('load',hidePortrait,{once:true});
 }
 function resolve(cb){
  if(ref||searched||!canLookup||!catalog)return cb(ref);
  searched=true;
  findFrame(c,function(found){if(currentFrame()){ref=found;cb(ref);}});
 }
 function nextSource(){
  if(!currentFrame())return;
  var source=order.shift();
  if(!source)return;
  if(source==='tmdb')return tmdb();
  if(source==='fanart'&&!series)return resolve(function(r){fanBackdrops(false,r&&r.id,display);});
  var field=source==='metahub'?'imdb':'tvdb';
  function use(id){
   if(!currentFrame())return;
   if(!id)return nextSource();
   if(source==='fanart')return fanBackdrops(true,id,display);
   if(!/^tt\d{7,10}$/.test(id))return nextSource();
   display(['https://images.metahub.space/background/medium/'+id+'/img']);
  }
  if(ids[field])return use(ids[field]);
  resolve(function(r){if(!r)return nextSource();externalArt(r,field,use);});
 }
 function tmdb(){
  var local=wideFrames(c).concat(Array.isArray(c.kb_frames)?c.kb_frames.slice(0,2):[]);
  var tried=[];
  function gallery(paths){
   paths=paths.concat(local).filter(function(p,i,a){return p&&p!==c.poster_path&&a.indexOf(p)===i;});
   var urls=frameUrls(paths.slice(0,4),quality);
   if(!urls.length&&!catalog){
    [c.backdrop_path,c.backdrop,c.background_image].forEach(function(p){
     var url=p&&p!==c.poster_path&&p!==c.poster&&safeImage(p,quality);
     if(url&&urls.indexOf(url)<0)urls.push(url);
    });
   }
   display(urls.filter(function(u){return tried.indexOf(u)<0;}));
  }
  // A verified KB backdrop is usable even when TMDB metadata is offline.
  // A failed image still gets a chance to use a different gallery frame.
  if(local.length){
   if(!catalog)return gallery([]);
   tried=frameUrls(local.filter(function(p){return p!==c.poster_path;}),quality);
   if(tried.length)return display(tried,lookup);
  }
  lookup();
  function lookup(){resolve(loadGallery);}
  function loadGallery(r){
   if(r&&r.frames&&r.frames.length)return gallery(r.frames);
   if(r&&canLookup)return requestArt(r,box,function(info){gallery(info.frames||[]);},true,true);
   if(!provider||!provider.getBackdrop)return gallery([]);
   var finished=false,timer=setTimeout(show,5000);
   function show(path,more){
    if(finished)return;
    finished=true;clearTimeout(timer);
    var paths=[path].concat(Array.isArray(more)?more.slice(0,2):[]);
    display(paths.filter(function(p){return p&&p!==c.poster_path;}).map(function(p){return safeImage(p,quality);}).filter(Boolean));
   }
   try{provider.getBackdrop(c,show);}catch(e){show();}
  }
 }
 function display(paths,onMiss){
  var urls=paths.slice(),stalls=0;
  function attempt(){
   if(!currentFrame())return;
   if(!urls.length||stalls>=2)return onMiss?onMiss():nextSource();
   var url=urls.shift();
   if(initial&&initial.naturalWidth>initial.naturalHeight&&initial.src===url)return;
   var next=el('img','sk-background');
   next.alt='';next.decoding='async';next.referrerPolicy='no-referrer';
   var timer=setTimeout(function(){stalls++;retry();},4500);
   function retry(){
    if(!currentFrame())return;
    clearTimeout(timer);next.onload=next.onerror=null;
    attempt();
   }
   next.onload=function(){
    if(!currentFrame())return;
    clearTimeout(timer);
    if(!next.naturalHeight||next.naturalWidth<240||next.naturalWidth<next.naturalHeight*1.3)return retry();
    if(initial){initial.onerror=initial.onload=null;remove(initial);}
    box.appendChild(next);
    if(native)native.classList.add('sk-behind-frame');
    if(onFrame)onFrame(next,ref);
   };
   next.onerror=retry;
   next.src=url;
  }
  attempt();
 }
 if(area==='hero')setTimeout(nextSource,300);
 else nextSource();
 return initial||stamp;
}
function image(box,cls,url,alt){
 if(!url)return;
 var i=el('img',cls,null,box);i.alt=alt||'';i.decoding='async';i.referrerPolicy='no-referrer';
 i.onerror=function(){remove(i);};i.src=url;return i;
}
function glyph(type){
 var v=d.createElementNS('http://www.w3.org/2000/svg','svg');
 v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true');
 var p=d.createElementNS(v.namespaceURI,'path');
 var paths={play:'M6 4L20 12 6 20Z',add:'M5 3H19V21L12 16 5 21Z',saved:'M5 3H19V21L12 16 5 21Z',left:'M14 5L7 12 14 19',right:'M10 5L17 12 10 19',pause:'M8 5V19M16 5V19',info:'M12 2A10 10 0 1 0 12.01 2M12 11V17M12 7V7.3'};
 p.setAttribute('d',paths[type]);p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width',type==='pause'?3:2);
 p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');p.setAttribute('fill',/^(play|saved)$/.test(type)?'currentColor':'none');v.appendChild(p);return v;
}
function button(host,label,fn,ico,cls){
 var n=el('div','selector sk-btn '+(cls||'')+(ico&&cls!=='sk-main'?' sk-ico':''),null,host),last=0;
 n.setAttribute('role','button');n.setAttribute('aria-label',label);
 if(ico)n.appendChild(glyph(ico));
 if(!ico||cls==='sk-main')el('span','',label,n);
 function hit(e){if(Date.now()-last<300||!alive(n))return;last=Date.now();fn(n,e);}
 if(w.jQuery)w.jQuery(n).on('hover:enter.skin click.skin',hit);
 else {n.addEventListener('hover:enter',hit);n.addEventListener('click',hit);}
 return n;
}
function activate(n){
 if(!alive(n))return;
 if(L.Utils&&L.Utils.trigger)L.Utils.trigger(n,'hover:enter');
 else if(w.jQuery)w.jQuery(n).trigger('hover:enter');else n.click();
}
function focus(n,box){if(visible(n)&&L.Controller.collectionFocus)L.Controller.collectionFocus(n,box||n.parentNode);}
function menu(title,items,onSelect,back){
 if(!L.Select||!items.length)return;
 var prev=control();
 function restore(){if(back)back();else if(prev)L.Controller.toggle(prev);}
 L.Select.show({title:text(title),items:items,onBack:restore,onSelect:function(i){onSelect(i,restore);}});
}
function read(k){
 var val=L.Storage.get(key+k,defaults[k]===false?'false':defaults[k]);
 if(val==null||val==='')return defaults[k];
 if(typeof defaults[k]==='boolean')return !/^(false|0)$/.test(String(val));
 if(choices[k]&&!Object.prototype.hasOwnProperty.call(choices[k],val))return defaults[k];
 return val;
}
function write(k,v){L.Storage.set(key+k,v);scheduleRefresh();}
function backdropSettings(){
 // A reopened parent menu runs under "select". Keep the original controller
 // for the whole interaction or Back will focus an already closed select.
 var owner=control(),slot=0;
 function restore(){L.Controller.toggle(owner&&owner!=='select'?owner:'settings_component');}
 var labels=['Основне джерело','Резерв 1','Резерв 2'];
 function label(s){return backdropNames[s]+(s==='fanart'&&!fanKey?' · пропускається без ключа':'');}
 function show(){
  var order=backdropOrder(),rows=order.map(function(s,i){return {title:labels[i],subtitle:label(s),slot:i,selected:i===slot};});
  rows.push({title:'Ключ Fanart.tv',subtitle:fanTemporary?'Діє до перезапуску':fanKey?'Збережено · замінити або видалити':'Ввести на цьому пристрої',api:true});
  menu('Джерела фону',rows,function(row){
   if(row.api){restore();return fanSettings();}
   slot=row.slot;
   var items=Object.keys(backdropNames).filter(function(s){return row.slot===0?s!=='off':order[row.slot]!=='off'||s!==order[0];}).map(function(s){
    var other=order.indexOf(s);
    return {title:label(s),source:s,selected:order[row.slot]===s,
     subtitle:s!=='off'&&other>=0&&other!==row.slot?'Поміняти місцями з «'+labels[other]+'»':''};
   });
   menu(labels[row.slot],items,function(item,close){
    setBackdropSlot(row.slot,item.source);close();
   },show);
  },restore);
 }
 show();
}
function fanSettings(){
 function edit(){
  if(!L.Input||!L.Input.edit)return toast('Введення тексту недоступне');
  L.Input.edit({title:'Ключ API Fanart.tv',value:'',password:true,nosave:true,free:true,confirmOnly:true},function(v){
   var value=String(v||'').trim();
   if(!value)return;
   if(!/^[a-f0-9]{32}$/i.test(value))return toast('Ключ має містити 32 шістнадцяткові символи');
   replaceFanKey(value);
  });
 }
 if(!fanKey)return edit();
 menu('Ключ Fanart.tv',[{title:'Перевірити підключення',check:true},{title:'Замінити ключ'},{title:'Видалити ключ з пристрою',clear:true}],function(i,back){
  back();
  if(i.clear)return replaceFanKey('');
  if(i.check)return fanRequest('movies/1170608',function(d){
   toast(d&&+d.tmdb_id===1170608?'Fanart.tv доступний':'Немає відповіді Fanart.tv. Перевірте ключ і мережу');
  });
  edit();
 });
}
function settings(){
 var api=L.SettingsApi,id='skin_ua';
 api.addComponent({component:id,name:'Skin',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="4"/><path d="M3 13h18M9 13v7M15 13v7M6 8h5"/></svg>'});
 function field(k,name,value,opts,desc){
  defaults[k]=value;if(opts)choices[k]=opts;
  api.addParam({component:id,param:{name:key+k,type:opts?'select':'trigger',values:opts||'',default:value},field:{name:name,description:desc||''},onChange:scheduleRefresh});
 }
 function heading(t){api.addParam({component:id,param:{type:'title'},field:{name:t}});}
 function action(k,t,fn,desc){api.addParam({component:id,param:{type:'button',name:key+k},field:{name:t,description:desc||''},onChange:fn});}
 var quality={auto:'Авто',w780:'HD',w1280:'Full HD',original:'Оригінал'};
 field('enabled','Увімкнути Skin',true);
 field('light','Економний режим для ТВ',true,null,'Менші зображення в автоматичному режимі. Без додаткових запитів для постерів.');
 field('accent','Колір акценту','amber',{mint:'Мʼята',amber:'Бурштин',ice:'Блакитний',rose:'Рожевий',white:'Білий'});
 field('focus','Фокус пульта','ring',{ring:'Контур',fill:'Заливка'});
 heading('Головна');
 field('hero','Слайдер на головній',true);
 field('feed','Добірка','local',{local:'Поточний каталог',trends:'Сьогодні в тренді',resume:'Продовжити перегляд',recommend:'Рекомендоване',cinema:'Скоро в кіно',now:'Зараз у кіно'});
 field('count','Кількість слайдів','6',{4:'4',6:'6',10:'10',15:'15',20:'20'});
 field('rotate','Автоматично гортати',true);
 field('delay','Інтервал','15',{5:'5 с',8:'8 с',10:'10 с',15:'15 с',20:'20 с',30:'30 с'});
 field('heroArt','Зображення слайдера','auto',quality);
 field('heroMono','Колір слайда лише у фокусі',false);
 field('studios','Рядок платформ і телеканалів',true);
 action('arrange','Налаштувати платформи',studioPicker,'Вибрати, пересунути або приховати платформи та канали.');
 field('region','Регіон TMDB','UA',{UA:'Україна',US:'США',PL:'Польща',GB:'Велика Британія',DE:'Німеччина',CA:'Канада',FR:'Франція',JP:'Японія',KR:'Південна Корея'});
 heading('Постери');
 field('cards','Оформлення постерів',true);
 field('score','Показувати оцінку',true);field('badge','Показувати якість',true);
 field('icons','Піктограми біля оцінки й якості',true);field('color','Кольорові позначки',true);
 field('year','Рік випуску',true);field('episodes','Номер сезону та серії',true);
 field('genre','Жанри',true);field('noir','Чорно-білі постери до фокусу',false);
 field('grey','Монохромні позначки до фокусу',false);
 field('clean','Постери без написів',false,null,'За наявності в TMDB. Для завантаження додаткових зображень вимкніть економний режим.');
 field('fill','Дозавантажувати рядки на мобільному',true);
 heading('Фільми й серіали');
 field('details','Оформлення відкритої картки',true);
 field('backdrop','Фоновий кадр',true,null,'Вимкніть для прозорої картки. Фон сторінки Hikka та КіноБази залишиться.');
 defaults.frameOrder=defaultBackdrops;
 action('backdropSources','Джерела фону',backdropSettings,'Основне джерело та два резервні для карток і банера. Тут можна ввести ключ Fanart.tv.');
 field('logo','Логотип замість назви',true);
 field('facts','Опис і актори',true);
 field('detailArt','Якість фону','auto',quality);field('detailMono','Монохромний фон до фокусу',false);
 field('scale','Масштаб картки','100',{80:'80%',90:'90%',100:'100%',110:'110%',120:'120%',150:'150%',full:'На весь екран'});
 field('lift','Відступ унизу картки','0',{0:'Стандартний',5:'5%',10:'10%',15:'15%',20:'20%'});
 field('font','Розмір опису','100',{100:'100%',110:'110%',120:'120%',130:'130%',140:'140%'});
 heading('Онлайн і серії');
 field('online','Оформлення онлайн-пошуку',true);field('cover','Шапка з прогресом',true);
 field('onlinePic','Зображення в шапці',true);field('onlineArt','Якість обкладинки','auto',quality);
 field('wide','Обкладинка на всю ширину',true);field('fade','Мʼякі краї обкладинки',true);
 field('onlineMono','Колір кадру лише у фокусі',false);
 field('layout','Серії та озвучки','grid',{grid:'Плитки',list:'Список'});
 field('signals','Стан і якість джерел',true,null,'Використовує результати перевірки онлайн-плагіна без повторного опитування сайтів.');
 field('hop','Наступне джерело за порожньої відповіді',false,null,'До трьох спроб у сумісних плагінах. Можна скасувати.');
 action('quality','Якість відтворення',chooseQuality,'Змінює стандартну якість у програвачі Lampa.');
 action('purge','Очистити кеш Skin',function(){clearCache();toast('Кеш очищено');});
 action('reset','Відновити типові налаштування',function(){
  menu('Скинути налаштування Skin?',[{title:'Скасувати'},{title:'Скинути',yes:1}],function(i,back){
   if(i.yes){Object.keys(defaults).forEach(function(k){L.Storage.set(key+k,defaults[k]);});L.Storage.set(key+'order',initial);scheduleRefresh();toast('Налаштування відновлено');}back();
  });
 });
}
function chooseQuality(){
 var selected=L.Storage.field('video_quality_default');
 menu('Якість програвача Lampa',[480,720,1080,1440,2160].map(function(n){return {title:n+'p',selected:+selected===n,q:n};}),function(i,back){
  L.Storage.set('video_quality_default',String(i.q));back();toast('Якість '+i.title);
 });
}

// One bounded queue for Skin's backdrops, logos and posters.
var cache={},saveTimer=0,queue=[],jobs={},loading=0,epoch=0,observer=null;
function cached(id){var item=cache[id];return item&&item.until>Date.now()?item:null;}
function saveCache(){
 clearTimeout(saveTimer);saveTimer=setTimeout(function(){
  var rows=Object.keys(cache).filter(cached).sort(function(a,b){return cache[b].until-cache[a].until;});
  rows.slice(150).forEach(function(k){delete cache[k];});
  try{L.Storage.set(key+'art',cache);}catch(e){}
 },900);
}
function clearCache(){epoch++;cache={};fanMemo={};idLookups={};queue=[];jobs={};clearTimeout(saveTimer);L.Storage.set(key+'art',{});scheduleRefresh();}
function apiGet(path,params,cb){
 var done=false,timer=setTimeout(function(){finish(null);},8500);
 function finish(data){if(done)return;done=true;clearTimeout(timer);cb(data||null);}
 try{L.Api.sources.tmdb.get(path,params,finish,function(){finish(null);});}catch(e){finish(null);}
}
function bestLogo(list){
 var a=(Array.isArray(list)?list:[]).filter(function(p){return p&&p.file_path;});
 return (a.find(function(p){return p.iso_639_1==='uk';})||a.find(function(p){return p.iso_639_1==='en';})||a[0]||{}).file_path;
}
function episode(c){
 var last=c.last_episode_to_air||{},s=+last.season_number,n=+(last.episode_number||c.episodes_released);
 if(c.source==='hikka_ua'&&c.seasons&&c.seasons[0]){
  var m=text(c.seasons[0].name).match(/\d+/);if(m)s=+m[0];
 }
 return n>0?(s>0?'S'+('0'+s).slice(-Math.max(2,String(s).length)): '')+'E'+(n<10?'0':'')+n:'';
}
function pump(){
 if(!config.enabled||restricted()){queue=[];jobs={};return;}
 if(loading>=2||!queue.length)return;
 var j=queue.shift(),id=j.id,stamp=epoch;
 function visibleJob(){return j.calls.some(function(x){return alive(x.node);});}
 if(!visibleJob()||config.light&&!j.frame){delete jobs[id];return pump();}
 loading++;
 var langs='null,uk,en,ja,zh';
 function valid(data){return data&&+data.id===j.tm&&!data.adult&&(!data.media_type||data.media_type===j.type);}
 function finish(data,frames){
  loading--;
  if(stamp===epoch&&jobs[id]===j){
   delete jobs[id];
   var img=data&&data.images||{},p=Array.isArray(img.posters)&&img.posters.find(function(i){return i&&i.iso_639_1==null;});
   var prior=cache[id]||{},external=externalArtIds(data||{});
   var info=cache[id]={video:prior.video,checkedIds:prior.checkedIds,
    external:{imdb:external.imdb||(prior.external||{}).imdb,tvdb:external.tvdb||(prior.external||{}).tvdb},
    resolved:true,until:Date.now()+(data||frames.length?86400000:30000),
    poster:p&&p.file_path,logo:bestLogo(img.logos),episode:episode(data||{}),frames:frames,
    frameRetry:j.frame&&!frames.length?Date.now()+30000:0};
   saveCache();
   if(config.enabled&&!restricted())j.calls.forEach(function(x){if(alive(x.node))x.fn(info);});
  }
  setTimeout(pump,80);
 }
 apiGet(j.path,{filter:{append_to_response:'images',include_image_language:langs}},function(data){
  if(data&&!valid(data))return finish(null,[]);
  var frames=data?wideFrames(data):[];
  if(!data||frames.length||!j.frame||!visibleJob()||stamp!==epoch||Array.isArray(data.images&&data.images.backdrops))
   return finish(data,frames);
  // Some builds ignore append_to_response and return only the main fields.
  apiGet(j.path+'/images',{filter:{include_image_language:langs}},function(images){
   finish(data,valid(images)?wideFrames({backdrops:images.backdrops,poster_path:data&&data.poster_path}):[]);
  });
 });
}
function requestArt(c,node,fn,priority,needFrame){
 var id=ident(c),tm=tmId(c),old=cached(id);
 if(old&&old.resolved&&(!needFrame||old.frameRetry>Date.now()||Array.isArray(old.frames)&&old.frames.length)){fn(old);return;}
 if((config.light&&!needFrame)||!tm||!/^\d+$/.test(String(tm))||restricted())return;
 if(!jobs[id]){
  if(queue.length>=24&&!priority)return;
  var type=tv(c)?'tv':'movie';
  jobs[id]={id:id,calls:[],tm:tm,type:type,path:type+'/'+tm};
  queue[priority?'unshift':'push'](jobs[id]);
 }
 if(needFrame)jobs[id].frame=true;
 jobs[id].calls.push({fn:fn,node:node});pump();
}
function title(box,c,area){
 var heading=el('div','sk-heading',name(c),box);
 if(!config.logo)return;
 function show(data){
  var url=safeImage(data.logo,'w500');
  if(!url||one(heading,'img'))return;
  var i=image(heading,'sk-logo',url,name(c));
  i.onload=function(){
   if(i.parentNode!==heading)return;
   heading.classList.add('sk-mark');if(heading.parentNode.classList.contains('sk-title-wrap'))heading.parentNode.classList.add('sk-show');
   if(heading.firstChild.nodeType===3)heading.removeChild(heading.firstChild);
  };
 }
 show({logo:c.logo_path||c.logo||bestLogo(c.images&&c.images.logos)||(cached(ident(c))||{}).logo});
 // A partial KB detail response may have a valid TMDB ID but no image set.
 // Use the same bounded artwork job as the backdrop, even in TV mode.
 var missingArt=area==='detail'&&c.kinobaza_id&&!c.images;
 if(!one(heading,'img')&&area!=='small')requestArt(c,heading,show,true,missingArt);
 return show;
}
var genres={28:'Бойовик',12:'Пригоди',16:'Анімація',35:'Комедія',80:'Кримінал',99:'Документальний',18:'Драма',10751:'Сімейний',14:'Фентезі',36:'Історія',27:'Жахи',10402:'Музика',9648:'Детектив',10749:'Мелодрама',878:'Фантастика',10770:'Телефільм',53:'Трилер',10752:'Війна',37:'Вестерн',10759:'Пригоди',10762:'Дитячий',10763:'Новини',10764:'Реаліті',10765:'Фантастика',10766:'Мелодрама',10767:'Ток-шоу',10768:'Війна'};
function genre(c,n){
 return (Array.isArray(c.genres)&&c.genres.length?c.genres:Array.isArray(c.genre_ids)?c.genre_ids:[]).map(function(g){
  return g&&text(g.name||genres[g.id||g]||(typeof g==='string'&&!/^\d+$/.test(g)?g:''));
 }).filter(Boolean).slice(0,n||2).join(' · ');
}
function quality(v){
 var s=String(v||'').toUpperCase();
 if(/2160|\bUHD\b|\b4K\b/.test(s))return '4K';
 if(/1080|\bFHD\b|FULL HD/.test(s))return 'FHD';
 if(/720|\bHD\b|WEB[- .]?DL|BLU[- ]?RAY/.test(s))return 'HD';
 if(/\b(TS|HDTS|CAM|HDCAM)\b/.test(s))return 'TS';
 if(/480|\bSD\b/.test(s))return 'SD';
 return '';
}
function videoQuality(c){
 return quality([c.release_quality,c.quality,c.video_quality,c.quality_label,c.resolution].join(' '))||(cached(ident(c))||{}).video||'';
}
function qualitySeen(c,listing){
 if(!c||!c.id||!listing||!config.badge)return;
 var next=quality(listing),id=ident(c);
 if(!next)return;
 var data=cached(id)||{};
 if(['','TS','SD','HD','FHD','4K'].indexOf(data.video||'')>=['','TS','SD','HD','FHD','4K'].indexOf(next))return;
 data.video=next;data.until=data.until||Date.now()+43200000;cache[id]=data;saveCache();
 all(d,'.sk-card').forEach(function(n){if(n.card_data&&ident(n.card_data)===id)styleCard(n);});
}
function score(c){var v=Number(c.vote_average||c.imdb_rating||c.rating);return v>0&&v<=10?v.toFixed(1):'';}
function facts(n,c,small){
 var rate=score(c),q=videoQuality(c);
 if(rate&&config.score)el('span','sk-rate'+(config.color?(+rate>=7?' sk-good':+rate<5?' sk-poor':' sk-mid'):''),(config.icons?'★ ':'')+rate,n);
 if(q&&config.badge)el('span','sk-quality'+(config.color?' sk-q'+q:''),(config.icons?'▰ ':'')+q,n);
 if(config.year&&year(c))el('span','sk-year',year(c),n);
 if(!small){
  if(!rate&&!q&&!year(c))el('span','',tv(c)?'Серіал':'Фільм',n);
  if(tv(c)&&c.number_of_seasons)el('span','',c.number_of_seasons+' сез.',n);
  else if(+c.runtime>0)el('span','',Math.floor(c.runtime/60)?Math.floor(c.runtime/60)+' год '+c.runtime%60+' хв':c.runtime+' хв',n);
  if(config.genre&&genre(c))el('span','',genre(c),n);
 }
}
function restoreCard(n){
 if(observer)observer.unobserve(n);
 n.classList.remove('sk-card','sk-noir','sk-grey','sk-episode','sk-has-quality','sk-has-rating');
 all(n,'.sk-cover,.sk-badges,.sk-genres,.sk-number').forEach(remove);
 delete n.__sk;delete n.__skLoad;
}
function styleCard(n){
 var c=n.card_data,view=one(n,'.card__view'),caption=one(n,'.card__title');
 if(!config.cards||!c||!view||!name(c)||c.gender!==undefined||c.known_for_department||c.media_type==='person'||!c.id){
  if(n.__sk)restoreCard(n);return;
 }
 var id=ident(c),a=cached(id)||{},sig=[id,name(c),year(c),score(c),videoQuality(c),episode(c),genre(c)].join('|');
 if(n.__sk===sig&&one(n,'.sk-badges'))return;
 restoreCard(n);n.__sk=sig;n.classList.add('sk-card');
 n.classList.toggle('sk-noir',config.noir);n.classList.toggle('sk-grey',config.grey);
 var box=el('div','sk-badges',null,n);
 if(caption)n.insertBefore(box,caption.nextSibling);
 facts(box,c,true);
 n.classList.toggle('sk-has-rating',!!one(box,'.sk-rate'));n.classList.toggle('sk-has-quality',!!one(box,'.sk-quality'));
 if(config.genre&&genre(c)&&caption){
  var g=el('div','sk-genres',genre(c));n.insertBefore(g,box.nextSibling);
 }
 function decorate(x){
  if(n.__sk!==sig||!n.card_data||ident(n.card_data)!==id)return;
  var ep=episode(c)||x.episode;
  if(tv(c)&&config.episodes&&ep&&!one(view,'.sk-number')){
   n.classList.add('sk-episode');el('span','sk-number',ep,view);
  }
  if(config.clean&&!n.classList.contains('card--wide')&&!one(view,'.sk-cover')){
   var p=(Array.isArray(c.images&&c.images.posters)?c.images.posters:[]).find(function(i){return i&&!i.iso_639_1;});
   image(view,'sk-cover',safeImage(p&&p.file_path||x.poster,'w342'));
  }
 }
 decorate(a);
 if(!config.light&&(config.clean||tv(c)&&config.episodes&&!episode(c))){
  n.__skLoad=function(){requestArt(c,n,decorate);};
  if(observer)observer.observe(n);else if(visible(n))n.__skLoad();
 }
}
function describe(box,c,people){
 if(!config.facts)return;
 var cast=[people&&people.cast,c.credits&&c.credits.cast,c.cast,c.kb_cast].find(function(a){return Array.isArray(a)&&a.length;});
 if(c.overview)el('div','sk-story',text(c.overview),box);
 if(cast)el('div','sk-cast',cast.slice(0,3).map(function(p){return text(typeof p==='string'?p:p&&(p.name||p.original_name));}).filter(Boolean).join('  ·  '),box);
}
function about(c,trigger){
 var prev=control(),body=el('div','sk-description',text(c.overview));
 if(L.Modal)L.Modal.open({title:text(name(c)),size:'medium',html:w.jQuery?w.jQuery(body):body,onBack:function(){L.Modal.close();if(prev)L.Controller.toggle(prev);focus(trigger);}});
}
// Measure the fixed activity layer, independent of UA Local's vertical card pan.
function fitDetail(box,root){
 var layer=box.closest('.layer--wheight'),content=box.closest('.scroll__content');
 var inset=content?parseFloat(w.getComputedStyle(content).paddingTop)||0:0;
 var top=Math.max(0,(layer||root).getBoundingClientRect().top);
 if(!layer)top+=parseFloat(w.getComputedStyle(root).paddingTop)||0;
 var room=w.innerHeight-top;
 if(layer&&layer.clientHeight)room=Math.min(room,layer.clientHeight);
 box.style.setProperty('--sk-inset',inset+'px');
 box.style.setProperty('--sk-room',Math.max(0,room)+'px');
}
// Keep artwork local to this activity. Lampa's global canvas uses a different
// crop and outlives the card. Dim the image over an opaque base on scroll.
function detailBackground(a,box,showLogo){
 var native=one(a.root,'img.full-start__background'),layer;
 if(config.backdrop){
  var surface=one(box,'.full-start-new__body,.full-start__body')||box;
  layer=el('div','sk-detail-art');surface.insertBefore(layer,surface.firstChild);
 }else{
  if(!catalogCard(a.c)||w.innerWidth<=790)return;
  if(!native&&L.Storage.field&&L.Storage.field('light_version'))return;
  var host=native&&native.parentNode||one(a.root,'.full')||a.root;
  layer=el('div','full-start__background sk-page-art');
  host.insertBefore(layer,host.firstChild);
 }
 if(!catalogFrame(layer,a.c,'detail',native,function(img,ref){
  if(layer.classList.contains('sk-page-art'))layer.classList.add('loaded');
  else if(catalogCard(a.c))a.root.classList.add('sk-frame-base');
  // Older KB cards may only acquire a verified ID during backdrop lookup.
  if(showLogo&&ref&&a.c.kinobaza_id&&!tmId(a.c))showLogo(cached(ident(ref))||{});
 })){
  remove(layer);box.classList.add('sk-clear');
 }
}
function fullScreen(a){
 var box=one(a.root,'.full-start-new,.full-start');
 if(!box||!config.details||!a.c||one(box,'.sk-synopsis'))return;
 var c=a.c,right=one(box,'.full-start-new__right,.full-start__right')||box;
 var headline=one(right,'.full-start-new__title,.full-start__title'),bar=one(right,'.full-start-new__buttons,.full-start__buttons');
 if(!headline&&!bar)return;
 box.classList.add('sk-detail');box.classList.toggle('sk-mono',config.backdrop&&config.detailMono);
 box.classList.toggle('sk-clear',!config.backdrop);
 box.classList.toggle('sk-zoom',String(config.scale)==='150');
 box.classList.toggle('sk-edge',config.scale==='full');
 if(config.scale==='full')fitDetail(box,a.root);
 var showLogo;
 if(headline&&config.logo){
  var sit=el('div','sk-title-wrap');headline.parentNode.insertBefore(sit,headline);showLogo=title(sit,c,'detail');
 }
 detailBackground(a,box,showLogo);
 var info=el('div','sk-synopsis');
 var point=one(right,'.full-start-new__reactions')||bar;
 if(point)point.parentNode.insertBefore(info,point);else right.appendChild(info);
 if(config.genre&&genre(c,3)){
  var chips=el('div','sk-chips',null,info);
  genre(c,3).split(' · ').forEach(function(t){el('span','',t,chips);});
 }
 describe(info,c,a.persons);
 if(config.facts&&c.overview&&bar)button(bar,'Опис',function(n){about(c,n);},'info','sk-info full-start__button');
 var line=one(right,'.full-start-new__rate-line,.full-start__rate-line');
 if(line&&config.badge&&videoQuality(c))el('div','sk-quality sk-detail-q',videoQuality(c),line);
}
function clearDetails(){
 all(d,'.sk-frame-base').forEach(function(n){n.classList.remove('sk-frame-base');});
 all(d,'.sk-behind-frame').forEach(function(n){n.classList.remove('sk-behind-frame');});
 all(d,'.sk-detail').forEach(function(n){
  n.classList.remove('sk-detail','sk-mono','sk-lit','sk-clear','sk-zoom','sk-edge');
  n.style.removeProperty('--sk-inset');n.style.removeProperty('--sk-room');
 });
 all(d,'.sk-detail-art,.sk-page-art,.sk-title-wrap,.sk-info,.sk-synopsis,.sk-detail-q').forEach(remove);
}

// Each row participates in Lampa's vertical main.items navigation.
var stations={8:'Netflix',9:'Prime Video',337:'Disney+',1899:'HBO Max',350:'Apple TV+',210:'Megogo',283:'Crunchyroll',2303:'Paramount+',386:'Peacock',15:'Hulu',11:'MUBI',43:'Starz',526:'AMC+',520:'Discovery+',87:'Acorn TV',n77:'Syfy',n2076:'Paramount Network',n3515:'U&Alibi',2:'Apple TV Store',3:'Google Play',35:'Rakuten TV',167:'Netflix Kids',119:'Amazon Prime Video',n49:'HBO',n174:'AMC',n6:'NBC',n16:'CBS',n2:'ABC',n88:'FX',n4:'BBC One',n493:'BBC America',n64:'Discovery',n19:'FOX',n213:'Netflix Originals',n1024:'Amazon Originals',n2739:'Disney Originals',n2552:'Apple Originals',n318:'Starz',n193:'MTV',n67:'Showtime',n44:'Disney Channel',n56:'Cartoon Network',n94:'TV Tokyo',n1:'Fuji TV',n866:'tvN',n97:'MBC',n99:'SBS'};
var initial=['8','9','337','1899','350','210','283'];
function order(){
 var a=L.Storage.get(key+'order',initial);
 return (Array.isArray(a)?a:initial).filter(function(id,i,arr){return Object.prototype.hasOwnProperty.call(stations,id)&&arr.indexOf(id)===i;});
}
function studioPicker(){
 var a=order().slice(),ids=a.concat(Object.keys(stations).filter(function(k){return a.indexOf(k)<0;}));
 function show(id){
  menu('Платформи й телеканали',ids.map(function(k){return {id:k,title:(a.indexOf(k)>=0?'✓  ':'')+stations[k],subtitle:k.charAt(0)==='n'?'Телеканал · серіали':'Платформа',selected:id===k};}),function(entry){
   var k=entry.id,i=a.indexOf(k),actions=[{title:i<0?'Додати':'Приховати'}];
   if(i>0)actions.push({title:'Пересунути ліворуч',step:-1});
   if(i>=0&&i<a.length-1)actions.push({title:'Пересунути праворуч',step:1});
   menu(stations[k],actions,function(v){
    if(i>=0)a.splice(i,1);
    if(v.step)a.splice(i+v.step,0,k);else if(i<0)a.push(k);
    write('order',a);
    ids=a.concat(Object.keys(stations).filter(function(id){return a.indexOf(id)<0;}));show(k);
   },function(){show(k);});
  },function(){L.Controller.toggle('settings_component');});
 }
 show(a[0]);
}
var studioRequest=0,watchRequest=null;
var ukChannels={8:'netflix',9:'prime',119:'prime',210:'megogo',35:'rakuten',2:'itunes',3:'playmarket'};
function afterOpen(a){
 if(!watchRequest||!a||!a.c)return;
 var x=watchRequest;
 if(Date.now()>x.until){watchRequest=null;return;}
 if(ident(a.c)!==x.id&&!(x.kb&&+a.c.kinobaza_id===x.kb))return;
 watchRequest=null;
 var b=one(a.root,'.ual-full-search');
 if(b&&visible(b))activate(b);
}
function catalog(id){
 var model={type:id.charAt(0)==='n'||id==='87'?'tv':'movie',sort:'popularity.desc',year:'',genre:''},page=current(),prev=control();
 function show(){
  var actions=[{title:'Відкрити каталог',go:true}];
  if(ukChannels[id]&&L.Api.sources.kbua_channels)actions.push({title:'КіноБаза · українська озвучка',kb:true});
  if(id.charAt(0)!=='n')actions.push({title:'Тип',subtitle:model.type==='movie'?'Фільми':'Серіали',k:'type'});
  actions.push({title:'Сортування',subtitle:sorts[model.sort],k:'sort'},{title:'Жанр',subtitle:genres[model.genre]||'Усі',k:'genre'},{title:'Рік',subtitle:model.year||'Усі',k:'year'});
  menu(stations[id],actions,function(x){
   if(x.kb){L.Controller.toggle(prev);if(!restricted())L.Activity.push({title:stations[id],component:'category_full',source:'kbua_channels',url:'kbua_channels_'+ukChannels[id],page:1});return;}
   if(x.go){L.Controller.toggle(prev);launch();return;}
   var values=x.k==='sort'?sorts:x.k==='type'?{movie:'Фільми',tv:'Серіали'}:x.k==='genre'?genres:{};
   var options=Object.keys(values).map(function(k){return {title:values[k],v:k,selected:k===model[x.k]};});
   if(x.k==='year')for(var y=new Date().getFullYear()+1;y>=1950;y--)options.push({title:String(y),v:String(y),selected:String(y)===model.year});
   if(x.k==='year'||x.k==='genre')options.unshift({title:'Усі',v:''});
   menu(x.title,options,function(o){model[x.k]=o.v;if(x.k==='type')model.genre='';show();},show);
  },function(){L.Controller.toggle(prev);});
 }
 function launch(provider){
  if(id==='210'&&!provider){
   var ticket=++studioRequest;
   apiGet('watch/providers/'+model.type,{},function(data){
    if(!config.enabled||ticket!==studioRequest||current().activity!==page.activity)return;
    var match=(data&&data.results||[]).find(function(p){return /megogo/i.test(p.provider_name);});
    if(match&&+match.provider_id)launch(match.provider_id);
    else if(L.Api.sources.kbua_channels&&!restricted())L.Activity.push({title:stations[id],component:'category_full',source:'kbua_channels',url:'kbua_channels_megogo',page:1});
    else toast('TMDB не повернув каталог MEGOGO');
   });return;
  }
  var request=++studioRequest,channel=id.charAt(0)==='n',filter=channel?{with_networks:id.slice(1)}:{with_watch_providers:provider||id,watch_region:config.region};
  if(model.year)filter[model.type==='movie'?'primary_release_year':'first_air_date_year']=model.year;
  if(model.genre)filter.with_genres=model.genre;
  if(model.sort==='vote_average.desc')filter['vote_count.gte']=10;
  var obj={title:stations[id],source:'tmdb',component:'category_full',page:1,url:'discover/'+model.type,sort_by:model.sort,filter:filter};
  function go(){
   if(!config.enabled||restricted()||current().activity!==page.activity||request!==studioRequest)return;
   L.Activity.push(obj);
  }
  if(channel||config.region==='US')return go();
  var query=Object.keys(filter).map(function(k){return k+'='+encodeURIComponent(filter[k]);}).join('&');
  apiGet(obj.url+'?'+query,{page:1},function(data){
   if(current().activity!==page.activity||request!==studioRequest||!config.enabled)return;
   if(data&&data.total_results===0){filter.watch_region='US';obj.title+=' · США';toast('У вибраному регіоні порожньо. Відкриваю каталог США.');}
   go();
  });
 }
 var sorts={'popularity.desc':'Популярність','vote_average.desc':'Оцінка','vote_count.desc':'Кількість голосів'};
 show();
}
function homeRow(h,type,index){
 var main=h.main,C=L.Controller,n=el('div','sk-home sk-'+type),ctl='skin_ua_'+type;
 var row={render:function(js){return js===false&&w.jQuery?w.jQuery(n):n;},destroy:function(){remove(n);},toggle:toggle};
 var last,active=main.items[main.active],target=raw(main.items[index].render(true));
 target.parentNode.insertBefore(n,target);main.items.splice(index,0,row);
 if(active&&!h.top)main.active=main.items.indexOf(active);
 function remember(e){
  var b=e.target.closest('.selector');if(!b||!n.contains(b))return;
  last=b;
  if(C.own&&C.own(row))main.active=main.items.indexOf(row);
  var track=b.parentNode;
  if(type==='platforms'){
   var x=b.offsetLeft-track.offsetLeft;
   if(x<track.scrollLeft+6)track.scrollLeft=Math.max(0,x-8);
   if(x+b.offsetWidth>track.scrollLeft+track.clientWidth-6)track.scrollLeft=x+b.offsetWidth-track.clientWidth+8;
  }
 }
 n.addEventListener('hover:focus',remember,true);n.addEventListener('focusin',remember);
 function shift(dir){
  var list=all(n,'.selector').filter(visible),idx=list.indexOf(one(n,'.selector.focus')||last);
  if(list[idx+dir]){last=list[idx+dir];focus(last,n);}
  else if(dir<0)main.emit('left');
  else if(type==='hero'&&h.next)h.next(1);
 }
 function toggle(){
  var i=main.items.indexOf(row);if(i<0||!alive(n))return;
  main.active=i;
  if(main.scroll&&main.scroll.update)main.scroll.update(n);
  C.add(ctl,{link:row,toggle:function(){
   C.collectionSet(n);last=visible(last)?last:one(n,'.selector');focus(last,n);
  },left:function(){shift(-1);},right:function(){shift(1);},
  up:function(){main.emit('up');},down:function(){main.emit('down');},back:function(){main.emit('back');}});
  C.toggle(ctl);
 }
 h.rows.push({item:row,node:n,ctl:ctl});
 return n;
}
function viewCard(c,play){
 if(!c||!c.id||restricted())return;
 watchRequest=null;var copy=Object.assign({},c);
 if(play&&!(w.lampa_settings&&w.lampa_settings.read_only)){
  var links=[].concat(L.Manifest&&L.Manifest.plugins||[]),plugin=links.find(function(p){return p&&p.type==='video'&&typeof p.onContextLauch==='function'&&L.Component&&L.Component.get(p.component);});
  if(plugin){try{plugin.onContextLauch(copy);return;}catch(e){report(e);}}
  if(L.Component&&L.Component.get('uakino_online')){L.Activity.push({component:'uakino_online',movie:copy,title:name(copy),url:'',page:1});return;}
  watchRequest={id:ident(c),kb:+c.kinobaza_id,until:Date.now()+10000};
 }
 L.Activity.push({component:'full',source:copy.source||'tmdb',method:copy.method||(tv(copy)?'tv':'movie'),id:copy.id,card:copy,url:''});
}
function nativeCards(root){
 var out=[];
 all(root,'.card').some(function(e){if(e.card_data&&e.card_data.id)out.push(e.card_data);return out.length>=60;});
 return out;
}
function buildSlider(h,n,local){
 var cards=[],index=0,paused=!config.rotate;
 var media=el('div','sk-hero-bg',null,n),copy=el('div','sk-copy',null,n),tag=el('div','sk-kicker',null,copy);
 var memo=el('div','sk-data',null,copy),tools=el('div','sk-actions',null,copy);
 var nav=el('div','sk-arrows',null,n),ticks=el('div','sk-ticks',null,n);
 var titles={local:'З вашого каталогу',trends:'Сьогодні у тренді',cinema:'Скоро в кіно',now:'Зараз у кіно',recommend:'Рекомендуємо',resume:'Продовжити перегляд'};
 var source='local';
 n.classList.toggle('sk-mono',config.heroMono);
 n.classList.toggle('sk-edge',config.scale==='full');
 button(tools,'Детальніше',function(){viewCard(cards[index]);},'info','sk-main');
 button(tools,'Дивитися',function(){viewCard(cards[index],true);},'play');
 var mark=button(tools,'Закладка',function(){
  var c=cards[index];if(!c||!L.Favorite)return;
  var f=L.Favorite;
  if(f.toggle)f.toggle('book',Object.assign({},c));
  else if(f.check(c).book)f.remove('book',c);else f.add('book',Object.assign({},c));
  updateMark();
 },'add');
 function updateMark(){
  if(!cards[index]||!L.Favorite||!L.Favorite.check)return;
  var on=!!(L.Favorite.check(cards[index])||{}).book;
  mark.setAttribute('aria-pressed',String(on));mark.replaceChild(glyph(on?'saved':'add'),mark.firstChild);
  mark.setAttribute('aria-label',on?'Зняти закладку':'Додати до закладок');
 }
 h.updateMark=updateMark;
 button(nav,'Попередній слайд',function(){step(-1);},'left');
 var number=el('div','sk-index',null,nav);
 button(nav,'Наступний слайд',function(){step(1);},'right');
 var pause=button(nav,paused?'Запустити слайдер':'Зупинити слайдер',function(){
  paused=!paused;pause.replaceChild(glyph(paused?'play':'pause'),pause.firstChild);
  pause.setAttribute('aria-label',paused?'Запустити слайдер':'Зупинити слайдер');timer();
 },paused?'play':'pause');
 function timer(){
  clearTimeout(h.timer);
  if(!paused&&cards.length>1&&home===h&&h.active)h.timer=setTimeout(function(){
   if(!h.active||home!==h||!alive(n))return;
   var a=current();
   if(d.hidden||!homePage(a)||rootOf(a)!==h.root||/player|modal|select|settings|keyboard|keybord|screensaver/.test(control()))return timer();
   step(1);
  },1000*(Number(config.delay)||15));
 }
 function show(){
  var c=cards[index];if(!c)return;
  media.__skFrame=null;media.textContent='';catalogFrame(media,c,'hero');
  put(tag,titles[source]);memo.textContent='';
  title(memo,c,'hero');facts(el('div','sk-facts',null,memo),c);
  if(c.overview)el('div','sk-story',text(c.overview),memo);
  put(number,('0'+(index+1)).slice(-2)+' / '+('0'+cards.length).slice(-2));
  all(ticks,'i').forEach(function(t,i){t.classList.toggle('sk-on',i===index);});
  nav.hidden=cards.length<2;updateMark();timer();
 }
 function step(dir){if(cards.length){index=(index+cards.length+dir)%cards.length;show();}}
 function replace(rows,from){
  if(h!==home||!Array.isArray(rows))return;
  var seen={},list=[];
  rows.some(function(c){
   if(!c||!c.id||!name(c)||c.media_type==='person'||c.adult||c.known_for_department||seen[ident(c)])return false;
   seen[ident(c)]=true;list.push(c);return list.length>=Number(config.count);
  });
  if(!list.length)return;
  var selected=cards[index]&&ident(cards[index]);
  index=Math.max(0,list.findIndex(function(c){return ident(c)===selected;}));
  cards=list;source=from;ticks.textContent='';
  cards.forEach(function(){el('i','',null,ticks);});show();
 }
 // Some Lampa builds mount a single card before the other rows arrive.
 h.extend=function(){
  if(source!=='local'||cards.length>=+config.count)return;
  var more=nativeCards(h.root);
  if(more.length<=h.seen)return;
  h.seen=more.length;
  replace(more,'local');
 };
 h.seen=local.length;h.timerStart=timer;h.next=step;
 replace(local,'local');
 function feed(r){replace(r&&r.results,config.feed);}
 var path={trends:'trending/all/day',cinema:'movie/upcoming',now:'movie/now_playing'}[config.feed];
 if(path)apiGet(path,{page:1},feed);
 else if(config.feed==='resume'&&L.Favorite.continues)replace(L.Favorite.continues('all'),'resume');
 else if(config.feed==='recommend'&&L.Recomends&&L.Recomends.page)L.Recomends.page({page:1,media:'all'},feed,function(){});
}
function dropHome(){
 var h=home;if(!h)return;
 home=null;clearTimeout(h.timer);
 var m=h.main,old=m.items&&m.items[m.active],owned=false;
 h.rows.forEach(function(r){
  var i=m.items?m.items.indexOf(r.item):-1;if(i>=0)m.items.splice(i,1);
  remove(r.node);
  if(L.Controller.own&&L.Controller.own(r.item))owned=true;
  L.Controller.add(r.ctl,{toggle:function(){L.Controller.toggle('content',true);}});
 });
 if(!m.items)return;
 m.active=Math.max(0,m.items.indexOf(old));
 if(owned&&alive(h.root)&&m.items.length&&current().component==='main')L.Controller.toggle('content');
}
function homePage(a){
 return a&&a.component==='main'&&(!a.source||/^(tmdb|cub|kbua_channels)$/.test(a.source));
}
function installHome(a){
 if(!homePage(a)||restricted()||!config.enabled)return;
 var m=a.activity&&a.activity.component,r=rootOf(a);
 if(!m||!Array.isArray(m.items)||!m.scroll||!m.emit||!m.items.length||!r||!alive(r))return;
 if(home&&home.main===m){
  if(!home.active){home.active=true;if(home.timerStart)home.timerStart();if(home.updateMark)home.updateMark();}
  if(home.extend)home.extend();
  return;
 }
 if(home)dropHome();
 var first=m.items[0],f=first.render&&raw(first.render(true));
 if(!f||!r.contains(f))return;
 var local=nativeCards(r);
 if(config.hero&&!local.length)return;
 var top=!m.active&&(!m.scroll.position||!m.scroll.position());
 var h=home={root:r,main:m,active:true,top:top,rows:[]};
 if(config.hero&&local.some(function(c){return !c.adult&&name(c)&&!c.known_for_department&&c.media_type!=='person';}))buildSlider(h,homeRow(h,'hero',0),local);
 var ids=order();
 if(config.studios&&ids.length){
  var rail=homeRow(h,'platforms',h.rows.length);
  el('div','sk-rail-title','Платформи й канали',rail);
  var line=el('div','sk-brands',null,rail);
  ids.forEach(function(id){
   var tile=button(line,stations[id],function(){catalog(id);},null,'sk-brand');
   tile.setAttribute('data-station',id);
  });
 }
 if(top&&h.rows.length&&L.Controller.own&&L.Controller.own(first))h.rows[0].item.toggle();
}

// Native selectors keep their original event handlers and playback URLs.
var filterIndex=new WeakMap(),filterProxy,originalFilter;
function hookFilters(){
 if(!config.enabled||!config.online){
  if(filterProxy&&L.Filter===filterProxy)L.Filter=originalFilter;
  return;
 }
 if(!w.Proxy||!w.Reflect||!Reflect.construct||!L.Filter||filterProxy&&L.Filter===filterProxy)return;
 originalFilter=L.Filter;
 filterProxy=new Proxy(originalFilter,{construct:function(F,args,ctor){
  var f=Reflect.construct(F,args,ctor);
  try{if(f.get&&f.render){var node=raw(f.render());if(node)filterIndex.set(node,f);}}catch(e){}
  return f;
 }});
 L.Filter=filterProxy;
}
function getFilter(area){
 var n=one(area,'.torrent-filter');
 while(n&&n!==area){if(filterIndex.has(n))return filterIndex.get(n);n=n.parentNode;}
 var a=current(),m=a.activity&&a.activity.component;
 return m&&m.filter&&typeof m.filter.get==='function'?m.filter:null;
}
function percent(n){
 var a=one(n,'.ual-meter,[aria-valuenow]'),b=one(n,'.time-line > div,.uakino-online__progress > div');
 var v=a&&a.getAttribute('aria-valuenow')||b&&b.style.width||n.getAttribute('data-progress');
 return Math.min(100,Math.max(0,parseFloat(v)||0))|| (one(n,'.online-prestige__viewed,.uakino-online__viewed')?100:0);
}
function getRows(scope){
 var nodes=all(scope.root,scope.kind==='local'?'.ual-tile':scope.kind==='fresh'?'.uakino-online__item':'.online-prestige--full,.online-prestige--folder');
 return nodes.filter(function(n){return visible(n)&&!n.matches('.disabled,.online-prestige--soon,[aria-disabled="true"]');}).map(function(n,i){
  var digit=one(n,'.online-prestige__episode-number,.ual-row b,.uakino-online__number'),label=one(n,'.online-prestige__title,.ual-caption,.uakino-online__title');
  var num=digit&&digit.textContent.match(/\d+/),p=percent(n);
  return {node:n,num:num?Number(num[0]):i+1,pct:p,done:p>=threshold(),title:text(label&&label.textContent||n.getAttribute('title')||'').slice(0,88)};
 });
}
function threshold(){var v=+L.Storage.get('sync_threshold',90);return v>=1&&v<=100?v:90;}
function progress(a){
 var rows=getRows(a),next=rows.find(function(r){return r.pct>0&&!r.done;})||rows.find(function(r){return !r.done;})||rows[0];
 var done=rows.filter(function(r){return r.done;}).length;
 var activeSeason=one(a.root,'.ual-seasons [aria-pressed=true],.uakino-online__season.active');
 var season=activeSeason&&text(activeSeason.textContent).replace(/\D/g,'');
 if(!season&&a.filter){
  var group=(a.filter.get('filter')||[]).find(function(g){return g.stype==='season';});
  var active=group&&group.items&&group.items.find(function(i){return i.selected;});
  if(active)season=text(active.title).replace(/\D/g,'');
 }
 return {rows:rows,next:next,done:done,season:season,serial:tv(a.c)||!!one(a.root,'.online-prestige__episode-number,.ual-seasons [data-season]')};
}
function runNative(a,r,fresh){
 if(!r||!alive(r.node))return;
 if(fresh)pendingStart={id:ident(a.c),until:Date.now()+12000,activity:current().activity,episode:r.num,serial:tv(a.c)};
 else pendingStart=null;
 activate(r.node);
}
function restart(e){
 var p=pendingStart;pendingStart=null;
 if(!p||!config.enabled||!config.online||Date.now()>p.until||current().activity!==p.activity)return;
 var v=e&&e.data,t=v&&v.timeline;if(!t||v.iptv||v.torrent_hash||v.trailer)return;
 if(v.card&&v.card.id&&ident(v.card)!==p.id)return;
 if(p.serial&&+(v.episode||t.episode)>0&&+(v.episode||t.episode)!==p.episode)return;
 // Only the start position for this playback. Do not delete the saved time.
 v.timeline=Object.assign({},t,{time:0,percent:0});
}
function pickEpisode(a,anchor){
 var state=progress(a);
 if(!state.rows.length)return;
 menu(state.serial?'Вибрати серію':'Вибрати файл',state.rows.map(function(r){
  return {title:(r.done?'✓  ':'')+(state.serial?'E'+r.num+'  ':'')+(r.title||'Варіант '+r.num),subtitle:r.pct?Math.round(r.pct)+'%':'',selected:r===state.next,item:r};
 }),function(o,back){back();if(o.item&&alive(o.item.node)){focus(o.item.node,a.root);runNative(a,o.item);}},function(){
  if(a.prev)L.Controller.toggle(a.prev);focus(anchor,a.root);
 });
}
function setLayout(a,btn){
 var v=config.layout==='grid'?'list':'grid';config.layout=v;L.Storage.set(key+'layout',v);
 a.root.setAttribute('data-sk-layout',v);schedule();put(one(btn,'span'),v==='grid'?'Список':'Плитки');
}
function options(a){
 var items=a.filter&&a.filter.get('sort');
 return Array.isArray(items)?items.filter(function(x){return x&&!x.separator&&!x.hide&&(x.title||x.source);}):[];
}
function sourceName(i){return text(i&&(i.source||i.title));}
function selectSource(a,i){
 if(!a.filter||typeof a.filter.onSelect!=='function'||!options(a).some(function(item){return item===i;}))return;
 clearTimeout(a.tick);a.tick=0;
 a.attempted[sourceName(i)]=true;
 if(a.filter.selected)a.filter.selected(a.filter.get('sort'),i);
 a.filter.onSelect('sort',i);
}
function readSources(a){
 var list=options(a),active=list.find(function(i){return i.selected;});
 if(active)a.attempted[sourceName(active)]=true;
 var voice=one(a.more,'.sk-track[aria-pressed=true]');
 var currentVoice=voice&&text(voice.textContent);
 put(a.status,[currentVoice,active&&text(active.title||active.source)].filter(Boolean).join('  ·  '));
 if(!config.hop||a.stop||!active||a.count>=3||a.kind!=='lamp'||!a.filter||!a.filter.onSelect||a.rows.length||!one(a.root,'.online-empty,.empty__title,.empty__text')){
  clearTimeout(a.tick);a.tick=0;a.cancel.hidden=true;return;
 }
 if(a.tick)return;
 var next=list.find(function(i){return !i.selected&&!i.ghost&&!a.attempted[sourceName(i)]&&(i.ghost===false||quality(i.quality||i.title));});
 if(!next)return;
 a.cancel.hidden=false;
 put(one(a.cancel,'span'),'Скасувати перехід · '+sourceName(next));
 a.tick=setTimeout(function(){
  a.tick=0;a.cancel.hidden=true;
  if(a!==online||a.stop||!alive(a.root)||getRows(a).length||!active.selected||!visible(one(a.root,'.online-empty,.empty__title,.empty__text'))||/modal|select|player|settings/.test(control()))return;
  a.count++;selectSource(a,next);
 },5000);
}
// Inline selectors delegate to the online provider. No second results window.
function syncFilters(a){
 if(a.kind!=='lamp')return;
 a.filter=getFilter(a.root);
 var f=a.filter,groups=f&&f.get('filter'),list=options(a);
 if(!Array.isArray(groups))groups=[];
 var sig=JSON.stringify(groups.map(function(g){return [g.stype,(g.items||[]).map(function(i){return [i.title,i.selected,i.hide];})];}).concat(
  list.map(function(i){return [i.title,i.source,i.quality,i.selected,i.ghost];})));
 var toolbar=one(a.root,'.explorer__files-head');
 var canFold=!!(toolbar&&f&&f.onSelect&&groups.length&&groups.every(function(g){
  return /^(season|voice|quality)$/.test(g.stype)&&g.items&&g.items.length;
 })&&!one(toolbar,'.selector:not(.filter--search):not(.filter--sort):not(.filter--filter):not(.hide)'));
 a.root.classList.toggle('sk-inline-filters',canFold);
 sig+=String(canFold);
 if(a.signature===sig&&a.toolbar===toolbar)return;
 a.toolbar=toolbar;
 var former=one(a.more,'.focus'),idx=all(a.more,'.selector').indexOf(former);
 a.signature=sig;a.more.textContent='';
 if(!f||!f.onSelect)return;
 ['season','voice','quality'].forEach(function(k){
  var g=groups.find(function(v){return v.stype===k;});
  if(!g||!Array.isArray(g.items))return;
  var row=el('div','sk-options sk-opt-'+k,null,a.more);
  g.items.forEach(function(i,j){
   if(!i||i.hide||i.separator)return;
   var t=text(i.title||i.name||j+1);
   if(k==='season'&&/^\d+$/.test(t))t='Сезон '+t;
   var opt=button(row,t,function(){
    if(a!==online||!a.filter)return;
    var now=(a.filter.get('filter')||[]).find(function(v){return v.stype===k;});
    if(!now||!now.items||!now.items[j])return;
    var item=now.items[j];if(item.selected)return;
    a.filter.onSelect('filter',now,item.index==null?Object.assign({},item,{index:j}):item);
    schedule();
   },null,k==='voice'?'sk-track':'sk-option');
   opt.setAttribute('aria-pressed',String(!!i.selected));
   if(config.signals&&i.ghost===false)opt.classList.add('sk-available');
  });
 });
 if(list.length){
  var selected=list.find(function(i){return i.selected;});
  button(a.more,'Джерело · '+(selected?text(selected.title||selected.source):'Вибрати')+' ▾',function(n){
   var prev=control();
   menu('Джерело',options(a).map(function(i){return {title:text(i.title||i.source),subtitle:config.signals?(i.ghost?'Без результату':quality(i.quality||i.title)||(i.ghost===false?'Доступне':'')):'',selected:!!i.selected,item:i};}),function(x,back){back();if(a===online)selectSource(a,x.item);},function(){L.Controller.toggle(prev);focus(n,a.root);});
  });
 }
 if(canFold&&one(toolbar,'.filter--search:not(.hide)'))button(a.more,'Уточнити назву',function(){
  activate(one(a.root,'.explorer__files-head .filter--search'));
 });
 appendButtons(a.more);
 if(idx>=0&&a.prev!==control()&&!/select|modal|player/.test(control())){
  var nodes=all(a.more,'.selector');focus(nodes[Math.min(idx,nodes.length-1)],a.root);
 }
}
function appendButtons(box){
 var nodes=all(box,'.selector').filter(visible);
 if(!nodes.length||!L.Controller.collectionAppend||/select|player|settings|keybord|keyboard/.test(control()))return;
 var collection=w.Navigator&&w.Navigator._collection;
 if(Array.isArray(collection))nodes=nodes.filter(function(n){return collection.indexOf(n)<0;});
 if(nodes.length)L.Controller.collectionAppend(nodes);
}
function onlineHeader(a){
 var scope=a.root;
 var anchor=a.kind==='local'?one(scope,'.ual-meta,.ual-grid'):a.kind==='fresh'?one(scope,'.uakino-online__head,.uakino-online__item'):one(scope,'.explorer__files-body .torrent-list,.explorer__files-body .scroll__body');
 if(!anchor||!config.cover){a.root.classList.remove('sk-inline-filters');return;}
 if(!alive(a.head)){
  var box=a.head=el('div','sk-online-head');
  if(a.kind==='lamp')anchor.insertBefore(box,anchor.firstChild);else anchor.parentNode.insertBefore(box,anchor);
  var panel=el('div','sk-scene',null,box);
  box.classList.toggle('sk-mono',config.onlineMono);
  if(config.onlinePic&&frame(panel,a.c,'online'))panel.classList.add('sk-with-image');
  if(config.fade)panel.classList.add('sk-fade');
  var body=el('div','sk-online-copy',null,panel);

  if(a.c&&name(a.c))title(body,a.c,a.kind==='local'?'small':'online');
  var meta=el('div','sk-facts',null,body);
  a.summary=el('span','sk-season-tag','',meta);
  facts(meta,a.c,true);
  if(config.genre&&genre(a.c,3)){
   var chips=el('div','sk-chips',null,body);
   genre(a.c,3).split(' · ').forEach(function(t){el('span','',t,chips);});
  }
  if(config.facts&&a.c.overview)el('div','sk-story',text(a.c.overview),body);
  a.bar=el('div','sk-total',null,panel);a.fill=el('div','',null,a.bar);
  var tools=el('div','sk-actions',null,body);
  a.go=button(tools,'Дивитися',function(){runNative(a,progress(a).next);},'play','sk-main');
  a.status=el('div','sk-source-note','',tools);
  a.more=el('div','sk-more',null,box);
  tools=el('div','sk-actions sk-tools',null,box);
  a.counter=el('div','sk-overall','',tools);
  a.start=button(tools,'З початку',function(){runNative(a,progress(a).next,true);});
  a.pick=button(tools,'Серії',function(n){a.prev=control();pickEpisode(a,n);});
  button(tools,config.layout==='grid'?'Список':'Плитки',function(n){setLayout(a,n);});
  a.cancel=button(tools,'Скасувати',function(){a.stop=true;clearTimeout(a.tick);a.cancel.hidden=true;});
  a.cancel.hidden=true;

  a.signature=null;a.groups=null;a.ready=false;
  box.addEventListener('hover:focus',function(e){
   if(!e.target.matches('.sk-btn'))return;
   var host=box.closest('.scroll');
   if(host&&host.Scroll&&host.Scroll.update)host.Scroll.update(e.target.closest('.sk-options')||e.target.closest('.sk-scene')||e.target,true);
  },true);
 }
 syncFilters(a);
 var state=progress(a),r=state.next,total=state.rows.length;
 a.rows=state.rows;
 var play=!r?'Дивитися':r.pct&&!r.done?'Продовжити':state.done&&state.done<total?'Наступна':state.done===total?'Повторити':'Дивитися';
 var message=!total?(one(scope,'.online-empty,.empty__title')?'Немає результатів':'Пошук джерел…'):state.serial?
  (state.season?'Сезон '+state.season+'   ·   ':'')+'Переглянуто '+state.done+' з '+total+'   ·   Залишилось '+(total-state.done):'Доступно варіантів · '+total;
 put(a.summary,state.serial?(state.season?'Сезон '+state.season:'Серіал'):'Фільм');
 put(a.counter,message);put(one(a.go,'span'),play+(r&&state.serial?' · E'+r.num:''));
 a.go.hidden=!r;a.start.hidden=!r||!r.pct||r.done;a.pick.hidden=total<2;
 put(one(a.pick,'span'),state.serial?'Вибрати серію':'Вибрати файл');
 a.bar.hidden=!r;a.fill.style.width=(!r?0:state.serial?100*state.rows.reduce(function(sum,x){return sum+(x.done?1:x.pct/100);},0)/total:r.pct)+'%';
 readSources(a);
 var buttons=all(a.head,'.selector').map(function(n){return +n.hidden;}).join('');
 if(!a.ready||a.buttons!==buttons){a.ready=true;a.buttons=buttons;appendButtons(a.head);}
 qualitySeen(a.c,all(scope,'.online-prestige__quality,.uakino-online__quality,.ual-quality').map(function(k){return k.textContent;}).join(' '));
}
function closeOnline(){
 if(!online)return;
 var a=online;online=null;
 clearTimeout(a.tick);remove(a.head);
 all(a.root,'.sk-grid,.sk-row').forEach(function(n){n.classList.remove('sk-grid','sk-row');});
 a.root.classList.remove('sk-online','sk-wide','sk-inline-filters');a.root.removeAttribute('data-sk-layout');a.root.removeAttribute('data-sk-view');
}
function mountOnline(active){
 var box=one(d,'.ual-episodes'),kind='local',c=lastFull&&lastFull.c||active.movie||active.card||{};
 if(!box){
  var root=rootOf(active),id=active.component,m=active.activity&&active.activity.component;
  if(root&&one(root,'.uakino-online__body,.uakino-online__item')){box=one(root,'.uakino-online')||root;kind='fresh';}
  else if(root&&(/^(lampac|LampaUaNg)$/i.test(id)||m&&m.changeBalanser||one(root,'.online-prestige--full,.online-prestige--folder'))&&!one(root,'.torrent-item')){
   box=one(root,'.explorer')||root;kind='lamp';
  }
  c=active.movie||active.card||{};
 }
 if(online&&(!box||box!==online.root||ident(c)!==ident(online.c)))closeOnline();
 if(!box)return;
 if(!online)online={root:box,kind:kind,c:c,count:0,attempted:Object.create(null),tick:0};
 box.classList.add('sk-online');box.classList.toggle('sk-wide',config.wide);
 box.setAttribute('data-sk-layout',config.layout);box.setAttribute('data-sk-view',kind);
 if(kind!=='local'){
  all(box,kind==='lamp'?'.online-prestige--full,.online-prestige--folder':'.uakino-online__item').forEach(function(n){
   n.classList.add('sk-row');n.parentNode.classList.toggle('sk-grid',config.layout==='grid');
  });
 }
 onlineHeader(online);
}

var watch,autoFill=new WeakMap();
function fillScreen(a){
 if(!config.fill||!L.Platform||!L.Platform.screen('mobile')||!/^(main|category)$/.test(a.component))return;
 var m=a.activity&&a.activity.component,s=m&&m.scroll;
 if(!s||typeof s.isFilled!=='function'||!m.emit||!m.items||!m.items.length||m.next_wait||m.destroyed||s.isFilled()||s.animated&&s.animated())return;
 if(!m.loaded||!m.loaded.length){
  var left=1010-(Date.now()-(m.builded_time||0));
  if(left>0){
   if(!m.__skWait){m.__skWait=true;setTimeout(function(){delete m.__skWait;if(config.enabled&&current().activity===a.activity)schedule();},Math.min(1050,left));}
   return;
  }
 }
 var n=autoFill.get(m)||0;
 if(n>=6)return;
 autoFill.set(m,n+1);
 m.emit(m.loaded&&m.loaded.length?'pushLoaded':'loadNext');
}
function paint(){
 paintTimer=0;if(!config.enabled)return;
 var a=current(),root=rootOf(a)||d;
 try{
  if(home&&(home.root!==root||!homePage(a))){
   home.active=false;clearTimeout(home.timer);
   if(!alive(home.root)||home.root===root)dropHome();
  }
  if(homePage(a)&&(config.studios||config.hero))installHome(a);
  fillScreen(a);
 }catch(e){report(e);}
 try{
  if(config.cards)all(root,'.card').forEach(styleCard);
  if(lastFull&&!alive(lastFull.root))lastFull=null;
  if(!lastFull&&root.__skMovie)lastFull=root.__skMovie;
  if(lastFull&&alive(lastFull.root)){
   fullScreen(lastFull);afterOpen(lastFull);
   var q=all(lastFull.root,'.ual-card .ual-quality').map(function(n){return n.textContent;}).join(' ');
   qualitySeen(lastFull.c,q);
   var line=one(lastFull.root,'.full-start-new__rate-line,.full-start__rate-line'),val=videoQuality(lastFull.c);
   if(config.details&&line&&config.badge&&val)put(one(line,'.sk-detail-q')||el('div','sk-quality sk-detail-q','',line),val);
  }
  if(config.online)mountOnline(a);
 }catch(err){report(err);}
}
function schedule(){if(config.enabled&&!paintTimer)paintTimer=setTimeout(paint,55);}
function mutations(events){
 for(var i=0;i<events.length;i++){
  var e=events[i],t=e.target;
  if(!t.closest||t.closest('.sk-home,.sk-online-head,.sk-badges,.sk-title-wrap,.sk-detail-art,.sk-synopsis,.sk-genres,.sk-number,.sk-detail-q,.sk-cover,.player'))continue;
  if(e.type==='attributes'&&!t.closest('.ual-meter,.online-prestige,.uakino-online__item'))continue;
  if(e.type==='childList'&&e.addedNodes.length&&!e.removedNodes.length&&Array.prototype.every.call(e.addedNodes,function(v){return v.classList&&/^sk-/.test(v.className);} ))continue;
  schedule();return;
 }
}
function refresh(){
 refreshTimer=0;clearTimeout(paintTimer);paintTimer=0;
 if(watch)watch.disconnect();
 if(observer)observer.disconnect();
 closeOnline();dropHome();clearDetails();all(d,'.sk-card').forEach(restoreCard);
 remove(d.getElementById('skin-ua-css'));
 Object.keys(defaults).forEach(function(k){config[k]=read(k);});
 hookFilters();
 if(!config.enabled){pendingStart=null;watchRequest=null;return;}
 var scale=config.scale==='full'?100:Number(config.scale);
 var vars='body{--sk-a:'+accent[config.accent]+';--sk-scale:'+scale+'%;--sk-lift:'+Number(config.lift)+'vh;--sk-font:'+(Number(config.font)/100)+'em}';
 var css=el('style','',vars+markup+(config.focus==='fill'?'.sk-btn.focus,.sk-online .ual-tile.focus,.sk-online .online-prestige.focus,.sk-detail .ual-filter.focus{background:var(--sk-a)!important;color:#071516!important;box-shadow:none!important}':''),d.head);
 css.id='skin-ua-css';
 if(watch)watch.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-valuenow']});
 paint();
}
function scheduleRefresh(){clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,80);}
function start(){
 if(ready||!L.SettingsApi||!d.body)return;
 ready=true;
 fanStorage(undefined,function(ok,value){
  if(ok&&!fanRevision&&typeof value==='string'&&/^[a-f0-9]{32}$/i.test(value)){
   fanKey=value;
   if(home||lastFull)scheduleRefresh();
  }
 });
 cache=L.Storage.get(key+'art',{})||{};
 if(typeof cache!=='object')cache={};
 settings();
 if(w.IntersectionObserver)observer=new IntersectionObserver(function(entries){entries.forEach(function(e){
  if(e.isIntersecting){observer.unobserve(e.target);if(e.target.__skLoad)e.target.__skLoad();}
 });},{rootMargin:'80px'});
 if(w.MutationObserver)watch=new MutationObserver(mutations);
 function mark(e){
  if(!config.enabled||!e.target.closest)return;
  var n=e.target.closest('.sk-home,.sk-online-head,.sk-detail,.sk-online');
  if(n)n.classList.toggle('sk-lit',e.type==='hover:focus'||e.type==='focusin');
 }
 ['hover:focus','hover:blur','focusin','focusout'].forEach(function(t){d.addEventListener(t,mark,true);});
 L.Listener.follow('activity',function(e){
  if(e.type==='destroy'&&home&&e.object&&rootOf(e.object)===home.root)dropHome();
  if(e.type==='start'||e.type==='archive'){
   pendingStart=null;
   if(e.object&&e.object.component==='full'&&rootOf(e.object)&&rootOf(e.object).__skMovie)lastFull=rootOf(e.object).__skMovie;
   else if(e.object&&e.object.component!=='full')lastFull=null;
   if(lastFull)resizeDetail();
  }
  schedule();
 });
 L.Listener.follow('full',function(e){
  if(!e||!/^(complite|complete)$/.test(e.type)||!e.data||!e.data.movie||!e.object)return;
  var root=rootOf(e.object);
  if(!root)return;
  lastFull=root.__skMovie={root:root,c:e.data.movie,persons:e.data.persons||e.data.credits};
  schedule();
 });
 L.Listener.follow('line',function(e){if(e.type==='visible'||e.type==='append')schedule();});
 L.Listener.follow('state:changed',function(e){if(e&&e.target==='favorite'&&home&&home.updateMark)home.updateMark();});
 if(L.Storage.listener){
  L.Storage.listener.follow('change',function(e){
   if(!e||typeof e.name!=='string')return;
   if(e.name==='interface_size')resizeDetail();
   if(e.name==='account'||e.name==='parental_control'||e.name.indexOf(key)===0&&e.name!==key+'art'&&e.name!==key+'layout')scheduleRefresh();
  });
  L.Storage.listener.follow('clear',function(){clearCache();scheduleRefresh();});
 }
 if(L.Player&&L.Player.listener){
  L.Player.listener.follow('create',restart);
  L.Player.listener.follow('start',function(v){
   if(!config.enabled||!v||!v.card||v.trailer||v.torrent_hash||v.iptv||!v.quality||typeof v.quality!=='object')return;
   qualitySeen(v.card,Object.keys(v.quality).join(' '));
  });
 }
 function resizeDetail(){
  if(config.enabled&&config.scale==='full'&&lastFull&&alive(lastFull.root)){
   var box=one(lastFull.root,'.sk-detail.sk-edge');
   if(box)fitDetail(box,lastFull.root);
  }
 }
 // Lampa updates its font size and activity height after the native resize.
 L.Listener.follow('resize_end',resizeDetail);
 w.addEventListener('resize',function(){resizeDetail();schedule();});
 refresh();
}
function boot(){
 L=w.Lampa;
 if(!L||!L.Listener||!L.SettingsApi||!d.body){if(++attempts<120)setTimeout(boot,250);else delete w.__uaSkinV1;return;}
 if(w.appready)start();else L.Listener.follow('app',function(e){if(e.type==='ready')start();});
}
boot();
})(window,document);
