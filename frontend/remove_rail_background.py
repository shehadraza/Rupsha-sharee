
from pathlib import Path
from PIL import Image
from rembg import remove

source = Path("public/images/rail")
destination = Path("public/images/rail-cutouts")
destination.mkdir(parents=True, exist_ok=True)

for file in source.iterdir():
    if not file.is_file():
        continue

    try:
        with Image.open(file) as image:
            result = remove(image.convert("RGBA"))

        output_name = f"{file.stem}.png"
        output_path = destination / output_name
        result.save(output_path)

        print(f"DONE: {output_name}")

    except Exception as error:
        print(f"FAILED: {file.name} | {error}")

print("\nBackground removal completed.")
