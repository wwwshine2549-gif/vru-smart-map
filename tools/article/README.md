# สร้างบทความ
1. `mkdir -p shots && node shots.js` ถ่ายหน้าจอเว็บจริง 4 ขั้น
2. `node figures.js img shots [ปีแรกของแผนที่]` วาดภาพประกอบแบบเอกสาร · พอรู้ปีแรกจากฝ่ายอาคารแล้วใส่ เช่น `2540` เส้นเวลาจะไล่ทุกปีให้เอง
3. `python3 make_article.py img ../../docs/บทความ-VRU-Smart-Map-ร่าง.docx` แล้วแปลงเป็น PDF (ต้องมีฟอนต์ TH Sarabun New)
`img/f_field.jpg` เป็นภาพถ่ายลงพื้นที่ ไม่ได้สร้างจากสคริปต์
