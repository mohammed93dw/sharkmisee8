# How to Use Local Images in Your Application

For the logo images to appear correctly in the application, your image files **must** be placed inside the `public` directory at the root of your project.

## Instructions

1.  If it doesn't already exist, create a `public` folder in the main directory of your project.
2.  Inside the `public` folder, create another folder named `images`.
3.  Inside the `images` folder, create a final folder named `logos`.
4.  Place your image files inside this `public/images/logos/` directory.

The application is configured to look for the following files:

- `public/images/logos/sharkmise.png`
- `public/images/logos/1xbet.png`
- `public/images/logos/linebet.png`
- `public/images/logos/melbet.png`
- `public/images/logos/cih.png`
- `public/images/logos/attijariwafa.png`
- `public/images/logos/barid.png`
- `public/images/logos/cashplus.png`
- `public/images/logos/wafacash.png`
- `public/images/logos/inwi.png`

Please ensure that your folder structure and file names match this exactly.

## Why the `public` folder?

In Next.js, the `public` directory is used for serving static assets like images, fonts, or other files directly. Files inside `public` can be referenced by your code starting from the base URL (`/`).

If you place your images in another folder (like `src/images`), they will not be publicly accessible, and the `<Image>` components will not be able to find them, resulting in broken images.
