from docx import Document
from docx.shared import Pt, Inches, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH as AL
from docx.enum.table import WD_ALIGN_VERTICAL as VA
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
F='TH Sarabun New'
d=Document(); s=d.sections[0]; s.page_width,s.page_height=Cm(21),Cm(29.7); s.left_margin=s.right_margin=Cm(1.6); s.top_margin=Cm(1.3); s.bottom_margin=Cm(1.0); s.footer_distance=s.header_distance=Cm(.5)
st=d.styles['Normal']; st.font.name=F; st.font.size=Pt(15); rp=st.element.get_or_add_rPr(); rf=rp.find(qn('w:rFonts'))
for k in('w:ascii','w:hAnsi','w:cs','w:eastAsia'): rf.set(qn(k),F)
z=OxmlElement('w:szCs'); z.set(qn('w:val'),'32'); rp.append(z); st.paragraph_format.space_after=Pt(0)
def run(p,t,b=False,sz=16,col=None):
    r=p.add_run(t); r.bold=b; r.font.size=Pt(sz); c=OxmlElement('w:szCs'); c.set(qn('w:val'),str(int(sz*2))); r._element.get_or_add_rPr().append(c)
    if b: r._element.rPr.append(OxmlElement('w:bCs'))
    if col: r.font.color.rgb=RGBColor.from_string(col)
    return r
def P(parts,before=0,after=0,al=AL.LEFT,ls=20,ind=0):
    p=d.add_paragraph(); f=p.paragraph_format; f.space_before=Pt(before); f.space_after=Pt(after); f.line_spacing=Pt(ls); p.alignment=al; f.left_indent=Cm(ind)
    for x in parts if isinstance(parts,list) else [parts]: run(p,*x) if isinstance(x,tuple) else run(p,x)
    return p
def lines(n):  # เส้นจด
    for _ in range(n):
        p=P('',ls=22); b=OxmlElement('w:pBdr'); e=OxmlElement('w:bottom')
        q=OxmlElement('w:between')
        for x in (e,q):
            for k,v in(('val','dotted'),('sz','6'),('space','1'),('color','888888')): x.set(qn('w:'+k),v)
        b.append(e); b.append(q); p._p.get_or_add_pPr().insert(0,b)
def shade(c,col): e=OxmlElement('w:shd'); e.set(qn('w:val'),'clear'); e.set(qn('w:fill'),col); c._element.get_or_add_tcPr().append(e)
def table(head,rows,W,h,sz=13):
    t=d.add_table(rows=1+len(rows),cols=len(head)); t.style='Table Grid'; t.autofit=False
    for g,w in zip(t._tbl.tblGrid.findall(qn('w:gridCol')),W): g.set(qn('w:w'),str(int(w*567)))
    for r,row in enumerate([head]+rows):
        t.rows[r].height=Cm(h if r else .75)
        for i,x in enumerate(row):
            c=t.rows[r].cells[i]; c.width=Cm(W[i]); c.vertical_alignment=VA.CENTER; p=c.paragraphs[0]; p.paragraph_format.line_spacing=Pt(sz+3); p.alignment=AL.LEFT if (r and i==1) else AL.CENTER; run(p,x,r==0,sz)
            if r==0: shade(c,'E2E2E2')
    return t
P([('ใบสัมภาษณ์ฝ่ายอาคาร · แผนที่ของมหาวิทยาลัย',True,24)],ls=29)
P([('VGE117 กลุ่มที่ 3 · โครงการ VRU Smart Map · ใช้เวลาประมาณ 15 นาที',False,15,'555555')],after=4)
P('ผู้ให้ข้อมูล ......................................... ตำแหน่ง ......................................... วันที่ .................',ls=21)
P('ผู้ถาม .................... ผู้จด ....................  ขออนุญาต  ☐ อัดเสียง  ☐ ถ่ายรูป  ☐ ใส่ชื่อ',ls=21,after=4)
P([('พูดเปิด  ',True),'“สวัสดีครับ พวกผมเป็นนักศึกษาปี 1 ทำโครงงานแผนที่มหาวิทยาลัย อยากขอให้พี่เล่าเรื่องการทำแผนที่ให้ฟังหน่อยครับ”'],after=4)
P([('1. มหาวิทยาลัยเริ่มทำแผนที่ตั้งแต่ พ.ศ. ไหนครับ ฉบับแรกเป็นแบบไหน ทำยังไง',True,17)],before=4,ls=20); lines(4)
P([('2. หลังจากนั้นเปลี่ยนครั้งใหญ่ปีไหนบ้าง เปลี่ยนเพราะอะไรครับ',True,17),('  (ช่วยดูว่าปีถูกไหม)',False,15,'555555')],before=9,after=3,ls=20)
table(['พ.ศ.','แผนที่แบบไหน','ถูกไหม','เปลี่ยนเพราะอะไร / แก้เป็น'],[['','ฉบับแรก','',''],['2559','แผนผัง 2D ทำด้วยโปรแกรม Visio เป็น PDF','',''],['2561','แผนผังในคู่มือปฐมนิเทศ + ซีดี','',''],['2567','หน้าแผนที่บนเว็บมหาวิทยาลัย','',''],['2569','แผนผังใหม่ และเว็บ map.vru.ac.th','',''],['','','',''],['','','','']],[1.8,6.6,1.7,7.7],.85,15)
P([('3. ตอนนี้เผยแพร่แผนที่ทางไหนบ้างครับ ใครดูแล map.vru.ac.th เริ่มปีไหน',True,17)],before=9,ls=20); lines(3)
P([('4. ถ้าห้องหรืออาคารเปลี่ยน ใครแจ้ง ใครแก้แผนที่ครับ',True,17)],before=9,ls=20); lines(2)
d.add_page_break()
P([('5. เวลาทำแผนที่สักฉบับ เริ่มจากทำอะไร แล้วทำอะไรต่อจนเสร็จครับ',True,17)],ls=20)
P([('พวกผมร่างขั้นตอนไว้ พี่ช่วยขีดออก แก้ หรือเติมได้เลยครับ · ตัวเลขคร่าว ๆ ก็ได้',False,15,'555555')],after=3)
S=['ลงพื้นที่ตามเก็บข้อมูลทีละห้อง','รวบรวมข้อมูลทั้งหมด','จัดทำแผนผัง 2D (โปรแกรม Visio → PDF)','ติดต่อหน่วยงานให้ประสานคณะรวบรวมข้อมูล','จัดทำแผนผังฉบับปรับปรุง','ตรวจความถูกต้องกับหน่วยงานเจ้าของอาคาร','เสนอผู้บริหารอนุมัติ','ทำไฟล์ฉบับเผยแพร่ (PDF / ภาพ)','ส่งงานประชาสัมพันธ์ลงเว็บไซต์','พิมพ์ป้ายแผนผัง ติดตั้งในพื้นที่','ส่งให้หน่วยงานใช้ในคู่มือ / ปฐมนิเทศ','รับแจ้งเมื่ออาคารหรือห้องเปลี่ยน','รวบรวมรายการที่ต้องแก้','ปรับปรุงแผนผังฉบับใหม่','เผยแพร่ฉบับปรับปรุง']
table(['ขั้น','กิจกรรม (ร่างของกลุ่ม)','✓ / แก้','ใครทำ','เวลา','งบ (บาท)','คน'],[[str(i+1),x,'','','','',''] for i,x in enumerate(S)]+[['','(เติมขั้นที่ขาด)','','','','','']],[1.1,6.7,1.7,3.3,1.9,1.9,1.2],.98,15)
P([('ก่อนกลับ',True,17)],before=8,ls=21)
for x in ['☐ ขอถ่ายรูปแผนที่เก่าหรือเอกสารที่มี   ☐ ขอถ่ายรูปตอนสัมภาษณ์ 1–2 รูป','☐ ประตูหลักอาคาร 100 ปี อยู่ด้านไหน ..........................................................','☐ ขออนุญาตติด QR หน้าอาคารที่เหลือ 65 อาคาร   ได้ / ไม่ได้ / ขอที่ ....................','☐ รูปอาคารจาก map.vru.ac.th ใช้ในเว็บของกลุ่มได้ไหม   ได้ / ไม่ได้ / ขอที่ ................','☐ ถ้ามีเรื่องที่พี่ไม่ทราบ ควรถามใครต่อ .............................. เบอร์ภายใน ....................']: P(x,ls=21)
import sys; d.save(sys.argv[1])
