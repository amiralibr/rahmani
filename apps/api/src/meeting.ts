import {ConflictException,NotFoundException} from '@nestjs/common';
import {createHmac,randomBytes} from 'node:crypto';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
export class Meeting1795046400030 implements MigrationInterface{
 async up(q:QueryRunner){await q.query('ALTER TABLE booking_quotes ADD meeting_room text UNIQUE')}
 async down(q:QueryRunner){await q.query('ALTER TABLE booking_quotes DROP meeting_room')}
}
function signClientRoomUrl(room:string,clientId:string){
 const base=(process.env.VIDEO_PROVIDER_BASE_URL||'https://meet.jit.si').replace(/\/+$/,'');
 const secret=(process.env.JITSI_JWT_SECRET||'').trim();
 const appId=(process.env.JITSI_APP_ID||'').trim();
 if(!secret||!appId)return {url:`${base}/${room}`};
 const b64url=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url');
 const now=Math.floor(Date.now()/1000);
 const header={alg:'HS256',typ:'JWT'};
 const payload={aud:'jitsi',iss:appId,sub:new URL(base).hostname,room,exp:now+7200,nbf:now-30,moderator:false,context:{user:{id:clientId,moderator:false},features:{recording:false,livestreaming:false}}};
 const body=`${b64url(header)}.${b64url(payload)}`;
 const sig=createHmac('sha256',secret).update(body).digest('base64url');
 return {url:`${base}/${room}?jwt=${body}.${sig}`};
}
export async function meetingRoom(db:DataSource,quote:string,client:string){return db.transaction(async m=>{
 const [q]=await m.query(`SELECT q.id,q.meeting_room FROM booking_quotes q JOIN appointment_slots s ON s.id=q.slot_id WHERE q.id=$1 AND q.client_id=$2 AND s.mode='online' AND q.expires_at>now() AND s.ends_at>now()-interval '15 minutes' FOR UPDATE`,[quote,client]);
 if(!q)throw new NotFoundException();if(q.meeting_room)return signClientRoomUrl(q.meeting_room,client);
 const room='rahmani-'+randomBytes(16).toString('hex');await m.query('UPDATE booking_quotes SET meeting_room=$2 WHERE id=$1 AND meeting_room IS NULL',[quote,room]);
 const [saved]=await m.query('SELECT meeting_room FROM booking_quotes WHERE id=$1',[quote]);if(!saved?.meeting_room)throw new ConflictException();return signClientRoomUrl(saved.meeting_room,client);})}
