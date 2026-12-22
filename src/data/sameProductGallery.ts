import type { Product, ProductImage } from '../types';
import { MEDIA } from './media';

interface ExtraAngle {
  url: string;
  label: string;
}

/**
 * Verified alternate studio photos that depict the EXACT SAME physical product
 * as their key image (either multi-photo shoots or reference-guided renders).
 * Products without an entry use clean close-up detail crops of their own photo —
 * never a different product.
 */
const SAME_PRODUCT_EXTRAS = new Map<string, ExtraAngle[]>([
  [MEDIA.fridge, [{ url: MEDIA.fridgeOpen, label: 'Open Interior' }]],
  [MEDIA.sneakers, [{ url: MEDIA.sneakersAngle, label: 'Rear & Sole' }]],
  [MEDIA.solar, [{ url: MEDIA.solarPorts, label: 'Ports & Display' }]],
  [MEDIA.skincare, [{ url: MEDIA.skincareTop, label: '45° Angle' }]],
  [MEDIA.drill, [{ url: MEDIA.drillAngle, label: 'Opposite Side' }]],
  [MEDIA.kettle, [{ url: MEDIA.kettleAngle, label: 'Top & Spout' }]],
  [MEDIA.blender, [{ url: MEDIA.blenderAngle, label: 'Side Angle' }]],
  [MEDIA.microwave, [{ url: MEDIA.microwaveOpen, label: 'Door Open' }]],
  [MEDIA.hairDryer, [{ url: MEDIA.hairDryerAngle, label: 'Nozzle View' }]],
  [MEDIA.dumbbells, [{ url: MEDIA.dumbbellsAngle, label: 'Top Angle' }]],
  [MEDIA.tent, [{ url: MEDIA.tentOpen, label: 'Door Open' }]],
  [MEDIA.ebike, [{ url: MEDIA.ebikeAngle, label: 'Opposite Side' }]],
  [
    MEDIA.iphoneFront,
    [
      { url: MEDIA.iphoneBack, label: 'Camera Back' },
      { url: MEDIA.iphoneBox, label: 'In The Box' },
    ],
  ],
  [MEDIA.iphoneBack, [{ url: MEDIA.iphoneFront, label: 'Front Screen' }, { url: MEDIA.iphoneBox, label: 'In The Box' }]],
  [MEDIA.iphoneBox, [{ url: MEDIA.iphoneFront, label: 'Front Screen' }, { url: MEDIA.iphoneBack, label: 'Camera Back' }]],
  [MEDIA.laptopPro, [{ url: MEDIA.laptopDetail, label: 'Ports & Hinge' }]],
  [MEDIA.laptopDetail, [{ url: MEDIA.laptopPro, label: 'Open Screen' }]],
]);

const ZOOM_PRESETS: Array<Omit<ProductImage, 'url'>> = [
  { label: 'Close-Up Detail', objectPosition: '50% 48%', scale: 1.55 },
  { label: 'Upper View', objectPosition: '50% 24%', scale: 1.5 },
  { label: 'Lower Detail', objectPosition: '50% 76%', scale: 1.5 },
  { label: 'Finish Zoom', objectPosition: '50% 50%', scale: 1.95 },
];

export function buildSameProductGallery(primaryUrl: string): ProductImage[] {
  const gallery: ProductImage[] = [
    { url: primaryUrl, label: 'Main View', objectPosition: '50% 50%', scale: 1 },
  ];

  const verifiedExtras = SAME_PRODUCT_EXTRAS.get(primaryUrl) ?? [];
  for (const extra of verifiedExtras) {
    if (extra.url !== primaryUrl && gallery.length < 5) {
      gallery.push({
        url: extra.url,
        label: extra.label,
        objectPosition: '50% 50%',
        scale: 1,
      });
    }
  }

  // Fill remaining slots up to 4 crisp same-product views using detail/zoom crops
  // of the EXACT same image so buyers never see a different product.
  let presetIndex = 0;
  while (gallery.length < 4 && presetIndex < ZOOM_PRESETS.length) {
    const preset = ZOOM_PRESETS[presetIndex];
    gallery.push({
      url: primaryUrl,
      label: preset.label,
      objectPosition: preset.objectPosition,
      scale: preset.scale,
    });
    presetIndex += 1;
  }

  return gallery;
}

export function withSameProductGallery(product: Product): Product {
  const primaryUrl = product.photoUrl || product.gallery[0]?.url;
  const gallery = buildSameProductGallery(primaryUrl);
  return {
    ...product,
    photoUrl: primaryUrl,
    gallery,
  };
}
