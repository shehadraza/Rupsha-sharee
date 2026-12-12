
from pathlib import Path
from urllib.request import Request, urlopen

images = {
    "01-lavender-hanger.jpg":
        "https://www.vastranand.in/cdn/shop/files/12_8d2f8a06-76d6-4aa7-b236-feff18080d46.jpg?v=1743074485&width=1080",

    "01-lavender-back.jpg":
        "https://www.vastranand.in/cdn/shop/files/3_ffad7156-aec0-4c97-868e-0d1043e9f468.jpg?v=1743074485&width=1080",

    "02-red-hanger.png":
        "https://kuberansilks.com/cdn/shop/files/red-silk-saree-with-minimal-props-on-pastel-background.png?v=1771838181&width=1080",

    "03-green-orange-hanger.jpg":
        "https://cdn.shopify.com/s/files/1/0686/4476/5935/files/Gemini_Generated_Image_ycwxn1ycwxn1ycwx.jpg?v=1747645163",

    "04-blue-pink-hanger.jpg":
        "https://bhasinbrothers.com/cdn/shop/files/IMG-20250403-WA0029_2161213a-13b2-4698-9b8d-1113d63f524e.jpg?crop=center&height=1200&v=1757756708&width=1200",

    "05-red-gold-hanger.jpg":
        "https://houseofdevam.com/cdn/shop/products/db_file_img_1981_1000x1500_e39aac67-faea-4f91-a488-ab33919cd266.jpg?v=1684415876&width=1000",

    "06-black-red-hanger.jpg":
        "https://theartaura.com/wp-content/uploads/2023/10/DSC04624-scaled.jpg",
}

folder = Path("public/images/rail")
folder.mkdir(parents=True, exist_ok=True)

for filename, url in images.items():
    try:
        request = Request(
            url,
            headers={"User-Agent": "Mozilla/5.0"}
        )

        with urlopen(request, timeout=30) as response:
            content = response.read()
            content_type = response.headers.get("Content-Type", "")

        if "image" not in content_type or len(content) < 5000:
            raise ValueError("The URL did not return a valid image.")

        (folder / filename).write_bytes(content)
        print(f"DONE: {filename}")

    except Exception as error:
        print(f"FAILED: {filename} | {error}")

print("\nDownload process completed.")
