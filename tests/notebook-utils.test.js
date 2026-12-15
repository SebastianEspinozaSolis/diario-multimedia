import test from 'node:test';
import assert from 'node:assert/strict';
import { checklistProgress, parseAmount, nextAmount } from '../src/notebook-utils.js';
test('el progreso cuenta solo las tareas marcadas y admite listas vacías',()=>{assert.deepEqual(checklistProgress([{done:true},{done:false},{done:true}]),{done:2,total:3});assert.deepEqual(checklistProgress([]),{done:0,total:0})});
test('cantidad vacía es opcional y admite cero sin convertirlo en vacío',()=>{assert.equal(parseAmount(''),null);assert.equal(parseAmount('0'),0);assert.equal(parseAmount('64'),64)});
test('incrementar cantidad parte desde cero y no altera el objetivo',()=>{assert.equal(nextAmount(null),1);assert.equal(nextAmount(63),64)});
