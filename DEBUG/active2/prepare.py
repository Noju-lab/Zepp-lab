import json
import shutil
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "build/active2")
FONT = "DejaVuSansMono-Bold.ttf"
TARGET = "active-2"


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def label(text, size, font_size, ink):
    image = Image.new("RGBA", size)
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype(FONT, font_size)
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    x = (size[0] - right - left) / 2
    y = (size[1] - bottom - top) / 2
    draw.text((x, y), text, font=font, fill=ink)
    return image


def heart(scale, ink):
    image = Image.new("RGBA", (144, 136))
    points = [(18, 30), (37, 17), (56, 20), (72, 35), (88, 20),
              (107, 17), (126, 30), (130, 53), (119, 72), (72, 119),
              (25, 72), (14, 53)]
    points = [(72 + (x - 72) * scale, 68 + (y - 68) * scale) for x, y in points]
    ImageDraw.Draw(image).polygon(points, fill=ink)
    return image.resize((36, 34), Image.Resampling.LANCZOS)


def make_assets(folder, pulse):
    folder.mkdir(parents=True, exist_ok=True)
    time_ink = "#c5c6c4" if pulse else "#a5a7a5"
    detail_ink = "#929895"
    heart_ink = "#c46260" if pulse else detail_ink
    images = {"bg": Image.new("RGB", (466, 466))}
    for n in range(10):
        images[f"t{n}"] = label(str(n), (86, 130), 126, time_ink)
        images[f"s{n}"] = label(str(n), (20, 34), 27, detail_ink)
    images["colon"] = label(":", (28, 130), 62, time_ink)
    images["percent"] = label("%", (20, 34), 22, detail_ink)
    images["heart"] = heart(0.82, heart_ink)
    images["battery"] = Image.new("RGBA", (36, 29))
    battery = ImageDraw.Draw(images["battery"])
    battery.rounded_rectangle((1, 5, 30, 23), radius=3, outline=detail_ink, width=2)
    battery.rectangle((31, 10, 34, 18), fill=detail_ink)

    preview = images["bg"].copy()
    for name, point in [
        ("t1", (47, 168)), ("t0", (133, 168)), ("colon", (219, 168)),
        ("t0", (247, 168)), ("t8", (333, 168)), ("battery", (171, 75)),
        ("s8", (215, 72)), ("s5", (235, 72)), ("percent", (255, 72)),
        ("heart", (188, 358)), ("s7", (230, 358)), ("s2", (250, 358)),
    ]:
        preview.paste(images[name], point, images[name])
    images["preview"] = preview.resize((320, 320), Image.Resampling.LANCZOS)
    images["icon"] = preview.resize((128, 128), Image.Resampling.LANCZOS)
    for name, image in images.items():
        image.save(folder / (name + ".png"))
    if pulse:
        (folder / "pulse").mkdir(exist_ok=True)
        for frame, scale in enumerate((0.82, 1.0, 0.88, 0.96, 0.83, 0.82)):
            heart(scale, heart_ink).save(folder / "pulse" / f"heart_{frame}.png")


def main():
    geo = OUT / "geo"
    with zipfile.ZipFile(ROOT / "SOURCE/NOJU-GEO-v1.2-source.zip") as archive:
        for name in ("app.js", "app.json", "package.json", f"assets/{TARGET}/icon.png"):
            path = geo / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(archive.read("noju-geo-app/" + name))
    icon = geo / "assets" / TARGET / "icon.png"
    with Image.open(icon) as original:
        resized = original.resize((128, 128), Image.Resampling.LANCZOS)
    resized.save(icon)
    shutil.copytree(HERE / "geo", geo / "page", dirs_exist_ok=True)
    config = json.loads((geo / "app.json").read_text())
    target = config["targets"][TARGET]
    update_app(config, 19372698, "NOJU GEO Active 2", "GPS su richiesta e ultima posizione")
    write_json(geo / "app.json", config)

    for folder, app_id, name in (
        ("pulse", 19372696, "NOJU Pulse Active 2"),
        ("stealth", 19372697, "NOJU Stealth Active 2"),
    ):
        project = OUT / folder
        face = project / "watchface"
        face.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(HERE / "face/index.js", face / "index.js")
        variant = face / "variant.js"
        pulse = folder == "pulse"
        if pulse:
            shutil.copyfile(HERE / "face/pulse.js", variant)
        else:
            variant.write_text("export const animatedHeart = null\n")
        shutil.copyfile(geo / "app.js", project / "app.js")
        write_json(project / "package.json", {"private": True, "name": f"noju-{folder}", "version": "1.0.0"})
        config = {
            "configVersion": "v3",
            "app": {"appType": "watchface", "icon": "icon.png", "cover": ["preview.png"], "vender": "NOJU"},
            "runtime": {"apiVersion": {"compatible": "3.0.0", "target": "3.0.0", "minVersion": "3.0.0"}},
            "permissions": [],
            "targets": {TARGET: {
                **target,
                "module": {"watchface": {"path": "watchface/index", "main": 1}},
            }},
            "defaultLanguage": "en-US",
        }
        update_app(config, app_id, name, "Ora, batteria e frequenza cardiaca")
        write_json(project / "app.json", config)
        make_assets(project / "assets" / TARGET, pulse)


def update_app(config, app_id, name, description):
    config["app"].update(appId=app_id, appName=name, description=description,
                         version={"code": 1, "name": "1.0.0"})
    config["i18n"] = {lang: {"appName": name} for lang in ("en-US", "it-IT")}


if __name__ == "__main__":
    main()
