import { test } from 'node:test';
import assert from 'node:assert/strict';
import { timeline, summary, currentStatus, filterWorks } from '../src/library.js';
const works = [
 {id:'a',title:'Juego',category:'videojuego',tags:['Amigos'],experiences:[{id:'1',year:2023,status:'Completado',rating:8,created_at:'2023-01-01'},{id:'2',year:2025,status:'Dropeado',rating:6,created_at:'2025-01-01'}]},
 {id:'b',title:'Anime',category:'anime',tags:[],experiences:[{id:'3',year:null,status:'Pendiente',rating:null,created_at:'2024-01-01'}]},
 {id:'c',title:'Otro',category:'anime',tags:[],experiences:[{id:'4',year:2023,status:'Completado',rating:10,created_at:'2023-01-01'},{id:'5',year:2023,status:'Completado',rating:null,created_at:'2023-02-01'}]},
];
test('línea de tiempo conserva experiencias repetidas y agrupa las que no tienen año',()=>{const groups=timeline(works);assert.deepEqual(groups.map(g=>g.year),[2025,2023,null]);assert.equal(groups[1].items.length,3);assert.equal(groups[2].items[0].work.title,'Anime')});
test('estado actual usa el recuerdo más reciente y reconoce el antiguo Abandonado',()=>{assert.equal(currentStatus(works[0]),'Dropeado');assert.equal(currentStatus({experiences:[{status:'Abandonado'}]}),'Dropeado');assert.equal(currentStatus({experiences:[]}),null)});
test('filtra etiquetas sin distinguir mayúsculas',()=>assert.deepEqual(filterWorks(works,'','todos','todos','amigos').map(w=>w.id),['a']));
test('estadísticas cuentan obras únicas completadas y promedio de puntuaciones',()=>{const s=summary(works,2023);assert.equal(s.completed,2);assert.equal(s.average,9);assert.equal(s.categories.videojuego,1);assert.equal(s.categories.anime,1)});
test('separar pendientes y favoritos permite una biblioteca más enfocada',()=>{
 assert.deepEqual(filterWorks(works,'','todos','todos','todos','sin-pendientes').map(w=>w.id),['a','c']);
 assert.deepEqual(filterWorks([{...works[0],favorite:true},works[1]],'','todos','todos','todos','favoritos').map(w=>w.id),['a']);
});
