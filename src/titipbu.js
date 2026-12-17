// TitipBu core: Indonesian voice-note consignment for ibu PKK village shops.
const NUM={nol:0,satu:1,dua:2,tiga:3,empat:4,lima:5,enam:6,tujuh:7,delapan:8,sembilan:9,sepuluh:10,sebelas:11,selusin:12,setengah:0.5,siji:1,loro:2,telu:3,papat:4,enem:6,pitu:7,wolu:8,sanga:9,sepuluhe:10,sewelas:11,rolas:12,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
function parseNumber(s){s=s.trim().toLowerCase();
  if(/^\d+([.,]\d+)?$/.test(s))return parseFloat(s.replace(',','.'));
  let t=0;const w=s.split(/\s+/);
  for(let i=0;i<w.length;i++){if(w[i]==='belas')t+=10;else if(w[i]==='puluh')t=(t||1)*10;
    else if(w[i]==='ratus')t=(t||1)*100;else if(w[i]==='ribu')t=(t||1)*1000;
    else if(NUM[w[i]]!==undefined)t+=NUM[w[i]];}
  return t||null;}
const UNITS=['kilo','kg','gram','ons','butir','biji','ikat','bungkus','buah','liter','pack','papan','ekor'];
// "Titip cabai dua kilo harga empat puluh ribu, telur sepuluh butir"
function parseTitipan(text){
  const clean=text.toLowerCase().replace(/\b(titipkan|titip|tolong|bu|ya|dong|nyuwun|tulung|nggih|please|consign)\b/g,' ').replace(/\s+/g,' ').trim();
  const parts=clean.split(/,| dan | sama /).map(x=>x.trim()).filter(Boolean);const items=[];
  for(const p of parts){
    const priceM=p.match(/harga\s+([\w\s]+)$/);
    const price=priceM?parseNumber(priceM[1].replace(/ribu.*/,'ribu')):null;
    const body=priceM?p.slice(0,priceM.index).trim():p;
    const m=body.match(/^(.+?)\s+([\d.,]+|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|selusin|siji|loro|telu|papat|enem|pitu|wolu|sanga|sewelas|rolas|one|two|three|four|five|six|seven|eight|nine|ten|setengah(?:\s+\w+)?)\s*(kilo|kg|gram|ons|butir|biji|ikat|bungkus|buah|liter|pack|papan|ekor)?$/);
    if(!m)continue;const qty=parseNumber(m[2]);if(!qty)continue;
    items.push({name:m[1].trim(),qty,unit:m[3]||'buah',price:price||null});}
  return items;}
class TitipBu{
  constructor(store={stock:[],orders:[],audit:[],seq:0}){this.s=store;}
  log(type,data){this.s.audit.push({at:new Date().toISOString(),type,...data});}
  // Step 1: voice transcript -> pending confirmation (human approves before stock/money)
  propose(owner,transcript){const items=parseTitipan(transcript);
    if(!items.length)throw new Error('Tidak terbaca barangnya, ulangi ya Bu');
    const id='T'+(++this.s.seq);this.log('propose',{id,owner,items});
    return{id,owner,items,status:'menunggu_konfirmasi',
      message:`Bu ${owner}, titip ${items.map(i=>`${i.name} ${i.qty} ${i.unit}`).join(', ')}. Betul? Balas YA.`};}
  confirm(id,approved=true){const a=this.s.audit.find(x=>x.id===id&&x.type==='propose');
    if(!a)throw new Error('Usulan tidak ditemukan');
    if(!approved){this.log('reject',{id});return{status:'dibatalkan'};}
    for(const i of a.items){const ex=this.s.stock.find(x=>x.owner===a.owner&&x.name===i.name);
      if(ex)ex.qty+=i.qty;else this.s.stock.push({owner:a.owner,...i});}
    this.log('confirm',{id});return{status:'stok_masuk',stock:this.s.stock};}
  order(buyer,name,qty){const st=this.s.stock.find(x=>x.name===name&&x.qty>=qty);
    if(!st)throw new Error('Stok tidak cukup');
    st.qty-=qty;const code='A-'+String(++this.s.seq).padStart(2,'0');
    const total=st.price?st.price*qty:null;
    const o={buyer,name,qty,code,total,owner:st.owner,status:'menunggu_ambil',paid:false};
    this.s.orders.push(o);this.log('order',o);return o;}
  // Money moves only with explicit human approval
  approvePayment(code,approvedBy){const o=this.s.orders.find(x=>x.code===code);
    if(!o)throw new Error('Kode tidak ditemukan');
    o.paid=true;o.status='selesai';o.approvedBy=approvedBy;this.log('payment_approved',{code,approvedBy});return o;}
  lowStock(min=2){return this.s.stock.filter(x=>x.qty<=min);}
  recap(){const done=this.s.orders.filter(o=>o.paid);
    const perOwner={};for(const o of done)perOwner[o.owner]=(perOwner[o.owner]||0)+(o.total||0);
    return{date:new Date().toISOString().slice(0,10),orders:done.length,
      omzet:done.reduce((a,o)=>a+(o.total||0),0),hakPemilik100Persen:perOwner,
      stokMenipis:this.lowStock(),
      message:`Rekap hari ini: ${done.length} order selesai, omzet Rp${done.reduce((a,o)=>a+(o.total||0),0).toLocaleString('id-ID')}. Hak pemilik titipan 100%.`};}
}
const I18N={
 id:{confirm:(o,items)=>`Bu ${o}, titip ${items}. Betul? Balas YA.`,recap:(n,om)=>`Rekap hari ini: ${n} order selesai, omzet Rp${om.toLocaleString('id-ID')}. Hak pemilik titipan 100%.`,stock:'Stok masuk',pickup:'Kode ambil'},
 jv:{confirm:(o,items)=>`Bu ${o}, titip ${items}. Leres? Wangsuli NGGIH.`,recap:(n,om)=>`Rekap dinten menika: ${n} order rampung, omzet Rp${om.toLocaleString('id-ID')}. Hak sing duwe titipan 100%.`,stock:'Stok mlebet',pickup:'Kode mendhet'},
 en:{confirm:(o,items)=>`Mrs ${o}, consigning ${items}. Correct? Reply YES.`,recap:(n,om)=>`Today: ${n} completed orders, revenue Rp${om.toLocaleString('id-ID')}. Consignment owner receives 100%.`,stock:'Stock added',pickup:'Pickup code'}};
function detectLang(t){t=t.toLowerCase();
 if(/\b(siji|loro|telu|papat|enem|pitu|wolu|sanga|nggih|nyuwun|tulung|leres)\b/.test(t))return'jv';
 if(/\b(please|consign|eggs|chili|kilos)\b/.test(t))return'en';return'id';}
module.exports={parseTitipan,parseNumber,TitipBu,I18N,detectLang};
