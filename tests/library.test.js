import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterWorks } from '../src/library.js';
test('filtra por año entre varias experiencias y conserva obras sin año en la biblioteca global', () => {
 const works = [{title:'Juego',category:'videojuego', experiences:[{year:2023},{year:2025}]},{title:'Anime',category:'anime',experiences:[{year:null}]}];
 assert.equal(filterWorks(works, '', 'todos', 'todos').length, 2);
 assert.deepEqual(filterWorks(works, '', 'todos', '2025').map(x=>x.title), ['Juego']);
 assert.deepEqual(filterWorks(works, '', 'todos', 'sin-año').map(x=>x.title), ['Anime']);
});
