# แปลงแผ่นชิ้นส่วนตัวละคร av_*.png เป็น av_*.bin (กว้าง สูง + RGBA ดิบบีบ zlib) กันระบบบีบภาพระหว่างทางเปลี่ยนสีกุญแจ | รันใหม่ทุกครั้งที่แก้ av_*.png
import glob,struct,zlib; from PIL import Image
for f in sorted(glob.glob('/home/claude/fish/game/assets/av_*.png')):
    im=Image.open(f).convert('RGBA'); d=b'TIDE'+struct.pack('>II',*im.size)+zlib.compress(im.tobytes(),9); open(f[:-3]+'bin','wb').write(d); print(f.split('/')[-1],len(d))
