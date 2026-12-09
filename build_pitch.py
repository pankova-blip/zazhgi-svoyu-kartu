from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader

pdfmetrics.registerFont(TTFont('V', '/System/Library/Fonts/Supplemental/Verdana.ttf'))
pdfmetrics.registerFont(TTFont('VB', '/System/Library/Fonts/Supplemental/Verdana Bold.ttf'))
W, H = 960, 540
c = canvas.Canvas('presentation-v2.pdf', pagesize=(W, H))
navy, violet, pale, ink, gold = map(HexColor, ['#151127', '#745CF2', '#EEEDFF', '#1D1D1D', '#FFD184'])

def bg(color):
    c.setFillColor(color); c.rect(0, 0, W, H, fill=1, stroke=0)
def line(text, x, y, size=24, color=ink, bold=False):
    c.setFillColor(color); c.setFont('VB' if bold else 'V', size); c.drawString(x, y, text)
def footer(n, dark=False):
    line('ЗАЖГИ СВОЮ КАРТУ', 56, 35, 10, pale if dark else violet, True)
    line(str(n), 885, 35, 10, pale if dark else violet)
def nextslide(): c.showPage()

bg(navy)
c.drawImage('lighthouse-background.png', 475, 0, width=485, height=540, preserveAspectRatio=False, mask='auto')
c.setFillColor(navy); c.rect(0, 0, 490, H, fill=1, stroke=0)
line('Зажги', 56, 360, 59, pale, True); line('свою карту', 56, 290, 59, pale, True)
line('От идеи поездки', 58, 200, 21, pale); line('до личного огонька', 58, 168, 21, pale)
footer(1, True); nextslide()
bg(pale); line('Между «хочу туда»', 56, 406, 40, ink, True); line('и поездкой — много решений', 56, 352, 40, ink, True)
line('Куда ехать   /   как добраться   /   где остановиться', 58, 242, 20, violet, True)
line('Зимой важно отдельно проверить доступность и последний участок пути', 58, 164, 16, ink)
line('Продуктовая гипотеза, не результат исследования', 58, 125, 14, ink)
footer(2); nextslide()
bg(violet); line('Четыре коллекции — одна карта', 56, 426, 37, pale, True)
for i, (a,b) in enumerate([('МАЯКИ','свет у моря'),('ВОДОПАДЫ','сила воды'),('ОЗЁРА','простор'),('ТЕРМЫ','тепло зимой')]):
    x=56+i*220; c.setFillColor(pale); c.roundRect(x, 194, 205, 150, 18, fill=1, stroke=0)
    line(a,x+16,285,16,violet,True); line(b,x+16,240,15,ink)
line('12 мест в демонстрационной подборке', 58, 129, 18, pale)
footer(3, True); nextslide()
bg(navy); line('От маяка — к поездке',56,435,39,pale,True)
for i, (title, body) in enumerate([('1  До города','Билет до Владивостока'),('2  К маяку','Последний участок и погода'),('3  Остаться','Отель или аренда авто')]):
    x=56+i*290; c.setStrokeColor(gold); c.line(x,337,x+260,337); c.setFillColor(gold); c.circle(x+8,337,5,fill=1,stroke=0)
    line(title,x,288,21,pale,True); line(body,x,248,14,pale)
line('Пример маршрута; доступность и зимние условия нужно уточнить',56,147,15,pale)
footer(4, True); nextslide()
bg(pale); line('После поездки загорается огонёк',56,425,35,ink,True)
c.drawImage('map-demo.png',56,145,width=470,height=230,preserveAspectRatio=True,anchor='c',mask='auto')
line('Отметка на карте',570,302,22,ink,True); line('Фото в паспорте',570,254,22,ink,True)
line('Отметка хранится в браузере;',570,196,14,ink); line('фото — до обновления страницы',570,174,14,ink)
footer(5); nextslide()
bg(violet); line('Что проверим с путешественниками',56,418,34,pale,True)
line('Переходят ли от места',56,310,25,pale,True); line('к поиску билетов и жилья?',56,272,25,pale,True)
line('Возвращаются ли за следующей коллекцией?',56,200,21,pale)
line('Влияние на продажи и возврат пока не измерено',56,128,15,pale)
footer(6,True); nextslide()
bg(navy); line('Открой первую точку',56,405,46,pale,True)
line('Выбери место. Спланируй путь.',56,302,23,pale); line('Вернись и зажги огонёк.',56,264,23,pale)
line('zazhgi-svoyu-kartu.vercel.app',56,161,19,gold,True)
c.linkURL('https://zazhgi-svoyu-kartu.vercel.app/',(56,150,520,185),relative=0)
line('Прототип · 12 мест · направления и условия требуют проверки',56,108,13,pale)
footer(7,True); c.save()
