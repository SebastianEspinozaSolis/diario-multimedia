import test from 'node:test';
import assert from 'node:assert/strict';
import { searchAniList, loadAiring, watchingAnime } from '../src/anilist.js';
test('la búsqueda conserva el identificador y elimina etiquetas HTML de la sinopsis', async()=>{
 const fetcher=async()=>({ok:true,json:async()=>({data:{Page:{media:[{id:42,title:{romaji:'Ejemplo'},description:'Hola<br>mundo <i>bonito</i>',coverImage:{large:'https://image.test/x'}}]}}})});
 assert.deepEqual(await searchAniList('Ejemplo','anime',fetcher),[{anilist_id:42,title:'Ejemplo',description:'Hola\nmundo bonito',cover_url:'https://image.test/x'}]);
});
test('solo sigue animes con estado actual en progreso o revisitando',()=>{
 const make=(id,category,status)=>({id,category,anilist_id:id,experiences:[{status,created_at:'2026-01-01'}]});
 assert.deepEqual(watchingAnime([make(1,'anime','En progreso'),make(2,'manga','En progreso'),make(3,'anime','Dropeado'),make(4,'anime','Revisitando')]).map(x=>x.id),[1,4]);
});
test('los horarios se agrupan en una sola petición y conservan episodios sin horario',async()=>{
 let count=0;const fetcher=async(_url,options)=>{count++;assert.deepEqual(JSON.parse(options.body).variables.ids,[42,43]);return {ok:true,json:async()=>({data:{Page:{media:[{id:42,status:'RELEASING',nextAiringEpisode:{episode:8,airingAt:1800000000}},{id:43,status:'RELEASING',nextAiringEpisode:null}]}}})}};
 const result=await loadAiring([42,43],fetcher);assert.equal(count,1);assert.equal(result[42].nextAiringEpisode.episode,8);assert.equal(result[43].nextAiringEpisode,null);
});
test('un error de la API se comunica y no se trata como resultado vacío',async()=>{
 await assert.rejects(()=>searchAniList('x','anime',async()=>({ok:false,status:429})),/429/);
});
test('la agenda agrupa por fecha local y separa los animes sin horario',async()=>{
 const { groupAiring }=await import('../src/anilist.js');
 const entries=[{id:1,anilist_id:10},{id:2,anilist_id:11},{id:3,anilist_id:null}];
 const groups=groupAiring(entries,{10:{nextAiringEpisode:{airingAt:1800000000}},11:{nextAiringEpisode:{airingAt:1800000100}}});
 assert.equal(groups.length,2);assert.equal(groups[0].works.length,2);assert.equal(groups[1].date,null);assert.equal(groups[1].works[0].id,3);
});
test('la búsqueda devuelve géneros para completar la ficha',async()=>{const fetcher=async(_url,options)=>{assert.match(JSON.parse(options.body).query,/\bgenres\b/);return {ok:true,json:async()=>({data:{Page:{media:[{id:10,title:{romaji:'Ejemplo'},description:null,coverImage:{large:null},genres:['Action','Adventure']}]}}})}};const [result]=await searchAniList('Ejemplo','anime',fetcher);assert.equal(result.genre,'Acción, Aventura')});
