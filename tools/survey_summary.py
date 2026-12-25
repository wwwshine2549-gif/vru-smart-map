"""สรุปแบบประเมินความพึงพอใจจาก CSV ของ Google Form
ใช้: python3 tools/survey_summary.py คำตอบ.csv
ถ้ามีคอลัมน์ "คุณเป็น" จะนับเฉพาะผู้ตอบที่เป็นนักศึกษาปี 1 · ไม่อ่านหรือพิมพ์คำตอบปลายเปิด"""
import csv, re, statistics as st, sys


def level(m):
    return next(n for lo, n in ((4.51, 'มากที่สุด'), (3.51, 'มาก'), (2.51, 'ปานกลาง'), (1.51, 'น้อย'), (0, 'น้อยที่สุด')) if round(m, 2) >= lo)


def main(path):
    rows = list(csv.reader(open(path, encoding='utf-8-sig')))
    head, data = rows[0], [r for r in rows[1:] if any(r)]
    who = next((i for i, h in enumerate(head) if h.strip().startswith('คุณเป็น')), None)
    total = len(data)
    if who is not None:
        data = [r for r in data if re.search(r'ปี\s*1(?!\d)', r[who])]
    cols = [i for i in range(len(head)) if data and i != who and all(re.match(r'[1-5]\s', (r + [''] * len(head))[i] + ' ') for r in data)]
    print(f'ผู้ตอบทั้งหมด {total} คน · นำมาคำนวณ {len(data)} คน' + ('' if who is not None else ' (ฟอร์มไม่มีข้อ "คุณเป็น" แยกกลุ่มไม่ได้)'))
    if len(data) < 30:
        print(f'ยังขาดอีก {30 - len(data)} คน จะครบ 30')
    print('\n| รายการ | x̄ | S.D. | ระดับ | มากขึ้นไป (%) |\n|---|---|---|---|---|')
    allv = []
    for i in cols:
        v = [int(r[i][0]) for r in data]
        name = (re.search(r'\[(.+)\]', head[i]) or [None, head[i]])[1]
        sd = st.stdev(v) if len(v) > 1 else 0
        print(f'| {name} | {st.mean(v):.2f} | {sd:.2f} | {level(st.mean(v))} | {100 * sum(x >= 4 for x in v) / len(v):.0f} |')
        if '[' in head[i]:
            allv += v
    if allv:
        print(f'| **รวมทุกด้าน** | {st.mean(allv):.2f} | {st.stdev(allv):.2f} | {level(st.mean(allv))} | {100 * sum(x >= 4 for x in allv) / len(allv):.0f} |')


if __name__ == '__main__':
    main(sys.argv[1])
