#!/usr/bin/env python3
"""Ziyaretçi bildirimlerinin özeti: "11.00'de kapalıydı (1 kişi)".

Uygulama bildirimi Firestore'un `visits` kutusuna yazar (yer, açık mı, saat,
uygulama sürümü; ad, konum ve cihaz bilgisi yok). Bu iş son 7 günü okuyup tek
küçük dosyaya özetler. Kutu firestore.rules'a göre herkese okunur, bu yüzden
gizli anahtar gerekmez; düzeltme önerileri kutusu (`corrections`) kapalı kalır.
Sekiz günü geçen kayıtları da siler (kural yalnız eskilerin silinmesine izin verir).
Susturma: <site>/durum/sustur.txt içine her satıra bir yer adı ya da "*" (hepsi)
yazılırsa o yerlerin bildirimi dosyaya girmez; uygulama güncellemesi gerekmez.
Kullanım: python3 bildirim.py <site>/durum/ziyaret.json
"""

import collections
import datetime as dt
import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

# İkisi de uygulamada açık yazılıdır (correction_queue.dart); gizli değildir.
PROJE = "izinde-d9c51"
ANAHTAR = "AIzaSyDd1syDmhvhM0R6lCwnC0YxB2seVl3wr_c"
SUNUCU = "https://firestore.googleapis.com/v1/"
KUTU = f"projects/{PROJE}/databases/(default)/documents"
GUN = 7
SAKLA = 8  # gün; firestore.rules'taki silme sınırıyla aynı
EN_COK = 300
RIYAD = dt.timedelta(hours=3)
YER = re.compile(r"^[a-z0-9-]{2,60}$")


def zaman(s):
    return dt.datetime.fromisoformat(re.sub(r"\.\d+", "", s).replace("Z", "+00:00"))


def sor(simdi, gun, op):
    """[gun] günden yeni (GREATER_THAN) ya da eski (LESS_THAN) kayıtlar."""
    sinir = (simdi - dt.timedelta(days=gun)).isoformat().replace("+00:00", "Z")
    sorgu = {"structuredQuery": {
        "from": [{"collectionId": "visits"}],
        "where": {"fieldFilter": {
            "field": {"fieldPath": "at"}, "op": op,
            "value": {"timestampValue": sinir}}},
        "orderBy": [{"field": {"fieldPath": "at"}, "direction": "DESCENDING"}],
        "limit": EN_COK,
    }}
    istek = urllib.request.Request(
        f"{SUNUCU}{KUTU}:runQuery?key={ANAHTAR}",
        json.dumps(sorgu).encode(), {"content-type": "application/json"})
    with urllib.request.urlopen(istek, timeout=30) as r:
        return json.load(r)


def sil_eskiler(simdi):
    """Süresi geçenleri siler; bir turda en çok EN_COK, kalan sonraki tura."""
    # Bir dakika pay: sunucunun saati geride olabilir.
    satirlar = sor(simdi - dt.timedelta(minutes=1), SAKLA, "LESS_THAN")
    adlar = [s["document"]["name"] for s in satirlar if "document" in s]
    for ad in adlar:
        if not re.fullmatch(re.escape(KUTU) + r"/visits/[A-Za-z0-9_-]+", ad):
            continue
        istek = urllib.request.Request(
            f"{SUNUCU}{ad}?key={ANAHTAR}", method="DELETE")
        urllib.request.urlopen(istek, timeout=30).close()
    return len(adlar)


def sustur(yerler, liste):
    adlar = {s.strip() for s in liste.splitlines()}
    return {} if "*" in adlar else {
        y: b for y, b in yerler.items() if y not in adlar}


def ozetle(satirlar, simdi):
    """yer -> [[Suudi saati, açık mı, kaç bildirim]], eskiden yeniye."""
    say = collections.Counter()
    for s in satirlar:
        f = s.get("document", {}).get("fields")
        if not f:
            continue
        try:
            yer = f["place"]["stringValue"]
            acik = f["open"]["booleanValue"]
            an = zaman(f["at"]["timestampValue"])
        except (KeyError, ValueError):
            continue
        if not YER.match(yer) or not isinstance(acik, bool):
            continue
        if not dt.timedelta(0) <= simdi - an + dt.timedelta(minutes=15):
            continue  # gelecekten
        if simdi - an > dt.timedelta(days=GUN):
            continue
        an = (an + RIYAD).replace(second=0, microsecond=0, tzinfo=None)
        an -= dt.timedelta(minutes=an.minute % 10)
        say[yer, an.isoformat(timespec="minutes"), int(acik)] += 1
    out = {}
    for (yer, an, acik), n in sorted(say.items()):
        out.setdefault(yer, []).append([an, acik, n])
    return out


def main():
    yol = pathlib.Path(sys.argv[1])
    simdi = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)
    yerler = ozetle(sor(simdi, GUN, "GREATER_THAN"), simdi)
    susturulan = yol.with_name("sustur.txt")
    if susturulan.exists():
        yerler = sustur(yerler, susturulan.read_text())
    yaz(yol, yerler, simdi)
    # Özet yazıldıktan sonra: silme takılırsa dosya yine yenilenmiş olur.
    try:
        n = sil_eskiler(simdi)
    except urllib.error.URLError as e:
        sys.exit(f"eski kayıtlar silinemedi: {e}")
    if n:
        print(f"{n} eski kayıt silindi")


def yaz(yol, yerler, simdi):
    if yol.exists():
        eski = json.loads(yol.read_text())
        yas = simdi - zaman(eski["guncel"])
        # Değişiklik yoksa da "şu saatte bakıldı" bilgisi günde birkaç kez tazelenir.
        if eski["yerler"] == yerler and yas < dt.timedelta(hours=6):
            return
    yol.parent.mkdir(parents=True, exist_ok=True)
    yol.write_text(json.dumps(
        {"surum": 1, "guncel": simdi.isoformat().replace("+00:00", "Z"),
         "yerler": yerler}, separators=(",", ":")) + "\n")
    print(f"bildirim yazıldı: {len(yerler)} yer")


if __name__ == "__main__":
    main()
