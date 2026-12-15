export function normalizeTitle(value){return value.trim().replace(/\s+/g,' ').toLocaleLowerCase()}
export function parseLines(value){const seen=new Set();return value.split(/\r?\n/).map(x=>x.trim()).filter(x=>{const key=normalizeTitle(x);if(!key||seen.has(key))return false;seen.add(key);return true})}
export function exactMatch(title,candidates){return candidates.find(c=>normalizeTitle(c.title)===normalizeTitle(title))||null}
export function parseSavedHtml(html,parser=new DOMParser()){
 const doc=parser.parseFromString(html,'text/html');const titles=[];
 for(const anchor of doc.querySelectorAll('a[href]')){
  let url;try{url=new URL(anchor.getAttribute('href'),'https://jkanime.net/')}catch{continue}
  if(url.hostname!=='jkanime.net'&&url.hostname!=='www.jkanime.net')continue;
  const pieces=url.pathname.split('/').filter(Boolean);if(pieces.length!==1)continue;
  if(['directorio','calendario','usuario','aplicacion','historial','login','anime','manga','generos','genero','listas','contacto','pedidos','buscar','noticias','politicas','terminos','registro'].includes(pieces[0]))continue;
  const img=anchor.querySelector('img');const title=(anchor.getAttribute('title')||img?.getAttribute('alt')||anchor.textContent||'').trim().replace(/\s+/g,' ');
  if(title&&title.length<=250)titles.push(title);
 }
 return parseLines(titles.join('\n'));
}
