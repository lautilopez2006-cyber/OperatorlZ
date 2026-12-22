/* ===== Taller: hoja de estilo de las páginas =====
   Va dentro del marco de vista previa. Usa los mismos nombres de clase que Homebrewery (monster, frame, note, classTable, wide…)
   para que los documentos importados funcionen; el dibujo es propio. */
const tlBlob=(seed,shape)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'><filter id='f' x='-20%' y='-20%' width='140%' height='140%'><feTurbulence type='fractalNoise' baseFrequency='.012 .016' numOctaves='5' seed='${seed}'/><feDisplacementMap in='SourceGraphic' scale='170' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='1.2'/></filter><g filter='url(#f)'>${shape}</g></svg>`)}")`;
const TL_MASK={centro:s=>tlBlob(s,"<circle cx='330' cy='330' r='190'/>"),borde:s=>tlBlob(s,"<rect x='-200' y='330' width='1200' height='700'/>"),esquina:s=>tlBlob(s,"<path d='M-200 90 640 760H-200z'/>")};
const TL_SIZES={A4:['210mm','297mm','A4'],Carta:['215.9mm','279.4mm','Carta'],A5:['148mm','210mm','A5'],A3:['297mm','420mm','A3'],Cuadrada:['210mm','210mm','Cuadrada'],Tarjeta:['63.5mm','88.9mm','Tarjeta']};
const TL_THEMES={grimorio:'Grimorio',manual:'Manual',diario:'Diario de viaje',tinta:'Poca tinta',blanco:'En blanco'};

const TL_BASE=`
:root{--papel:#fff;--tinta:#1d1712;--tinta2:#5a4a3a;--titulo:#1d1712;--regla:#8c2f1f;--acento:#eee7d6;--ficha:#f6f1e4;--mancha:#cdb98c;--serif:'Spectral',Georgia,serif;--sans:'Alegreya Sans','Segoe UI',sans-serif;--TOC:include}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;height:100%}
body{background:var(--mesa,#d8cbae);counter-reset:pagina 0}
.brewRenderer{height:100%;overflow:auto}
.pages{display:flex;flex-direction:column;align-items:center;gap:var(--rg,12px) var(--cg,12px);padding:14px;width:max-content;min-width:100%}
.pages.facing{display:grid;grid-template-columns:auto auto;justify-content:center}
.pages.facing.der>.page:first-child{grid-column:2}
.pages.flow{flex-direction:row;flex-wrap:wrap;justify-content:center;width:auto}
.page{position:relative;z-index:0;width:var(--pw);height:var(--ph);padding:var(--pad,1.4cm 1.7cm 1.7cm);background-color:var(--papel);color:var(--tinta);font:400 .345cm/1.28 var(--serif);columns:2;column-gap:.85cm;column-fill:auto;overflow:hidden;outline:1px solid rgba(43,33,24,.35);flex:none}
.pages.sinborde .page{outline:0}
.columnWrapper{height:100%;columns:inherit;column-gap:inherit;column-fill:inherit;column-span:all}
.page p,.page ul,.page ol,.page dl,.page table,.page blockquote,.page h1,.page h2,.page h3,.page h4,.page h5,.page h6,.page pre,.page figure{margin:0;padding:0}
.page p{overflow-wrap:break-word}
.page p+p,.page ul+p,.page ol+p{text-indent:1em}
.page p+*{margin-top:.28cm}.page p+p{margin-top:0}
.page h1,.page h2,.page h3,.page h4,.page h5,.page h6{break-after:avoid;font-weight:600;color:var(--titulo);line-height:1.12}
.page h1{column-span:all;font-size:.95cm;margin-bottom:.2cm}
.page h2{font-size:.72cm}.page h3{font-size:.55cm}.page h4{font-size:.44cm}.page h5{font:700 .4cm/1.15 var(--sans)}.page h6{font:700 .35cm/1.15 var(--sans)}
.page *+h2{margin-top:.4cm}.page *+h3{margin-top:.34cm}.page *+h4,.page *+h5,.page *+h6{margin-top:.28cm}
.page h2+*,.page h3+*,.page h4+*,.page h5+*,.page h6+*{margin-top:.1cm}
.page ul,.page ol{padding-left:1.35em}.page li{break-inside:avoid}.page ul+*,.page ol+*{margin-top:.28cm}
.page sup,.page sub{font-size:smaller;line-height:0}
.page img{max-width:none}
.page a{color:inherit}
.page hr{visibility:hidden;margin:0;border:0;height:0}
.page blockquote,.page table{break-inside:avoid}
.page blockquote{padding-left:.4cm;border-left:2px solid var(--regla)}
.page table{width:100%;border-collapse:collapse;font:400 .33cm/1.25 var(--sans);font-variant-numeric:tabular-nums}
.page table thead{display:table-row-group}.page th{font-weight:700;vertical-align:bottom;text-align:left}
.page th,.page td{padding:.03cm .08cm}.page table+*{margin-top:.3cm}
.page tbody tr:nth-child(odd){background:var(--acento)}
.page td[align=center],.page th[align=center]{text-align:center}.page td[align=right],.page th[align=right]{text-align:right}
.page code{font:400 .3cm/1.3 'Courier New',monospace;white-space:pre-wrap;overflow-wrap:break-word;background:var(--ficha);padding:0 3px}
.page pre code{display:block;padding:.15cm;border:1px solid var(--tinta2)}
.page dl{padding-left:1em;white-space:pre-line}.page dt{display:inline;margin-left:-1em;margin-right:.4ch;font-weight:700}.page dd{display:inline;margin-left:0}
.page p+dl,.page dl+*{margin-top:.14cm}
.page .block{display:inline-block;width:100%;break-inside:avoid}.page .inline-block{display:inline-block;text-indent:initial}
.page .columnSplit{visibility:hidden;margin-top:0;break-after:column;height:0}.page .columnSplit+*{margin-top:0}
.page .wide{display:block;column-span:all;margin-bottom:.3cm}.page .wide+*{margin-top:0}
.page .blank{height:1em;margin-top:0}.page .blank+*{margin-top:0}
.page .wrapLeft{float:right;shape-outside:var(--HB_src);shape-margin:.2cm}.page .wrapRight{float:left;shape-outside:var(--HB_src);shape-margin:.2cm}
.page .watermark{position:absolute;inset:0;z-index:50;display:grid!important;place-items:center;width:100%;height:100%;font:600 3cm/1 var(--serif);text-transform:uppercase;opacity:.16;transform:rotate(-40deg)}
/* recuadros */
.page .note,.page .descriptive{font:400 .33cm/1.3 var(--sans);padding:.18cm .24cm;background:var(--acento);border:1px solid var(--tinta2);border-width:2px 0}
.page .descriptive{background:var(--ficha);border-width:0 0 0 3px;border-color:var(--regla)}
.page .note+*,.page .descriptive+*,.page .quote+*{margin-top:.32cm}
.page *+.note,.page *+.descriptive,.page *+.quote,.page *+.monster,.page *+.classTable{margin-top:.32cm}
.page .quote p{font-style:italic}.page .quote .attribution{display:block;text-align:right;font-style:normal}.page .quote .attribution::before{content:'— '}
.page .artist{position:absolute;width:auto;font:italic 400 .28cm/1.2 var(--sans);color:var(--tinta2);text-align:center}.page .artist h5{font-size:.32cm}.page .artist p{text-indent:0}
/* ficha de criatura */
.page .monster{font:400 .33cm/1.28 var(--sans)}
.page .monster.frame{background:var(--ficha);border:1px solid var(--tinta);border-width:3px 1px;padding:.2cm .25cm}
.page .monster h2{font:600 .62cm/1.05 var(--serif);margin:0;color:var(--titulo)}.page .monster h2+p{margin:0;font-style:italic;color:var(--tinta2)}
.page .monster h3{font:600 .44cm/1.1 var(--serif);border-bottom:1px solid var(--regla);color:var(--titulo);margin-top:.24cm}
.page .monster h3+*{margin-top:.12cm}
.page .monster hr{visibility:visible;height:2px;background:var(--regla);margin:.1cm 0}
.page .monster dl,.page .monster dl+*{margin-top:0}.page .monster dl+h3{margin-top:.24cm}
.page .monster p+p,.page .monster ul+p{text-indent:0;margin-top:.12cm}.page .monster .blank{height:.12cm}
.page .monster table{margin:0;text-align:center}.page .monster hr+table tr{background:none}.page .monster hr+table th,.page .monster hr+table td{text-align:center;padding:0}
.page .monster .bonus{float:right}.page .monster img{display:block;max-width:100%}
.page .monster.wide{columns:2;column-gap:.7cm;column-fill:balance}.page .monster.wide h2,.page .monster.wide h2+p{column-span:none}
.page .retrato{float:right;width:3.4cm;margin:0 0 .15cm .25cm;border:1px solid var(--tinta)}
/* conjuros y tablas de clase */
.page .spellList{font:400 .34cm/1.3 var(--sans);columns:2;column-gap:.6cm}.page .spellList.wide{columns:4}.page .spellList ul{list-style:none;padding-left:1em;text-indent:-1em}
.page .classTable.frame{background:var(--ficha);border:1px solid var(--tinta);border-width:3px 1px;padding:.2cm}.page .classTable.decoration{outline:1px solid var(--regla);outline-offset:2px;margin:.12cm}
.page .classTable th[colspan]:not([rowspan]){white-space:nowrap;text-align:center}
/* índice */
h4,h5,h6,.noToC,.toc,.monster,.page:has(.frontCover),.page:has(.insideCover),.page:has(.backCover){--TOC:exclude}
.page:has(.partCover){--TOC:exclude}.page:has(.partCover) h1{--TOC:include}
.tocDepthH4 :is(h1,h2,h3,h4),.tocDepthH5 :is(h1,h2,h3,h4,h5),.tocDepthH6 :is(h1,h2,h3,h4,h5,h6){--TOC:include}
.page .toc h1{text-align:center}.page .toc ul{list-style:none;padding:0;margin:0}.page .toc ul ul{margin-left:1em}
.page .toc a{display:flex;justify-content:space-between;align-items:baseline;text-decoration:none;text-indent:0}
.page .toc a>span:first-child{flex:1;display:flex;align-items:baseline}.page .toc a>span:first-child::after{content:'';flex:1;border-bottom:1px dotted currentColor;margin:0 .12cm}
.page .toc h3,.page .toc h4{margin:.1cm 0 0}.page .toc.wide{columns:2;column-gap:.7cm}.page .toc.wide li{break-inside:auto}
.page .index ul{list-style:none;padding-left:0}.page .index ul ul{padding-left:1em}
/* pie */
.page{counter-increment:pagina}.page:has(.skipCounting){counter-increment:none}.page:has(.resetCounting){counter-set:pagina 1}
.page .pageNumber{position:absolute;right:.8cm;bottom:.65cm;font:600 .34cm/1 var(--serif);color:var(--regla)}.page .pageNumber.auto::after{content:counter(pagina)}
.page .footnote{position:absolute;right:1.7cm;bottom:.65cm;font:500 .29cm/1.1 var(--sans);letter-spacing:.03em;text-transform:uppercase;color:var(--tinta2)}
.page.par .pageNumber{right:auto;left:.8cm}.page.par .footnote{right:auto;left:1.7cm}
/* portadas */
.page:has(.frontCover,.insideCover,.backCover,.partCover){columns:1;text-align:center}
.page .frontCover,.page .insideCover{position:absolute}
.page:has(.frontCover,.insideCover) h1{font-size:2cm;line-height:1;margin:3.2cm 0 .4cm}.page:has(.frontCover,.insideCover) h2{font-size:.8cm;font-weight:400;margin:0}
.page:has(.frontCover,.insideCover,.backCover) hr{visibility:visible;height:3px;width:9cm;margin:.5cm auto;background:var(--regla)}
.page:has(.frontCover) h1,.page:has(.frontCover) h2,.page:has(.frontCover) .footnote{color:#fff;-webkit-text-stroke:.12cm var(--tinta);paint-order:stroke}
.page:has(.frontCover){background-color:var(--tinta2)}
.page .banner{position:absolute;left:0;bottom:4cm;padding:.3cm 1.2cm .3cm 1cm;background:var(--regla);color:#fff;font:600 .75cm/1.1 var(--serif)}
.page:has(.frontCover,.insideCover) .footnote{left:0;right:0;bottom:1.3cm;margin:auto;width:70%;text-align:center;text-transform:none;font-size:.45cm}
.page .logo{position:absolute;left:0;right:0;top:.8cm}.page .logo img{height:2cm}.page:has(.insideCover) .logo{top:auto;bottom:1cm}
.page:has(.backCover){background-color:var(--tinta);color:#fff;text-align:left}.page .backCover{position:absolute;inset:0;z-index:-1}.page:has(.backCover) .columnWrapper{width:55%}.page:has(.backCover) h1{color:#fff;font-size:1.1cm}
.page:has(.partCover) .partCover{position:absolute;top:0;left:0;width:100%;height:5.4cm;background:var(--regla);z-index:-1}.page:has(.partCover) h1{color:#fff;font-size:1.9cm;margin:.6cm 0 .2cm}.page:has(.partCover) h2{color:#fff;font:400 .5cm/1.3 var(--sans);margin:0 0 2.4cm}
/* manchas */
.page [class*=watercolor]{position:absolute;z-index:-2;width:500px;height:500px;background-color:var(--mancha);-webkit-mask:var(--wc) center/contain no-repeat;mask:var(--wc) center/contain no-repeat}
${Array.from({length:12},(_,i)=>`.page .watercolor${i+1}{--wc:${TL_MASK.centro(i*7+3)}}`).join('')}
.page [class*=imageMask]{position:absolute;inset:0;z-index:-1;width:100%;height:100%;-webkit-mask:var(--wc) center/100% 100% no-repeat;mask:var(--wc) center/100% 100% no-repeat}
.page [class*=imageMask] p{position:absolute;inset:0;margin:0;text-indent:0}.page [class*=imageMask] img{width:100%;height:100%;object-fit:cover}
${[...Array(8)].map((_,i)=>`.page .imageMaskEdge${i+1}{--wc:${TL_MASK.borde(i*5+2)}}.page .imageMaskCenter${i+1}{--wc:${TL_MASK.centro(i*9+1)}}.page .imageMaskCorner${i+1}{--wc:${TL_MASK.esquina(i*4+6)}}`).join('')}
.page .imageMaskCornerSup{transform:scaleY(-1)}
.page [class*=imageMaskEdge].top{transform:scaleY(-1)}.page [class*=imageMaskEdge].top img{transform:scaleY(-1)}
.page [class*=imageMaskEdge].left,.page [class*=imageMaskEdge].right{-webkit-mask:linear-gradient(90deg,#000 45%,transparent 60%);mask:linear-gradient(90deg,#000 45%,transparent 60%)}.page [class*=imageMaskEdge].right{-webkit-mask:linear-gradient(270deg,#000 45%,transparent 60%);mask:linear-gradient(270deg,#000 45%,transparent 60%)}
.page .imageMaskCorner1.tr,.page [class*=imageMaskCorner].tr{transform:scale(-1,-1)}.page [class*=imageMaskCorner].tr img{transform:scale(-1,-1)}.page [class*=imageMaskCorner].tl{transform:scaleY(-1)}.page [class*=imageMaskCorner].tl img{transform:scaleY(-1)}.page [class*=imageMaskCorner].br{transform:scaleX(-1)}.page [class*=imageMaskCorner].br img{transform:scaleX(-1)}
/* tarjeta suelta: vista previa de los formularios */
body.suelta{background:transparent}.suelta .pages{padding:0;width:100%}.suelta .page{width:100%;height:auto;min-height:0;columns:1;padding:.35cm;overflow:visible;outline:1px solid var(--tinta2);font-size:14px}.suelta .columnWrapper{height:auto}
.suelta .page .monster.frame{border-width:3px 0 0;padding:.1cm 0 0;background:none}
@media print{body{background:none}.brewRenderer{overflow:visible;height:auto}.pages,.pages.facing,.pages.flow{display:block!important;zoom:1!important;padding:0!important;width:auto}.page{outline:0!important;break-after:page;break-inside:avoid;zoom:1!important}.page:last-child{break-after:auto}}
`;
const TL_THEME_CSS={
 grimorio:`:root{--papel:#efe6d2;--tinta:#2b2118;--tinta2:#5a4a3a;--titulo:#8c2f1f;--regla:#8c2f1f;--acento:#e4d8bd;--ficha:#f6efdd;--mancha:#c9b283}
.page h1{border-bottom:2px solid var(--regla);padding-bottom:.08cm}.page h3{border-bottom:1px solid var(--tinta2)}
.page:has(.toc) h1,.page:has(.frontCover,.insideCover,.backCover,.partCover) h1{border:0}`,
 manual:`:root{--papel:#fbf8f0;--tinta:#1f1b17;--tinta2:#56606a;--titulo:#23415a;--regla:#23415a;--acento:#e6ebee;--ficha:#f1f3f1;--mancha:#b9c6cf}
.page h1,.page h2{font-variant-caps:small-caps}.page h1+p::first-letter{float:left;font:600 1.65cm/.8 var(--serif);color:var(--regla);padding:.08cm .12cm 0 0}
.page h3{border-bottom:2px solid var(--regla)}.page .note{border-width:0 0 0 .12cm;border-color:var(--regla)}`,
 diario:`:root{--papel:#f4ecd8;--tinta:#33291f;--tinta2:#7b6a53;--titulo:#33291f;--regla:#7b5a2e;--acento:#eadfc4;--ficha:#f9f3e3;--mancha:#b59a66;--serif:'IM Fell English','Spectral',serif;--sans:'IM Fell English','Alegreya Sans',serif}
.page{font-size:.4cm;columns:1;padding:1.8cm 2.4cm 2cm;line-height:1.4}.page h1,.page h2{font-weight:400;font-style:italic;text-align:center}.page .monster,.page table,.page .note,.page .descriptive{font-size:.37cm}`,
 tinta:`:root{--papel:#fff;--tinta:#000;--tinta2:#444;--titulo:#000;--regla:#000;--acento:#fff;--ficha:#fff;--mancha:#ddd}
.page tbody tr{border-bottom:1px solid #bbb}.page:has(.frontCover),.page:has(.backCover){background:#fff;color:#000}.page:has(.backCover) h1,.page:has(.partCover) h1,.page:has(.partCover) h2{color:#000}.page:has(.partCover) .partCover{background:none;border-bottom:3px solid #000}.page .banner{background:#fff;color:#000;border:2px solid #000}.page:has(.frontCover) h1,.page:has(.frontCover) h2,.page:has(.frontCover) .footnote{color:#000;-webkit-text-stroke:0}`,
 blanco:''};
