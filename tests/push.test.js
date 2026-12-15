import test from 'node:test';
import assert from 'node:assert/strict';
import { isDue, trustedEndpoint } from '../scripts/push-rules.js';
test('solo se avisa en la hora anterior a un episodio futuro',()=>{assert.equal(isDue({episode:3,airingAt:4600},1000),true);assert.equal(isDue({episode:3,airingAt:4601},1000),false);assert.equal(isDue({episode:3,airingAt:1000},1000),false);assert.equal(isDue(null,1000),false)});
test('solo permite destinos HTTPS de servicios push conocidos',()=>{assert.equal(trustedEndpoint('https://fcm.googleapis.com/fcm/send/abc'),true);assert.equal(trustedEndpoint('https://evil.com/fcm.googleapis.com'),false);assert.equal(trustedEndpoint('http://fcm.googleapis.com/x'),false);assert.equal(trustedEndpoint('https://fcm.googleapis.com.evil.com/x'),false)});
