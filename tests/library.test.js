import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterWorks, filterMemories } from '../src/library.js';
test('filtra por año entre varias experiencias y conserva obras sin año en la biblioteca global', () => {
 const works = [{title:'Juego',category:'videojuego', experiences:[{year:2023},{year:2025}]},{title:'Anime',category:'anime',experiences:[{year:null}]}];
 assert.equal(filterWorks(works, '', 'todos', 'todos').length, 2);
 assert.deepEqual(filterWorks(works, '', 'todos', '2025').map(x=>x.title), ['Juego']);
 assert.deepEqual(filterWorks(works, '', 'todos', 'sin-año').map(x=>x.title), ['Anime']);
});
test('filtra por temporada del recuerdo sin depender de la fecha', () => {
 const works=[{title:'Anime',category:'anime',experiences:[{id:'a',season:'otoño',year:2025},{id:'b',season:null,year:2025}]}];
 assert.deepEqual(filterMemories(works,'todos','2025','','otoño').map(x=>x.experience.id),['a']);
});
test('filtra recuerdos individuales por categoría, año y texto sin perder repeticiones', () => {
 const works=[{id:'a',title:'Anime',category:'anime',experiences:[{id:'1',year:2025,notes:'Me encantó'},{id:'2',year:null,notes:'Otra vez'}]},{id:'b',title:'Juego',category:'videojuego',experiences:[{id:'3',year:2025,notes:'Me encantó'}]}];
 assert.deepEqual(filterMemories(works,'anime','todos','').map(x=>x.experience.id),['1','2']);
 assert.deepEqual(filterMemories(works,'todos','2025','encantó').map(x=>x.experience.id),['1','3']);
 assert.deepEqual(filterMemories(works,'todos','sin-año','').map(x=>x.experience.id),['2']);
});
