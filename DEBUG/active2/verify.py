import io
import json
import sys
import zipfile
from pathlib import Path

NFC_SOURCES = {8913152, 8913153, 10092800, 10092801}
PROJECTS = {"geo": (19372698, "app"), "pulse": (19372696, "watchface"),
            "stealth": (19372697, "watchface")}


def check(condition, message):
    if not condition:
        raise ValueError(message)


def verify(project, folder):
    app_id, app_type = PROJECTS[project]
    packages = list((folder / "dist").glob("*.zab"))
    check(len(packages) == 1, f"{project}: expected exactly one ZAB, found {packages}")
    with zipfile.ZipFile(packages[0]) as bundle:
        check(bundle.testzip() is None, f"{project}: corrupt ZAB")
        entries = [name for name in bundle.namelist() if name.endswith(".zpk")]
        check(len(entries) == 1, f"{project}: expected one Active 2 NFC ZPK")
        with zipfile.ZipFile(io.BytesIO(bundle.read(entries[0]))) as package:
            check(package.testzip() is None, f"{project}: corrupt ZPK")
            for part in ("device.zip", "app-side.zip"):
                with zipfile.ZipFile(io.BytesIO(package.read(part))) as component:
                    check(component.testzip() is None, f"{project}: corrupt {part}")
                    config = json.loads(component.read("app.json"))
                    check(config["app"]["appId"] == app_id, f"{project}: incorrect app ID")
                    check(config["app"]["appType"] == app_type, f"{project}: incorrect app type")
                    check(config["packageInfo"]["mode"] == "production", f"{project}: incorrect build mode")
                    if part == "device.zip":
                        verify_device(project, config, set(component.namelist()))
    print(f"{project}: {packages[0].name} OK", flush=True)


def verify_device(project, config, contents):
    sources = {platform["deviceSource"] for platform in config["platforms"]}
    check(sources == NFC_SOURCES, f"{project}: unexpected device sources {sources}")
    check(config["designWidth"] == 466, f"{project}: incorrect design width")
    expected = {"app.bin", "assets/icon.png"}
    if project == "geo":
        expected.add("page/index.bin")
    else:
        expected.update({"watchface/index.bin", "assets/preview.png", "assets/bg.png",
                         "assets/heart.png", "assets/battery.png", "assets/percent.png",
                         "assets/colon.png"})
        expected.update(f"assets/{prefix}{n}.png" for prefix in ("t", "s") for n in range(10))
    frames = {name for name in contents if name.startswith("assets/pulse/") and not name.endswith("/")}
    expected_frames = {f"assets/pulse/heart_{n}.png" for n in range(6)} if project == "pulse" else set()
    check(frames == expected_frames, f"{project}: unexpected pulse frames {frames}")
    check(expected <= contents, f"{project}: missing files {expected - contents}")


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "build/active2")
    for project in PROJECTS:
        verify(project, root / project)
