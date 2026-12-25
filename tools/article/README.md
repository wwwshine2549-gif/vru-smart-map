# สร้างบทความ
**ต้องติดตั้งฟอนต์ TH Sarabun New ตัวจริงของ SIPA (รุ่น 1.35) ใน `~/.fonts`** เช่น จากแพ็กเกจ npm `@apw-pdf/fonts` ห้ามใช้รุ่น webfont ตัวอักษรใหญ่กว่าของจริงราว 1.5 เท่า ทำให้จำนวนหน้าและระยะบรรทัดผิด
วิธีเช็ก: แปลงไฟล์ตัวอย่างบทความของอาจารย์เป็น PDF ต้องได้ 7 หน้า

1. `mkdir -p shots && node shots.js` ถ่ายหน้าจอเว็บจริง 4 ขั้น
2. `node figures.js img shots [ปีแรกของแผนที่]` วาดภาพแบบเอกสาร · พอรู้ปีแรกจากฝ่ายอาคารแล้วใส่ เช่น `2540` เส้นเวลาจะไล่ทุกปีให้เอง
3. `python3 make_article.py img a.docx` รูปแบบอ้างอิงไฟล์ตัวอย่างบทความวิชา 117
4. ทำ PDF: `mkdir -p pv && python3 pdf_variant.py && soffice --headless --convert-to pdf --outdir pv pv/a.docx`

`make_interview.py <ไฟล์.docx>` สร้างใบสัมภาษณ์ฝ่ายอาคาร · `img/f_field.jpg` เป็นภาพถ่ายจริง ไม่ได้สร้างจากสคริปต์
