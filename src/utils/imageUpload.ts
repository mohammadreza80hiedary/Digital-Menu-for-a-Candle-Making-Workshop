/**
 * Compresses an uploaded image file to a crisp, lightweight JPEG Data URL
 * suitable for localStorage persistence without hitting storage quota limits.
 */
export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('لطفاً یک فایل تصویری معتبر (JPG، PNG یا WebP) انتخاب کنید.'));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('حجم تصویر انتخابی نباید بیشتر از ۱۵ مگابایت باشد.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('خواندن فایل تصویر با خطا مواجه شد.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('پردازش فایل تصویر ممکن نبود.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }

        ctx.fillStyle = '#F6F7F1';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch {
          resolve(String(reader.result));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
