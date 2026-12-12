
from pathlib import Path

from PIL import Image
from rembg import new_session, remove


BASE_DIR = Path(__file__).parent

INPUT_DIR = BASE_DIR / "public" / "images" / "pick-a-silk"
OUTPUT_DIR = BASE_DIR / "public" / "images" / "pick-a-silk-transparent"

IMAGE_FILES = [
    "01-bridal-muse.png",
    "02-royal-banarasi.png",
    "03-ivory-grace.png",
    "04-crimson-elegance.png",
    "05-midnight-heritage.png",
    "06-golden-heirloom.png",
    "07-emerald-temple.png",
    "08-magenta-zari.png",
    "09-peacock-blue.png",
    "10-champagne-gold.png",
]


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    session = new_session("u2net")

    for filename in IMAGE_FILES:
        source = INPUT_DIR / filename
        destination = OUTPUT_DIR / filename

        if not source.exists():
            print(f"[MISSING] {filename}")
            continue

        try:
            with Image.open(source) as image:
                image = image.convert("RGBA")
                result = remove(image, session=session)
                result.save(destination, format="PNG")

            print(f"[DONE] {filename}")

        except Exception as error:
            print(f"[ERROR] {filename}: {error}")

    print("\nBackground removal process finished.")
    print(f"Output folder: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
