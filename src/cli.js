#!/usr/bin/env node
// OpenClaw tool entry: node src/cli.js demo | propose "transkrip" | recap
const{TitipBu}=require('./titipbu');const fs=require('fs');
const DB=process.env.TITIPBU_DB||__dirname+'/../titipbu-db.json';
const load=()=>fs.existsSync(DB)?JSON.parse(fs.readFileSync(DB)):{stock:[],orders:[],audit:[],seq:0};
const save=s=>fs.writeFileSync(DB,JSON.stringify(s,null,2));
const cmd=process.argv[2];
if(cmd==='demo'){const t=new TitipBu();
  console.log('🎙️ Voice note Ibu Sari: "Titip cabai dua kilo harga empat puluh ribu, telur sepuluh butir"');
  const p=t.propose('Sari','Titip cabai dua kilo harga empat puluh ribu, telur sepuluh butir');
  console.log('🤖 TitipBu:',p.message);console.log('👩 Ibu Sari: YA');
  console.log('📦 Stok masuk:',JSON.stringify(t.confirm(p.id,true).stock));
  const o=t.order('Budi','cabai',1);
  console.log(`🛒 Budi pesan cabai 1 kilo -> kode ambil ${o.code}, total Rp${o.total.toLocaleString('id-ID')}`);
  console.log('💰 Uang menunggu persetujuan manusia...');t.approvePayment(o.code,'Ibu Sari');
  console.log('✅ Disetujui Ibu Sari.');console.log('📋',t.recap().message);
  console.log('🔎 Audit:',t.s.audit.map(a=>a.type).join(' -> '));}
else if(cmd==='propose'){const t=new TitipBu(load());const p=t.propose(process.argv[3]||'Ibu',process.argv[4]||'');
  save(t.s);console.log(JSON.stringify(p,null,2));}
else if(cmd==='recap'){console.log(new TitipBu(load()).recap().message);}
else console.log('Pakai: demo | propose <nama> "<transkrip>" | recap');
