import os
import shutil
from PIL import Image

desktop_dir = r"C:\Users\Ayush Mishra\Desktop"
target_dir = r"C:\Users\Ayush Mishra\Desktop\10 VOLTAIRTECH SERVICES\exercise-tracker-pro\public\images"

# Target width for 4K
TARGET_WIDTH = 3840

def upscale_image(src_path, dest_name):
    dest_path = os.path.join(target_dir, dest_name)
    try:
        with Image.open(src_path) as img:
            # Convert to RGB if necessary
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # Calculate aspect ratio
            w, h = img.size
            if w >= TARGET_WIDTH:
                print(f"Skipping {dest_name}, already high-res enough ({w}x{h})")
                img.save(dest_path, quality=95)
                return
                
            aspect_ratio = h / w
            target_height = int(TARGET_WIDTH * aspect_ratio)
            
            print(f"Upscaling {dest_name} from {w}x{h} to {TARGET_WIDTH}x{target_height}...")
            # Use LANCZOS for high-quality upsampling
            upscaled = img.resize((TARGET_WIDTH, target_height), Image.Resampling.LANCZOS)
            
            # Save the image
            upscaled.save(dest_path, quality=100)
    except Exception as e:
        print(f"Failed to process {src_path}: {e}")

# List of images to fetch and upscale
images_to_process = [
    "Osho_real.jpg",
    "osho_portrait.jpg",
    "Krishnamurti.jpg",
    "Summerslam.jpg",
    "Roman Reigns.jpg",
    "roman_lei.jpg",
    "roman_poloshirt.jpg",
    "roman_ring.jpg",
    "Chris Bumstead.jpg",
    "cbum.jpg",
    "cbum_weight.jpg"
]

os.makedirs(target_dir, exist_ok=True)

for img_name in images_to_process:
    src_file = os.path.join(desktop_dir, img_name)
    if os.path.exists(src_file):
        upscale_image(src_file, img_name)
    else:
        print(f"Could not find {img_name} on desktop.")

print("Upscaling complete.")
