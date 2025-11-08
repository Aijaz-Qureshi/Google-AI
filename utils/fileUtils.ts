// This assertion is necessary because we are loading pdfjs-dist via a script tag in index.html
// and it attaches its library to the window object. TypeScript needs to know it exists.
declare const pdfjsLib: any;

/**
 * The result of a file-to-image conversion, including successful images
 * and a list of any pages that failed to process.
 */
interface ConversionResult {
  images: string[];
  failedPages: number[];
}

/**
 * Converts a PDF file into an array of base64 encoded JPEG images, one for each page.
 * Skips pages that fail to render.
 * @param file The PDF file to convert.
 * @returns A promise that resolves to a ConversionResult object.
 */
const pdfToImages = async (file: File): Promise<ConversionResult> => {
  // Set the worker source for pdf.js. This is crucial for it to work in a web environment.
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;

  const images: string[] = [];
  const failedPages: number[] = [];
  const fileReader = new FileReader();

  return new Promise((resolve, reject) => {
    fileReader.onload = async (event) => {
      if (!event.target?.result) {
        return reject(new Error('Failed to read file.'));
      }
      
      try {
        const typedarray = new Uint8Array(event.target.result as ArrayBuffer);
        const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
        
        for (let i = 1; i <= pdf.numPages; i++) {
          try {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better quality
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            
            if (!context) {
               throw new Error('Could not get canvas context');
            }

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
              canvasContext: context,
              viewport: viewport,
            };

            await page.render(renderContext).promise;
            images.push(canvas.toDataURL('image/jpeg', 0.9)); // Use JPEG for smaller size
          } catch (pageError) {
            console.warn(`Skipping page ${i} of file "${file.name}" due to error:`, pageError);
            failedPages.push(i);
          }
        }
        resolve({ images, failedPages });
      } catch (error) {
        console.error("Error processing PDF:", error);
        reject(new Error('Failed to process PDF file. It might be corrupted or password-protected.'));
      }
    };
    
    fileReader.onerror = () => reject(new Error('Error reading the file.'));
    fileReader.readAsArrayBuffer(file);
  });
};

/**
 * Converts an image file to a single-element array containing its base64 representation.
 * @param file The image file (PNG, JPG, etc.).
 * @returns A promise that resolves to an array with one base64 image string.
 */
const imageFileToBase64 = (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve([reader.result as string]);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
};

/**
 * Processes an uploaded file (PDF or image) and returns an array of base64 encoded images.
 * @param file The file to process.
 * @returns A promise that resolves to a ConversionResult object.
 */
export const fileToImages = (file: File): Promise<ConversionResult> => {
    if (file.type === 'application/pdf') {
        return pdfToImages(file);
    } else if (file.type.startsWith('image/')) {
        return imageFileToBase64(file).then(images => ({ images, failedPages: [] }));
    } else {
        return Promise.reject(new Error('Unsupported file type. Please upload a PDF or an image.'));
    }
};