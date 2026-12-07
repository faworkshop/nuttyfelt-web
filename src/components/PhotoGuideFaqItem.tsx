type Props = {
  isEn: boolean;
};

export function PhotoGuideFaqItem({ isEn }: Props) {
  const angles = [
    { src: "/images/faq/faq-angle-1-front.jpg", alt: "Front 正面" },
    { src: "/images/faq/faq-angle-2-eyes.jpg", alt: "Eyes 眼睛特寫" },
    { src: "/images/faq/faq-angle-3-left.jpg", alt: "Left 頭向左" },
    { src: "/images/faq/faq-angle-4-right.jpg", alt: "Right 頭向右" },
    { src: "/images/faq/faq-angle-5-back.jpg", alt: "Back 背面" },
    { src: "/images/faq/faq-angle-6-45deg.jpg", alt: "45° 45度角" },
    { src: "/images/faq/faq-angle-7-top.jpg", alt: "Top 頭頂" },
    { src: "/images/faq/faq-angle-8-below.jpg", alt: "Below 仰角" },
  ];

  const markings = [
    { src: "/images/faq/faq-marking-1-top.jpg", alt: "Top marking 頭頂花紋" },
    { src: "/images/faq/faq-marking-2-chin.jpg", alt: "Chin 下巴" },
    { src: "/images/faq/faq-marking-3-chest.jpg", alt: "Chest 頭部至胸口" },
    { src: "/images/faq/faq-marking-4-other.jpg", alt: "Other markings 其他角度" },
  ];

  const avoids = [
    { src: "/images/faq/faq-avoid-1-distortion.jpg", alt: "Lens distortion 鏡頭變形" },
    { src: "/images/faq/faq-avoid-2-blur.jpg", alt: "Blur 模糊" },
    { src: "/images/faq/faq-avoid-3-contrast.jpg", alt: "Harsh contrast 明暗對比過強" },
    { src: "/images/faq/faq-avoid-4-colour.jpg", alt: "Colour shift 色溫偏差太大" },
  ];

  return (
    <div id="photo-guide" className="space-y-8 pt-2">
      <p className="text-base text-ink-muted">
        {isEn
          ? "The clearer your photos, the more the portrait will look like your cat. Please prepare your photos in the three parts below, and upload the original files."
          : "相片愈清楚，作品愈似你隻貓。請按以下三部分準備相片，上載時記得用原圖。"}
      </p>

      {/* Photo tips box */}
      <div className="rounded-[12px] border border-brass/40 bg-brass/5 p-4 sm:p-5">
        <h4 className="font-ui text-sm font-semibold uppercase tracking-wider text-brass-deep">
          {isEn ? "Photo tips" : "拍攝小貼士"}
        </h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 font-ui text-sm text-ink-muted">
          <li>
            {isEn ? "Use the same natural light source" : "同一自然光源"}
          </li>
          <li>
            {isEn
              ? "Keep a reasonable distance; don't use a wide-angle lens"
              : "保持適當距離，不用廣角"}
          </li>
          <li>
            {isEn ? "Original files, no filters or colour edits" : "原圖，無濾鏡或調色"}
          </li>
        </ul>
      </div>

      {/* Part 1: Essential angles */}
      <div>
        <h4 className="font-display text-base font-semibold text-ink">
          {isEn ? "01 Essential angles (8 photos)" : "01 必要角度（8 張）"}
        </h4>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {isEn
            ? "One photo per angle, with your cat's head clearly in frame."
            : "每個角度一張，貓貓頭部清楚入鏡。"}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {angles.map((item, i) => (
            <div
              key={i}
              className="aspect-square overflow-hidden rounded-[8px] border border-line/70 bg-mist/20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={132}
                height={132}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Part 2: Bonus photos */}
      <div>
        <h4 className="font-display text-base font-semibold text-ink">
          {isEn ? "02 Bonus photos" : "02 加分相片"}
        </h4>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {isEn
            ? "One front-facing photo that best captures your cat. If your cat has special markings, please photograph them clearly as well."
            : "一張最能代表貓貓的正面照；身上有特別花紋的話，請另外影清楚。"}
        </p>

        <div className="mt-3 grid gap-4 sm:grid-cols-[200px_1fr] sm:items-start">
          <div className="aspect-square overflow-hidden rounded-[12px] border border-line/70 bg-mist/20 sm:w-[200px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/faq/faq-best-front.jpg"
              alt="Best front photo 最佳正面相"
              width={280}
              height={280}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {markings.map((item, i) => (
              <div
                key={i}
                className="aspect-square overflow-hidden rounded-[8px] border border-line/70 bg-mist/20"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  width={132}
                  height={132}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Part 3: Avoid photos */}
      <div>
        <h4 className="font-display text-base font-semibold text-ink">
          {isEn ? "03 Please avoid photos like these" : "03 請避免這類相片"}
        </h4>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {isEn
            ? "These make it harder to recreate the coat colour, outline and expression."
            : "以下情況會令毛色、輪廓及神韻的還原度下降。"}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {avoids.map((item, i) => (
            <div
              key={i}
              className="aspect-square overflow-hidden rounded-[8px] border border-line/70 bg-mist/20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={132}
                height={132}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
