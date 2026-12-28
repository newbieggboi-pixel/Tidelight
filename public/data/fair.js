// Stable positions are stored in the server passport.
export const islands=[
 ['หมู่บ้านต้นน้ำ','ลุงสาย',['หมู่บ้าน','บึงน้ำจืด','แม่น้ำ'],'pond'],
 ['เกาะปะการัง','มาริน',['ชายหาด','แนวปะการัง','ถ้ำใต้น้ำ'],'reef'],
 ['เกาะพายุ','กัปตันคราม',['ทะเลเปิด','ซากเรือ','จุดตกปลากลางพายุ'],'sea'],
 ['เกาะเหมันต์','ยูคิ',['ทะเลน้ำแข็ง','น้ำพุร้อน'],'ice'],
 ['เกาะต้องห้าม','ผู้เฝ้าร่องลึก',['ทะเลลึก','ร่องมหาสมุทร'],'deep']
];
export const celebrations=[
 ['เทศกาลสี่ฤดู','ตกปลา','กลีบวสันต์','#f29fc3'],
 ['ฝนดาวตก','สะสมสายพันธุ์ต่างกัน','หางดาว','#78deff'],
 ['คืนพระจันทร์สีเลือด','ตกปลาหนักอย่างน้อย 1 กก.','จันทร์ชาด','#ff565a'],
 ['เทศกาลตกปลา','ตกนอกบึง','ครีบสุริยะ','#ffc34d']
];
export const goods=['ชุดกัปตันคริสต์มาส','ผมม่วงพลบค่ำ','หมวกซานต้าหิมะ','กิ๊บไข่มุก','เรืออำพัน','เบ็ดแสงเหนือ','เกล็ดหิมะ','เบ็ดคริสมาส','หมวกกัปตันแชมป์'];
export const gifts=[2,2,2,3,3,3,5];
export const fightDistance=160;
export const baitIcons={worm:6,dough:7,shrimp:8,glow:9,lure:10,squid:11,star:35,abyss:23,petal:47,krill:8,marlin:11};
export const eligible=f=>f.tier===0 && f.time==='any' && !f.weather && !f.event && !f.season && f.zone!=='xmas';
// The server generates the UUID. Replay uses the exact same draw, never the dex.
export function challenge(ticket,zone,fish) {
 const pool=fish.filter(f=>f.zone===zone && eligible(f));
 const n=parseInt(ticket.slice(0,8),16);
 return {id:pool[n%pool.length].id,size:.7+(parseInt(ticket.slice(-6),16)%851)/1000};
}
