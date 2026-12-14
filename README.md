# Son Saniye Studio Lite

**[Tarayıcıda aç · Open editor](https://xpm911.github.io/Son-Saniye-Studio-Lite/)**

An offline-capable vertical video editor with a Turkish interface. Reframe a clip, burn in subtitles, adjust voice levels and save a 9:16 video. No account or analytics. Optional speech transcription downloads Transformers.js from jsDelivr and Whisper Tiny from Hugging Face. Media is processed in the browser.

**[Download the source ZIP](https://github.com/xpm911/Son-Saniye-Studio-Lite/archive/refs/heads/main.zip)**, extract the folder and open `index.html` in a recent desktop Chrome browser. Your video stays on your device.

## Türkçe hızlı başlangıç

1. [ZIP dosyasını indir](https://github.com/xpm911/Son-Saniye-Studio-Lite/archive/refs/heads/main.zip), klasöre çıkar ve `index.html` dosyasına çift tıkla.
2. **Video seç** ile kendi klibini aç. Tümünü göstermek için bulanık arka planı kullan veya **Ortadan kırp** seç.
3. **SRT aç** ile UTF-8 altyazı yükle ya da metni yapıştır. Düz metin, cümle uzunluklarına göre klibe dağıtılır. Tam eşleşme için zamanlı SRT kullan. Kelime vurgusu yaklaşık zamanlıdır.
4. Oynatırken ses düzeyini kontrol et. **Dengele** dinamik aralık sıkıştırması uygular. Gösterge anlık RMS ve tepe uyarısı verir. Kelime telaffuzunu ölçmez.
5. **Videoyu dışa aktar** düğmesine bas, sekmeyi görünür tut ve klip bittiğinde **Videoyu kaydet** bağlantısına tıkla. Altyazıları ayrıca SRT olarak indirebilirsin.

## 0.3.0

[English editor](https://xpm911.github.io/Son-Saniye-Studio-Lite/?lang=en) · [Türkçe editör](https://xpm911.github.io/Son-Saniye-Studio-Lite/?lang=tr)

Watch the 24-second Turkish demo with English captions. Choose **Edit sample clip** on the live site to try the editor with the demo. Select the spoken language independently of the interface. Open **Auto captions & silence removal**, choose Turkish or English and select **Transcribe**. Review the generated text before exporting. The demo uses synthetic narration and animated illustrations.

Ana sayfada **Tanıtımı izle** ile örneği oynat. **Örnek klibi düzenle** ile kendi videonu seçmeden editörü dene. Konuşma dili arayüzden bağımsızdır. Tanıtımda yapay ses ve özgün animasyon kullanıldı.

## 0.2.0

- Hikâye, Hızlı kesit ve Sinematik şablonlarından birini seç. Çıktılar filigransızdır.
- **Konuşmadan altyazı ve sessizlikler** altında Türkçe dökümü başlat. İlk kullanımda model indirilir. Konuşma olmayan kliplerde veya gürültüde yanlış metin oluşabilir. Metni kontrol edip düzenle.
- **Sessizlikleri bul** ve **Sessizlikleri atla** ile düşük seviyeli aralıkları önizle. Ses analizi en fazla 180 saniye ve 250 MB ile sınırlıdır. Atlamalar gerçek zamanlıdır ve cihaz hızına bağlı olarak kayma olabilir. Orijinal dosya korunur.
- Konuşma filtresi düşük frekanslı uğultuyu ve yüksek frekansları azaltır. Konuşma ile aynı frekanstaki sesleri ayıramaz.

## Example / Örnek

Paste this example into the caption field for a clip at least four seconds long.

```srt
1
00:00:00,000 --> 00:00:02,000
İstanbul'da gün doğuyor.

2
00:00:02,000 --> 00:00:04,000
Şehrin ilk vapuru kalktı.
```

## Limits

Export runs in real time. Switching tabs cancels capture. Output prefers WebM and falls back to MP4 where supported. Input codecs depend on the browser. Use short clips because output is held in memory. Subtitle styling and overlapping SRT cues are unsupported. The live meter is not an integrated loudness or speech recognition tool.

## Development

Run `node test.js` with Node.js 20+ for timing, parsing, geometry and metering checks. No packages required. For a browser test, serve this folder locally with `python -m http.server 8080 --bind 127.0.0.1`, open [smoke.html](http://127.0.0.1:8080/smoke.html) and click **Testi başlat**. It generates a moving shape with a noise and silence fixture, imports it, enables trimming and captions and checks exported video dimensions and the SRT button.

[Report a bug](https://github.com/xpm911/Son-Saniye-Studio-Lite/issues/new) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE)
