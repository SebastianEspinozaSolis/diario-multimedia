import test from 'node:test';
import assert from 'node:assert/strict';
import { weekDays, annualSummary, recentActivity } from '../src/personal.js';
test('calendario semanal comienza el lunes y cubre siete días locales',()=>{const days=weekDays(new Date(2026,11,15));assert.equal(days.length,7);assert.equal(days[0].getDay(),1);assert.equal(days[6].getDay(),0)});
test('resumen anual cuenta obras únicas completadas y favoritas del año',()=>{const works=[{id:'a',category:'anime',favorite:true,experiences:[{year:2026,status:'Completado',rating:9},{year:2026,status:'Completado',rating:8}]},{id:'b',category:'libro',favorite:true,experiences:[{year:2025,status:'Completado',rating:10}]}];const r=annualSummary(works,2026);assert.equal(r.completed,1);assert.equal(r.favorites.length,1);assert.equal(r.top[0].rating,9)});
test('actividad reciente ordena recuerdos por creación y conserva su obra',()=>{const works=[{id:'a',experiences:[{id:'old',created_at:'2024-01-01'},{id:'new',created_at:'2025-01-01'}]}];assert.deepEqual(recentActivity(works).map(x=>x.experience.id),['new','old'])});
