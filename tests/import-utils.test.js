import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLines, normalizeTitle, exactMatch } from '../src/import-utils.js';
test('lee títulos por línea y elimina duplicados ignorando mayúsculas y espacios',()=>{assert.deepEqual(parseLines('Cowboy Bebop\n  Naruto  \nNARUTO\n\nOne Piece'),['Cowboy Bebop','Naruto','One Piece'])});
test('coincidencias automáticas requieren título completo, no uno parecido',()=>{const candidates=[{title:'Naruto Shippuden'},{title:'Naruto'}];assert.equal(exactMatch('naruto',candidates)?.title,'Naruto');assert.equal(exactMatch('Naruto 2',candidates),null)});
test('normalización trata espacios duplicados y mayúsculas',()=>assert.equal(normalizeTitle('  ONE   PIECE  '),'one piece'));
test('HTML guardado ignora enlaces ajenos y deduplica títulos reconocidos',async()=>{const {parseSavedHtml}=await import('../src/import-utils.js');const a=(href,title)=>({getAttribute:n=>n==='href'?href:n==='title'?title:null,querySelector:()=>null,textContent:title});const parser={parseFromString:()=>({querySelectorAll:()=>[a('/naruto/','Naruto'),a('/naruto/','Naruto'),a('/usuario/ejemplo','Perfil'),a('https://otra-pagina.test/serie','Ajeno')]})};assert.deepEqual(parseSavedHtml('',parser),['Naruto'])});
