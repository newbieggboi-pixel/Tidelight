import pickle,numpy as np,cv2,sys   # ดูชิ้นเดี่ยว: ซ้ายจริง ขวามาส์กย้อม (ม่วง)
N,at=pickle.load(open('/home/claude/fish/ref/parts.pkl','rb')); D=dict(zip(N,at))
def sh(names,cols,z,out,crop):
    x0,y0,w,h=crop; R=-(-len(names)//cols); s=np.full((R*(h+1),cols*(2*w+2),3),(74,154,160),np.uint8)
    for n,k in enumerate(names):
        o=D[k][y0:y0+h,x0:x0+w]; y,x=n//cols*(h+1),n%cols*(2*w+2)
        for j in(0,1): t=s[y:y+h,x+j*w:x+j*w+w]; q=o[...,:3].copy(); 
        for j in(0,1):
            q=o[...,:3].copy(); 
            if j: q[o[...,3]==254]=[255,0,255]; q[o[...,3]==253]=[0,255,0]
            t=s[y:y+h,x+j*w:x+j*w+w]; m=o[...,3]>0; t[m]=q[m]
    cv2.imwrite(out,cv2.resize(s[...,::-1],None,fx=z,fy=z,interpolation=0))
P='/home/claude/fish/prev/'
sh([f'hair{i}' for i in range(24)],6,4,P+'v_hair.png',(4,4,42,46)); sh([f'top{i}' for i in range(16)]+[f'bot{i}' for i in range(16)]+[f'full{i}' for i in range(10)],7,4,P+'v_cl.png',(8,0,32,32))
