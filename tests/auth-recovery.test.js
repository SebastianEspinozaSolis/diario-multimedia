import test from 'node:test';
import assert from 'node:assert/strict';
import { requestRecovery, changePassword, recoveryEvent } from '../src/auth-recovery.js';
test('solicita un enlace de recuperación usando la URL de la aplicación',async()=>{let args;const auth={resetPasswordForEmail:async(...a)=>{args=a;return {error:null}}};await requestRecovery(auth,' hola@example.com ','https://trama.example');assert.deepEqual(args,['hola@example.com',{redirectTo:'https://trama.example/'}])});
test('rechaza contraseñas distintas antes de llamar a Supabase',async()=>{let called=false;const auth={updateUser:async()=>{called=true;return {error:null}}};await assert.rejects(()=>changePassword(auth,'nueva-clave','otra-clave'),/coinciden/);assert.equal(called,false)});
test('cambia la contraseña cuando los datos son válidos',async()=>{let input;const auth={updateUser:async value=>{input=value;return {error:null}}};await changePassword(auth,'nueva-clave','nueva-clave');assert.deepEqual(input,{password:'nueva-clave'})});
test('solo el evento de recuperación activa el formulario',()=>{assert.equal(recoveryEvent('PASSWORD_RECOVERY',{}),true);assert.equal(recoveryEvent('SIGNED_IN',{}),false);assert.equal(recoveryEvent('PASSWORD_RECOVERY',null),false)});
test('muestra los errores de Supabase al pedir el enlace',async()=>{await assert.rejects(()=>requestRecovery({resetPasswordForEmail:async()=>({error:new Error('Demasiadas solicitudes')})},'a@example.com','https://trama.example'),/Demasiadas solicitudes/)});
test('no acepta contraseñas demasiado cortas',async()=>{await assert.rejects(()=>changePassword({updateUser:async()=>({error:null})},'12345','12345'),/6 caracteres/)});
