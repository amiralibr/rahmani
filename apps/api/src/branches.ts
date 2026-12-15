import {fillBilingualPair} from './auto-translate';
import {BadRequestException,Body,Controller,Delete,Get,Header,Inject,NotFoundException,Param,ParseUUIDPipe,Patch,Post,UseGuards} from '@nestjs/common';
import {IsNumber,IsOptional,Length,Matches,Max,Min} from 'class-validator';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {randomUUID} from 'node:crypto';
import {ReceptionGuard} from './reception';
export class Branches1795046400011 implements MigrationInterface {
 async up(q:QueryRunner){await q.query(`CREATE TABLE branches(id uuid PRIMARY KEY,name_fa varchar(90) NOT NULL,name_en varchar(90) NOT NULL,address_fa varchar(240) NOT NULL,address_en varchar(240) NOT NULL,active boolean NOT NULL DEFAULT true)`);await q.query("ALTER TABLE appointment_slots ADD COLUMN branch_id uuid REFERENCES branches(id), ADD CHECK(branch_id IS NULL OR mode='office')");}
 async down(q:QueryRunner){await q.query('ALTER TABLE appointment_slots DROP COLUMN branch_id');await q.query('DROP TABLE branches');}
}
function validTimeZone(tz?:string):string{
 const v=(tz||'Asia/Tehran').trim()||'Asia/Tehran';
 try{Intl.DateTimeFormat('en-US',{timeZone:v});return v;}catch{throw new BadRequestException('Invalid IANA timezone');}
}
function validMapUrl(url?:string|null):string|null{
 if(!url||!url.trim())return null;
 const v=url.trim();
 if(!/^https:\/\/[^\s]{4,400}$/i.test(v))throw new BadRequestException('map_url must be an https URL');
 return v;
}
class NewBranch {
 @IsOptional() @Length(0,90) name_fa?:string;
 @IsOptional() @Length(0,90) name_en?:string;
 @IsOptional() @Length(0,240) address_fa?:string;
 @IsOptional() @Length(0,240) address_en?:string;
 @IsOptional() @Length(2,64) timezone?:string;
 @IsOptional() @IsNumber() @Min(-90) @Max(90) latitude?:number;
 @IsOptional() @IsNumber() @Min(-180) @Max(180) longitude?:number;
 @IsOptional() @Length(0,400) map_url?:string;
}
class PatchBranch {
 @IsOptional() @Length(0,90) name_fa?:string;
 @IsOptional() @Length(0,90) name_en?:string;
 @IsOptional() @Length(0,240) address_fa?:string;
 @IsOptional() @Length(0,240) address_en?:string;
 @IsOptional() @Length(2,64) timezone?:string;
 @IsOptional() @IsNumber() @Min(-90) @Max(90) latitude?:number;
 @IsOptional() @IsNumber() @Min(-180) @Max(180) longitude?:number;
 @IsOptional() @Length(0,400) map_url?:string;
}
@Controller('api/v1/branches') export class BranchController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get() @Header('Cache-Control','no-store') list(){return this.db.query('SELECT id,name_fa,name_en,address_fa,address_en,timezone,latitude,longitude,map_url FROM branches WHERE active ORDER BY name_fa,id');}
 @Post() @UseGuards(ReceptionGuard) async create(@Body() b:NewBranch){
  const name=await fillBilingualPair(b.name_fa,b.name_en,90);
  const addr=await fillBilingualPair(b.address_fa,b.address_en,240);
  if(!name.fa||!name.en)throw new BadRequestException('At least one of name_fa or name_en is required');
  if(!addr.fa||!addr.en)throw new BadRequestException('At least one of address_fa or address_en is required');
  const tz=validTimeZone(b.timezone);const mapUrl=validMapUrl(b.map_url);
  const [row]=await this.db.query('INSERT INTO branches(id,name_fa,name_en,address_fa,address_en,timezone,latitude,longitude,map_url) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id',[randomUUID(),name.fa,name.en,addr.fa,addr.en,tz,b.latitude??null,b.longitude??null,mapUrl]);
  return row;
 }
 @Patch(':id') @UseGuards(ReceptionGuard) async update(@Param('id',ParseUUIDPipe) id:string,@Body() b:PatchBranch){
  const sets:string[]=[], vals:unknown[]=[id];
  const push=(col:string,val:unknown)=>{vals.push(val);sets.push(`${col}=$${vals.length}`);};
  if(b.name_fa!==undefined||b.name_en!==undefined){
   const n=await fillBilingualPair(b.name_fa,b.name_en,90);
   if(n.fa)push('name_fa',n.fa);
   if(n.en)push('name_en',n.en);
  }
  if(b.address_fa!==undefined||b.address_en!==undefined){
   const a=await fillBilingualPair(b.address_fa,b.address_en,240);
   if(a.fa)push('address_fa',a.fa);
   if(a.en)push('address_en',a.en);
  }
  if(b.timezone!==undefined)push('timezone',validTimeZone(b.timezone));
  if(b.latitude!==undefined)push('latitude',b.latitude);
  if(b.longitude!==undefined)push('longitude',b.longitude);
  if(b.map_url!==undefined)push('map_url',validMapUrl(b.map_url));
  if(!sets.length)throw new BadRequestException('No fields to update');
  const rows=await this.db.query(`UPDATE branches SET ${sets.join(',')} WHERE id=$1 AND active RETURNING id,name_fa,name_en,address_fa,address_en,timezone,latitude,longitude,map_url`,vals);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }
 @Delete(':id') @UseGuards(ReceptionGuard) async archive(@Param('id',ParseUUIDPipe) id:string){const rows=await this.db.query('WITH u AS (UPDATE branches SET active=false WHERE id=$1 AND active RETURNING id) SELECT id FROM u',[id]);if(!rows.length)throw new NotFoundException();return rows[0];}
}
export const branchInfo=`(SELECT json_build_object('name_fa',b.name_fa,'name_en',b.name_en,'address_fa',b.address_fa,'address_en',b.address_en,'timezone',b.timezone,'latitude',b.latitude,'longitude',b.longitude,'map_url',b.map_url) FROM branches b WHERE b.id=appointment_slots.branch_id) AS branch`;
