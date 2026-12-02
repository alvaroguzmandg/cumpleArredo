export function normalizedName(value){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim().replace(/\s+/g,' ')}

export function validateBirthdaySubmission(input,now=new Date()){
 const fail=(message,field)=>{const error=new Error(message);error.field=field;throw error};
 if(!input||typeof input!=='object'||Array.isArray(input))fail('Completá los datos del cumpleaños.');
 const names={};
 for(const [key,label] of [['firstName','nombre'],['lastName','apellido']]){
  if(typeof input[key]!=='string')fail('Completá el '+label+'.',key);
  const value=input[key].normalize('NFC').trim().replace(/\s+/g,' ');
  if(!value||value.length>90||!/^\p{L}[\p{L}\p{M} .’'\-]*$/u.test(value))fail('Ingresá un '+label+' válido (hasta 90 caracteres).',key);
  names[key]=value;
 }
 const email=typeof input.email==='string'?input.email.trim().toLowerCase():'';
 if(!email||email.length>254||! /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))fail('Ingresá un mail válido.','email');
 if(typeof input.birthDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate))fail('Completá la fecha de nacimiento.','birthDate');
 const [year,month,day]=input.birthDate.split('-').map(Number),date=new Date(Date.UTC(year,month-1,day));
 const today=now.toLocaleDateString('en-CA',{timeZone:'America/Argentina/Buenos_Aires'});
 if(year<1900||date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day||input.birthDate>today)fail('Elegí una fecha de nacimiento válida, hasta hoy.','birthDate');
 const name=names.firstName+' '+names.lastName;
 // El año se valida, pero nunca forma parte del registro persistido o público.
 return {...names,name,email,day,month,nameKey:normalizedName(name)};
}
