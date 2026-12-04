export const faqs = {
  "zh-Hant": [
    {
      q: "價錢多少？",
      a: "常規 HK$4,200。早鳥首 3 位 HK$3,570（需 IG 發文及文字評價）。海外運費與匯款手續費另計。",
    },
    {
      q: "光環多大？",
      a: "短毛約 13 cm；長毛約 15 cm。附畫架與護理蠟。",
    },
    {
      q: "要等多久？",
      a: "每件作品製作約需一個月。",
    },
    {
      q: "有甚麼暫時做不到？",
      a: "張口或特殊表情、頸圈或配件，以及加急訂單，暫時未能接。這是為了確保每一件都有足夠時間做到最好。",
    },
    {
      q: "點樣交收？",
      a: "香港：順豐到付，或南港島線站面交。海外：實報運費，關稅自付。",
    },
    {
      q: "完成後可以修改嗎？",
      a: "收到尾款後，可作最多兩次小修改。結構比例、更換貓咪、頭部方向或光環尺寸的改動，則不屬於小修改。",
    },
  ],
  en: [
    {
      q: "How much?",
      a: "Regular HK$4,200. Early-bird HK$3,570 for the first 3 clients (IG post + written testimonial). Overseas shipping and remittance fees extra.",
    },
    {
      q: "Halo size?",
      a: "Short-hair about 13 cm; long-hair about 15 cm. Stand and protective wax included.",
    },
    {
      q: "How long?",
      a: "Each piece takes about a month to make.",
    },
    {
      q: "What cannot be accepted at this stage?",
      a: "Open-mouth or special expressions, collars or accessories, and rush orders cannot be taken at this time. This ensures every piece has enough time to be made well.",
    },
    {
      q: "Delivery?",
      a: "Hong Kong: SF Express freight collect, or in-person at a South Island Line MTR station. Overseas: actual shipping; duties paid by the client.",
    },
    {
      q: "Can revisions be made upon completion?",
      a: "Up to two minor revisions are allowed after receiving the final balance. Structural proportions, switching cats, changing head orientation, or altering halo size do not count as minor revisions.",
    },
  ],
} as const;

export type FaqLocale = keyof typeof faqs;
