# คลิปสอนใช้เว็บ (motion graphic 46 วินาที)

รันทุกคำสั่งจากโฟลเดอร์ `tools/motion` (ต้องมี Node + Playwright, Python + numpy, ffmpeg)

```
mkdir -p mg2/a mg2/f3 mg2/prev
node mg2/cap_ui.js m && node mg2/cap_ui.js d            # ภาพหน้าจอเว็บจริง
node mg2/cap3d.js mg2/f3 22.9 35 30 1920 1080           # เฟรม 3D จากเว็บจริง (กล้องจาก cam.js)
node mg2/still.js 2.4,12.9,28.4                         # ดูภาพนิ่งที่วินาทีนั้น ๆ ใน mg2/prev
python3 mg2/audio.py                                    # ดนตรี + เสียงประกอบ
for i in 0 1 2 3; do node mg2/render.js $i 4 & done; wait
ffmpeg -f concat -safe 0 -i mg2/l.txt -c:v libx264 -crf 21 -pix_fmt yuv420p mg2/v.mp4
```

- `film.js` = เวลาและแอนิเมชันทุกฉาก · `cam.js` = กล้อง/เส้นทาง ใช้ร่วมกันทั้ง 2D และ 3D
- แก้เวลาหรือกล้องช่วงเดิน (วินาที 19–35) ต้องเก็บเฟรม 3D ใหม่ด้วย
- `geom.json` สร้างจาก `map_home.svg` ด้วย `geom.py` (ต้องมี shapely, svgelements, lxml)
