"""Lumosity yorumlarını sayar. Kullanım: python -I analiz/analiz.py lumosity-feedbacks.md > analiz/RAPOR.md
Kaynak: https://github.com/seyyah/challenge1 (dosya repoya konmadı)."""
import re, sys
sys.stdout.reconfigure(encoding='utf-8')
HEAD = re.compile(r'^\[(\d)★\] .* - (\d{4}-\d\d-\d\d) [\d:]+ \(')
KONU = {
    'Ücret duvarı': r'subscri|premium|pay(ing|wall|ment)?\b|paid|\bfree\b|expensive|price|\bcost',
    'Giriş / hesap sorunu': r'log ?in|sign ?in|log ?ged out|password|my account',
    'Oyunu seçme, atlama, değiştirme': r'(choose|pick|select|skip|switch|swap).{0,40}(game|exercise)|(game|exercise)s?.{0,40}(choose|pick|select|skip|switch|swap)',
    'Çökme, donma': r'crash|freez|froze|won.?t (open|load)|not (opening|loading)',
    'İptal / iade': r'refund|cancel',
    'Çevrimdışı': r'offline|no internet|without (internet|wi-?fi)|internet connection',
    'Anlatım yetersiz': r'tutorial|instructions?|don.?t understand|confusing|unclear',
    'Reklam': r'\bads?\b|advert',
    'Küçük yazı, küçük düğme': r'(small|tiny).{0,25}(text|font|print|screen|button)|(text|font|print|button)s?.{0,25}(small|tiny)',
    'Renk körlüğü': r'colou?r.?blind',
}
yorum, cur = [], None
for line in open(sys.argv[1], encoding='utf-8', errors='replace'):
    m = HEAD.match(line)
    if m: cur = [int(m[1]), m[2], '']; yorum.append(cur)
    elif cur and not line.startswith('-----'): cur[2] += line.lower()
dusuk = [y for y in yorum if y[0] <= 3]
print(f'# 49 bin Lumosity yorumu ne diyor?\n\n{len(yorum)} yorum, {min(y[1] for y in yorum)} ile {max(y[1] for y in yorum)} arası. {len(dusuk)} tanesi 3 yıldız ve altı.\n')
print('| Konu | 3 yıldız ve altı | Bütün yorumlar | Düşük yıldızlılar içindeki pay |\n|---|---:|---:|---:|')
rows = [(k, sum(bool(re.search(p, y[2])) for y in dusuk), sum(bool(re.search(p, y[2])) for y in yorum)) for k, p in KONU.items()]
for k, a, b in sorted(rows, key=lambda r: -r[1]): print(f'| {k} | {a} | {b} | %{100*a/len(dusuk):.1f} |')
print('\nSayım İngilizce anahtar kelimeyle yapıldı: başka dildeki yorumlar kaçar, "worth paying" gibi olumlu geçişler de sayılır. Bir yorum birden çok konuya girebilir. Sıralama fikir verir, kesin oran değildir.')
