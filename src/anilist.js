import { currentStatus } from './library.js';
const genreLabels={Action:'Acción',Adventure:'Aventura',Comedy:'Comedia',Drama:'Drama',Fantasy:'Fantasía',Horror:'Terror',Mystery:'Misterio',Psychological:'Psicológico',Romance:'Romance','Sci-Fi':'Ciencia ficción','Slice of Life':'Recuentos de la vida',Sports:'Deportes',Supernatural:'Sobrenatural',Thriller:'Suspenso',Mecha:'Mecha',Music:'Música','Mahou Shoujo':'Mahō shōjo',Ecchi:'Ecchi'};
const ENDPOINT='https://graphql.anilist.co';
async function request(query,variables,fetcher=fetch){
 const response=await fetcher(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({query,variables})});
 if(!response.ok)throw new Error(`AniList respondió con ${response.status}`);
 const data=await response.json();if(data.errors?.length)throw new Error('AniList no pudo completar la consulta');return data.data;
}
export async function searchAniList(text,category,fetcher=fetch){
 const query=`query($search:String,$type:MediaType){Page(page:1,perPage:8){media(search:$search,type:$type,sort:SEARCH_MATCH){id title{romaji english} description(asHtml:false) genres coverImage{large}}}}`;
 const data=await request(query,{search:text,type:category==='manga'?'MANGA':'ANIME'},fetcher);
 return (data.Page?.media||[]).map(m=>({anilist_id:m.id,title:m.title?.romaji||m.title?.english||'',description:(m.description||'').replace(/<br\s*\/?\s*>/gi,'\n').replace(/<[^>]*>/g,''),cover_url:m.coverImage?.large||'',...(m.genres?.length?{genre:m.genres.map(g=>genreLabels[g]||g).join(', ')}:{})}));
}
export function watchingAnime(works){return works.filter(w=>w.category==='anime'&&['En progreso','Revisitando'].includes(currentStatus(w)))}
export async function loadTodayAiring(ids,now=new Date(),fetcher=fetch){
 const unique=[...new Set(ids.filter(Number.isInteger))], result={};
 const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime()/1000;
 const end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime()/1000;
 const query=`query($ids:[Int],$start:Int,$end:Int,$page:Int){Page(page:$page,perPage:50){pageInfo{hasNextPage} airingSchedules(mediaId_in:$ids,airingAt_greater:$start,airingAt_lesser:$end,sort:TIME){mediaId episode airingAt}}}`;
 for(let i=0;i<unique.length;i+=50){let page=1,more;do{const data=await request(query,{ids:unique.slice(i,i+50),start:start-1,end,page},fetcher);for(const airing of data.Page?.airingSchedules||[])result[airing.mediaId]=airing;more=data.Page?.pageInfo?.hasNextPage;page++}while(more)}
 return result;
}
export async function loadAiring(ids,fetcher=fetch){
 const unique=[...new Set(ids.filter(Number.isInteger))];const result={};
 const query=`query($ids:[Int]){Page(page:1,perPage:50){media(id_in:$ids,type:ANIME){id status nextAiringEpisode{episode airingAt}}}}`;
 for(let i=0;i<unique.length;i+=50){const data=await request(query,{ids:unique.slice(i,i+50)},fetcher);for(const media of data.Page?.media||[])result[media.id]=media}
 return result;
}
export function groupAiring(works,schedules){
 const sorted=[...works].sort((a,b)=>(schedules[a.anilist_id]?.nextAiringEpisode?.airingAt||Infinity)-(schedules[b.anilist_id]?.nextAiringEpisode?.airingAt||Infinity));
 const groups=new Map();for(const work of sorted){const timestamp=schedules[work.anilist_id]?.nextAiringEpisode?.airingAt;const d=timestamp?new Date(timestamp*1000):null;const key=d?`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`:'unknown';if(!groups.has(key))groups.set(key,{date:d,works:[]});groups.get(key).works.push(work)}return [...groups.values()];
}
