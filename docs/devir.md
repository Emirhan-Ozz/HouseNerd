# Devir notu

## Şu anki durum

Bu klasör görsel dal içindir (`gorsel/guzellestirme`); iş bitti, birleştirme bekliyor.

**27.12.2026 04:16 itibarıyla.** Önce güncel hâle bak: `C:\GitHub\HouseNerd\.ekip\gunluk.txt` sonu ve `docs/gorevler.md` (`[x]` bitti, `[!]` atlandı).

- **Bekçi** `C:\GitHub\HouseNerd`, dal `gece/hesap-ve-liderlik`: Codex, limitteyken Claude (Sonnet) çalışıyor. 9/52 bitti, "[zor] Ortak oturum modülü" sürüyor. Çalışırken o klasöre elle dokunma.
- **Durduysa** (`.ekip/kilit` yok ya da pid ölü): repo temizse ve `[ ]` görev varsa, CLAUDE*/ANTHROPIC* ortam değişkenlerini temizleyip `C:\GitHub\ekip\gece.cmd C:\GitHub\HouseNerd --bitis yok --tur 200 --push`. Kısa sürede peş peşe `[!]` varsa önce `.ekip/tur-N-*.txt` içindeki gerçek hataya bak.
- **Limitler:** Codex 5 saatlik 05:38, Claude 5 saatlik 06:30 civarı yenilenir. İkisi de doluyken bekçi 30 dk arayla dener. Claude girişi 401 verirse bekçi o çalışmada Claude'u bırakır, Codex sürer.
- **Bilinen:** 03:08-03:17 arası Codex'in "out of credits" mesajı tanınmadığı için 46 görev boşa atlanmıştı; düzeltildi (`ekip` f153a9d), görevler geri açıldı. O aralıktaki 46 `ekip(codex)` commit'i boş kayıttır, iş yapılmış sanma.
- **Görsel iş hazır:** `C:\GitHub\HouseNerd-gorsel`, dal `gorsel/guzellestirme`, push edildi. Bekçi bitince `gece/hesap-ve-liderlik` üstüne birleştirilecek; adımlar o klasörde `docs/gorsel.md` (`?v=` numaraları bilerek artırılmadı, `surum.sh` çalıştırılacak). ChessNerd dosyalarında çakışma beklenir, bekçi de orada çalıştı.
- **Onay ister:** `main`'e birleştirme (canlı siteyi yayınlar) ve canlı Supabase'e SQL. İkisi de yapılmadı, Deniz'e sor.
- **Yöneticilik:** Deniz'in WordNerd hesabı Rhine, yönetici. "Admin girişi" sekmesi çalışmıyor, "Kullanıcı girişi"nden girince panel açılıyor. Kalıcı çözüm Emirhan'ın Supabase'de `app_metadata.role` değerini admin yapması.

