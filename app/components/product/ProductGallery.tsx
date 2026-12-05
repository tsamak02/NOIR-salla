import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SallaSlider } from '@salla.sa/twilight-components-react/slider';
import { SallaSocialShare } from '@salla.sa/twilight-components-react/social-share';
import { useNavigate, useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import { isNativeApp } from '@salla.sa/twilight-theme-engine/native-app';
import type { Product, ProductImage } from '@salla.sa/twilight-theme-engine/types';
import { useHydrated } from '../../hooks/useHydrated';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { readOptionValue } from '../../lib/themeSetting';
import { NoirLightbox, type LightboxImage } from '../common';
import { ArrowRightIcon, HeartIcon, ZoomInIcon } from '../icons';
import { ProductMetadata } from './ProductMetadata';

export interface ProductGalleryProps {
  product: Product;
}

type GalleryMedia = { url: string; type: 'image' | 'video' | '3d-image' };
type NativeGalleryBridge = {
  openGallery?: (images: ProductImage[], selected?: ProductImage) => boolean;
};

function legacyGalleryMedia(images: ProductImage[]): GalleryMedia[] {
  return images.flatMap<GalleryMedia>((image) => {
    if (image.three_d_image_url) return [{ url: image.three_d_image_url, type: '3d-image' }];
    if (image.video_url) return [{ url: image.video_url, type: 'video' }];
    return image.url ? [{ url: image.url, type: 'image' }] : [];
  });
}

function useSliderPoster(first: ProductImage | undefined) {
  const url = first?.three_d_image_url ? undefined : first?.url;
  const [shown, setShown] = useState(Boolean(url));

  const hidePoster = useCallback(() => {
    if (!url || typeof window === 'undefined') {
      setShown(false);
      return;
    }
    const image = new window.Image();
    image.src = url;
    Promise.resolve(image.decode?.())
      .catch(() => undefined)
      .then(() => setShown(false));
  }, [url]);

  return { posterUrl: shown ? url : undefined, hidePoster };
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const { t } = useTranslation();
  const wishlist = useWishlist();
  const { theme } = useTwilight();
  const navigate = useNavigate();
  const sliderId = `details-slider-${product.id}`;
  const sliderRef = useRef<ComponentRef<typeof SallaSlider>>(null);

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const objectFit = readOptionValue(settings.slider_background_size, ['contain', 'cover'] as const, 'contain');
  const galleryLayout = readOptionValue(
    settings.product_gallery_layout,
    ['thumbs-bottom', 'thumbs-side', 'editorial-grid'] as const,
    'thumbs-bottom'
  );
  const zoomEnabled = settings.imageZoom !== false;
  const showSpecs = settings.product_show_fragrance_specs !== false;
  const showShare = settings.product_show_share !== false;

  const hydrated = useHydrated();
  const isMobile = useMobileViewport();
  const [sliderReady, setSliderReady] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const el = sliderRef.current;
      if (!el?.parentElement) return;
      const { parentElement, nextSibling } = el;
      parentElement.removeChild(el);
      parentElement.insertBefore(el, nextSibling);
    });
    return () => cancelAnimationFrame(raf);
  }, [sliderId]);

  const images: ProductImage[] = useMemo(() => {
    if (product.images && product.images.length > 0) return product.images;
    return product.image?.url ? [product.image] : [];
  }, [product.images, product.image]);

  const lightboxImages: LightboxImage[] = useMemo(
    () =>
      images
        .filter(
          (img): img is ProductImage & { url: string } =>
            Boolean(img.url) && !img.video_url && !img.three_d_image_url
        )
        .map((img) => ({
          url: img.url,
          alt: img.alt || product.name,
        })),
    [images, product.name]
  );

  const { posterUrl, hidePoster } = useSliderPoster(images[0]);
  const hasManyImages = images.length > 1;
  const inWishlist = wishlist.has(Number(product.id));

  const openNativeGallery = (selected: ProductImage) => {
    if (!isNativeApp()) return false;
    const mobile = window.salla?.mobile as
      | (NonNullable<typeof window.salla>['mobile'] & NativeGalleryBridge)
      | undefined;
    if (mobile?.openGallery?.(images, selected)) return true;
    window.salla?.event.dispatch('mobile::gallery.open', { images: legacyGalleryMedia(images) });
    return true;
  };

  const handleOpenPreview = (image: ProductImage) => {
    if (!zoomEnabled || image.video_url || image.three_d_image_url || !image.url) return;
    const idx = lightboxImages.findIndex((item) => item.url === image.url);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const hasMetadataBelow = product.has_metadata && showSpecs;

  return (
    <div
      className={[
        'product-gallery',
        `noir-gallery--${galleryLayout}`,
        images[0]?.three_d_image_url ? 'product-gallery--model' : '',
        'sidebar relative md:top-24 w-full md:w-[54%] md:pe-8 pb-8 md:pb-16 overflow-hidden shrink-0',
        !hasMetadataBelow ? 'md:sticky' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Mobile overlay bar (back + wishlist + share) */}
      <div
        className={`md:hidden absolute top-3 inset-x-3 z-20 flex items-center justify-between transition-opacity duration-300 ${
          hydrated ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          className="w-9 h-9 inline-flex items-center justify-center bg-white/95 border border-noir-sand text-noir-ink"
          onClick={() => {
            if (window.history.length > 1) window.history.back();
            else navigate('/');
          }}
          aria-label={t('common.elements.back', 'Back')}
        >
          <ArrowRightIcon className="w-4 h-4 ltr:rotate-180" aria-hidden="true" />
        </button>

        <div
          className={`flex items-center gap-2 transition-opacity duration-300 ${
            sliderReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <button
            type="button"
            className={`w-9 h-9 inline-flex items-center justify-center bg-white/95 border border-noir-sand btn--wishlist ${
              inWishlist ? 'text-noir-gold border-noir-gold is-added' : 'text-noir-ink not-added'
            }`}
            data-id={product.id}
            onClick={() => window.salla?.wishlist?.toggle?.(product.id)}
            aria-label={t('pages.products.wishlist', 'Add to Wishlist')}
            aria-pressed={inWishlist}
          >
            <HeartIcon filled={inWishlist} className="w-4 h-4" aria-hidden="true" />
          </button>

          {showShare && (
            <SallaSocialShare
              className="w-9 h-9 inline-flex items-center justify-center bg-white/95 border border-noir-sand"
              aria-label={t('pages.products.share', 'Share')}
            />
          )}
        </div>
      </div>

      {/* Main synced SallaSlider (keeps ID & data-img-id for variant auto-switching) */}
      <div className="relative border border-noir-sand bg-noir-surface">
        <SallaSlider
          ref={sliderRef}
          id={sliderId}
          className="details-slider image-slider"
          type="thumbs"
          pagination
          loop={false}
          autoHeight
          listenToThumbnailsOption
          showThumbsControls={false}
          sliderConfig={{ watchOverflow: true, autoHeight: true }}
          thumbsConfig={{ slidesPerView: 'auto', spaceBetween: 8 }}
          onAfterInit={() => {
            setSliderReady(true);
            hidePoster();
          }}
        >
          {product.promotion_title && (
            <div className="noir-badge-editorial absolute top-4 inset-inline-start-4 z-[2] bg-noir-charcoal text-noir-ivory">
              {product.promotion_title}
            </div>
          )}

          {product.calories && (
            <div className="absolute z-[2] top-4 inset-inline-end-4 bg-white border border-noir-sand flex flex-col justify-center items-center w-16 h-16">
              <span className="text-noir-ink text-base leading-none font-semibold">
                {product.calories}
              </span>
              <span className="text-[11px] text-noir-muted mt-0.5">
                {t('pages.products.calories', 'Calories')}
              </span>
            </div>
          )}

          <div slot="items">
            {images.map((image, index) => (
              <ImageSlide
                key={image.id ?? image.three_d_image_url ?? image.video_url ?? image.url ?? index}
                image={image}
                product={product}
                index={index}
                objectFit={objectFit}
                zoomEnabled={zoomEnabled}
                onNativeOpen={openNativeGallery}
                onZoom={() => handleOpenPreview(image)}
              />
            ))}
          </div>

          {hasManyImages && (
            <div slot="thumbs" className="hidden md:block pt-2">
              {images.map((image, index) => (
                <ThumbSlide
                  key={image.id ?? image.three_d_image_url ?? image.video_url ?? image.url ?? index}
                  image={image}
                  index={index}
                />
              ))}
            </div>
          )}
        </SallaSlider>

        {posterUrl && (
          <div className="product-gallery__poster pointer-events-none absolute inset-0 z-[1] bg-noir-surface" aria-hidden="true">
            <Image
              src={posterUrl}
              alt=""
              className="h-full w-full"
              objectFit={objectFit}
              aspectRatio="1/1"
              priority
              noWrapper
            />
          </div>
        )}
      </div>

      {/* Editorial Grid Secondary Showcase on md+ */}
      {galleryLayout === 'editorial-grid' && hasManyImages && (
        <div className="hidden md:grid grid-cols-2 gap-3 mt-3">
          {images.slice(1, 5).map((img, i) =>
            img.url && !img.video_url && !img.three_d_image_url ? (
              <button
                key={img.id ?? img.url}
                type="button"
                onClick={() => handleOpenPreview(img)}
                aria-label={`${product.name} ${i + 2}`}
                className="group relative border border-noir-sand bg-noir-surface aspect-square overflow-hidden"
              >
                <Image
                  src={img.url}
                  alt={img.alt || product.name}
                  objectFit={objectFit}
                  noWrapper
                  className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
                {zoomEnabled && (
                  <span className="absolute bottom-2 inset-inline-end-2 w-8 h-8 bg-white/90 border border-noir-sand inline-flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomInIcon className="w-4 h-4 text-noir-ink" aria-hidden="true" />
                  </span>
                )}
              </button>
            ) : null
          )}
        </div>
      )}

      {/* Desktop Fragrance / Olfactory Specifications */}
      {hasMetadataBelow && (!hydrated || !isMobile) && (
        <ProductMetadata className="mt-8 hidden md:block" />
      )}

      {zoomEnabled && (
        <NoirLightbox
          images={lightboxImages}
          activeIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}

function ImageSlide({
  image,
  product,
  index,
  objectFit,
  zoomEnabled,
  onNativeOpen,
  onZoom,
}: {
  image: ProductImage;
  product: Product;
  index: number;
  objectFit: 'cover' | 'contain';
  zoomEnabled: boolean;
  onNativeOpen: (image: ProductImage) => boolean;
  onZoom: () => void;
}) {
  const { t } = useTranslation();
  const [loaded, setLoaded] = useState(false);
  const isVideo = Boolean(image.video_url);

  if (image.three_d_image_url) {
    return (
      <model-viewer
        style={{ minHeight: '460px' }}
        className="swiper-slide model-entry w-full h-full"
        loading="lazy"
        camera-controls
        touch-action="pan-y"
        auto-rotate
        poster={image.url || undefined}
        src={image.three_d_image_url}
        shadow-intensity="1"
        alt={image.alt}
        onClick={() => onNativeOpen(image)}
      ></model-viewer>
    );
  }

  return (
    <a
      data-img-id={image.id}
      data-slid-index={index}
      {...(image.video_url ? { 'data-video-src': image.video_url } : {})}
      data-caption={image.alt}
      href={image.video_url || image.url}
      {...(isVideo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={(event) => {
        if (onNativeOpen(image)) {
          event.preventDefault();
          return;
        }
        if (isVideo || !image.url) return;
        event.preventDefault();
        if (zoomEnabled) onZoom();
      }}
      aria-label={
        zoomEnabled && !isVideo
          ? t('pages.products.zoom_image', 'Zoom image')
          : product.name
      }
      className={`swiper-slide group relative block homeslider__slide ${isVideo ? 'video-entry' : ''}`}
    >
      <div className={`w-full ${loaded ? '' : 'aspect-square bg-noir-surface animate-pulse'}`}>
        <Image
          id={String(image.id ?? index)}
          src={image.url}
          alt={image.alt || product.name}
          className="h-full w-full"
          objectFit={objectFit}
          aspectRatio="1/1"
          priority={index === 0}
          noWrapper
          onLoad={() => setLoaded(true)}
        />
      </div>

      {zoomEnabled && !isVideo && image.url && (
        <span
          aria-hidden="true"
          className="hidden md:inline-flex items-center justify-center w-9 h-9 bg-white/90 border border-noir-sand text-noir-ink absolute bottom-3 inset-inline-end-3 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ZoomInIcon className="w-4 h-4" />
        </span>
      )}
    </a>
  );
}

function ThumbSlide({ image, index }: { image: ProductImage; index: number }) {
  return (
    <div
      className={`slide--one-fourth border border-noir-sand overflow-hidden cursor-pointer ${
        image.video_url ? 'video-entry' : ''
      } ${image.three_d_image_url ? 'model-entry' : ''}`}
      data-caption={image.alt}
    >
      <Image
        src={image.url}
        alt={image.alt || ''}
        className="object-cover w-full h-full bg-noir-surface"
        title={image.alt}
        priority={index < 5}
        noWrapper
      />
    </div>
  );
}
