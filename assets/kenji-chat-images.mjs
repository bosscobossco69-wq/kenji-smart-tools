export const MAX_CHAT_IMAGES = 3;
export const MAX_IMAGE_BYTES = 1_000_000;
const MAX_ORIGINAL_BYTES = 20_000_000;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export const isChatImage = file => IMAGE_TYPES.has(file.type);

function readDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read this image."));
    reader.readAsDataURL(blob);
  });
}

export async function prepareChatImage(file) {
  if (!isChatImage(file) || !file.size || file.size > MAX_ORIGINAL_BYTES) {
    throw new Error("Choose a JPG, PNG or WebP image under 20 MB.");
  }
  if (file.size <= MAX_IMAGE_BYTES) return readDataUrl(file);

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", {alpha:false});
    if (!context) throw new Error("Image resizing unavailable.");
    for (const edge of [2200, 1600, 1200, 900]) {
      const scale = Math.min(1, edge / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.86));
      if (blob && blob.size <= MAX_IMAGE_BYTES) return readDataUrl(blob);
    }
    throw new Error("Image is too large to prepare. Choose a smaller version.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
