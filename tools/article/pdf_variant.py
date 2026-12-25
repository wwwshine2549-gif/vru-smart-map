# LibreOffice ไม่รองรับ "กระจายแบบไทย" ใช้จัดชิดขอบสองข้างแทนเฉพาะตอนทำ PDF
from docx import Document; from docx.oxml.ns import qn
d=Document('a.docx')
for j in d.element.body.iter(qn('w:jc')):
    if j.get(qn('w:val'))=='thaiDistribute': j.set(qn('w:val'),'both')
d.save('pv/a.docx')
