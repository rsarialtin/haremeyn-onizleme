#!/usr/bin/env python3
"""Hava dosyası: Medine ve Mekke'nin üç günlük saatlik sıcaklığı.

Kaynak Open-Meteo (CC BY 4.0, ticari olmayan kullanım ücretsiz, anahtar yok).
Telefonlar Open-Meteo'ya bağlanmaz, yalnız bu dosyayı indirir.
Kullanım: python3 hava.py <site>/hava/hava.json
"""

import datetime as dt
import json
import pathlib
import sys
import urllib.request

SEHIR = {"medine": (24.4672, 39.6112), "mekke": (21.4225, 39.8262)}
ADRES = (
    "https://api.open-meteo.com/v1/forecast?latitude={}&longitude={}"
    "&hourly=temperature_2m&forecast_days=3&timezone=Asia%2FRiyadh"
)
# Bundan yeni dosya yeniden yazılmaz: iş yarım saatte bir çalışır, hava değil.
ARALIK = dt.timedelta(hours=3)


def donustur(cevap):
    saat, derece = cevap["hourly"]["time"], cevap["hourly"]["temperature_2m"]
    if len(saat) != len(derece) or len(saat) < 24:
        raise ValueError("eksik saat")
    dizi = []
    for d in derece:
        if d is None:  # son saatler boş gelebilir
            break
        if not -10 <= d <= 60:
            raise ValueError(f"olmayacak sıcaklık: {d}")
        dizi.append(round(d))
    if len(dizi) < 24:
        raise ValueError("eksik derece")
    return {"ilk": saat[0], "derece": dizi}


def main():
    yol = pathlib.Path(sys.argv[1])
    simdi = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)
    if yol.exists():
        eski = json.loads(yol.read_text())["alindi"].replace("Z", "+00:00")
        if simdi - dt.datetime.fromisoformat(eski) < ARALIK:
            return
    sehirler = {}
    for ad, (enlem, boylam) in SEHIR.items():
        with urllib.request.urlopen(ADRES.format(enlem, boylam), timeout=30) as r:
            sehirler[ad] = donustur(json.load(r))
    yol.parent.mkdir(parents=True, exist_ok=True)
    yol.write_text(json.dumps(
        {"surum": 1, "alindi": simdi.isoformat().replace("+00:00", "Z"),
         "kaynak": "Open-Meteo.com, CC BY 4.0", "sehirler": sehirler},
        separators=(",", ":")) + "\n")
    print("hava yazıldı")


if __name__ == "__main__":
    main()
