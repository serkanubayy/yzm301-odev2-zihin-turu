# Zihin Turu

YZM301 Ödev 2, Serkan Ubay (241478064). Son tarihten sonra tamamlandı.

Oyna: https://serkanubayy.github.io/yzm301-odev2-zihin-turu/

Ödev kaynağı ([seyyah/challenge1](https://github.com/seyyah/challenge1)) yalnızca Lumosity uygulamasının mağaza yorumlarını içeriyor, yazılı bir görev tanımı yok. Ben bunu "yorumlardaki şikâyetleri bul, onları çözen bir uygulama yap" diye yorumladım.

## Yorumlardan çıkan kararlar

49.703 yorumun 8.727'si 3 yıldız ve altı. Sayımın tamamı `analiz/RAPOR.md` dosyasında.

| Şikâyet (3 yıldız ve altı) | Yorum | Zihin Turu'nda |
|---|---:|---|
| Ücret duvarı | 3724 | Her oyun açık, ödeme yok |
| Giriş / hesap sorunu | 519 | Hesap yok, kayıt tarayıcıda, yedek indirilebilir |
| Reklam | 171 | Reklam yok |
| Anlatım yetersiz | 113 | Her oyundan önce tek cümlelik kural |
| Çevrimdışı | 103 | İlk açılıştan sonra internetsiz çalışır, telefona kurulabilir |
| Oyun seçememe, atlayamama | 94 | Günlük turdaki oyun değiştirilir ya da tamamen çıkarılır |
| Renk körlüğü | 46 | Hiçbir cevap renge bağlı değil: şekil, dolgu ve yazı kullanılır |
| Küçük yazı | 6 | Büyük yazı ayarı |

Lumosity'nin oyunları, adları ve görselleri kullanılmadı.

## Oyunlar

- **Kare Hafızası**: yanan kareleri hatırla.
- **Yön Değiştir**: dolu okta gösterdiği yön, boş okta durduğu taraf.
- **Bir Önceki**: şekil bir öncekiyle aynı mı?
- **Tam Toplam**: sayılardan hedefi tuttur.

Üst üste iki doğru oyunu zorlaştırır, bir yanlış kolaylaştırır. Sakin mod ezberleme süresini oyuncuya bırakır.

## Test

```
npm test              # 7 birim test
node tests/e2e.mjs    # 4 oyunu tarayıcıda baştan sona oynar (playwright gerekir)
python -I analiz/analiz.py lumosity-feedbacks.md
```

Yerelde açmak için klasörde `npx serve` yeterli.

## Sınırlar

- Yorum sayımı anahtar kelimeyle yapıldı, sıralama fikir verir ama kesin oran değildir.
- Kayıt yalnız bu tarayıcıdadır; cihaz değişince yedek dosyasını taşımak gerekir.
- Gerçek kullanıcıyla denenmedi. Oyunlar zekâ artırdığını iddia etmez.
- Kod Claude Code ile yazıldı.
