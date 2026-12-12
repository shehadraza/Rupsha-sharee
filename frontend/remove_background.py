
from pathlib import Path
from rembg import remove, new_session
from PIL import Image

INPUT_DIR = Path("public/images/try-the-look")
OUTPUT_DIR = Path("public/images/try-the-look-transparent")

FILES = [
    "the-bridal-muse.png",
    "royal-banarasi.png",
    "the-ivory-grace.png",
    "crimson-elegance.png",
    "midnight-heritage.png",
    "golden-heirloom.png",
]


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    session = new_session("isnet-general-use")

    for filename in FILES:
        input_path = INPUT_DIR / filename
        output_path = OUTPUT_DIR / filename

        if not input_path.exists():
            print(f"Missing file: {filename}")
            continue

        try:
            with Image.open(input_path) as image:
                image = image.convert("RGBA")
                result = remove(image, session=session)
                result.save(output_path, "PNG")

            print(f"Done: {filename}")

        except Exception as error:
            print(f"Failed: {filename} - {error}")

    print("\nBackground removal finished.")


if __name__ == "__main__":
    main()
