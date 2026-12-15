import test from 'node:test';
import assert from 'node:assert/strict';
import { locationState, viewName } from '../src/navigation.js';
test('una ficha conserva la vista, la categoría y la lista de origen',()=>{assert.deepEqual(locationState({view:'collections',category:'anime',collection:'list-1'},'work-1'),{view:'collections',category:'anime',collection:'list-1',selected:'work-1'});});
test('etiquetas de navegación se muestran en español',()=>{assert.equal(viewName('airing'),'En emisión');assert.equal(viewName('year'),'Resumen anual');assert.equal(viewName('unknown'),'Inicio')});
