# Chhaya-Cut ভাব-পোস্ট (100 টি ধারণা-জনক ফেসবুক পোস্ট)

Chhaya-Cut আর্ট স্টাইলে (গ্রাম-বাংলাদেশের ওয়ার্ম স্টাইল: aubergine ink #2B1D33 outline, wall #ECDFCC, lamp #FFC97A, night #27345A, Hind Siliguri বাংলা ফন্ট) বানানো **১০০টি ধারণা-জনক ফেসবুক পোস্ট ইমেজ** — প্রতিটিতে চরিত্রের emotion + interaction, কথোপকথন বুবল, বড় হেডিং এবং CTA।

## কী আছে এখানে
- `posts/` — ১০০টি রেডি-টু-পোস্ট PNG (1080×1350, ৪:৫)
- `src/content.js` — ১০০টি ধারণার ডেটা (headline / bubble / চরিত্র / emotion / দৃশ্য)
- `src/scene.js` — Chhaya-Cut SVG দৃশ্য জেনারেটর (রুম + চরিত্র + বুবল + কার্ড)
- `render.mjs` — রেন্ডার স্ক্রিপ্ট (SVG → PNG, sharp দিয়ে)
- `fonts/` — Hind Siliguri ফন্ট (বাংলা)
- `.github/workflows/render.yml` — GitHub Actions: নিজের মেশিনে না বসে রিমোটে রেন্ডার

## পুনরায় রেন্ডার করতে
```bash
npm install
npm run render            # সব ১০০টি
node render.mjs 1 10      # নির্দিষ্ট রেঞ্জ
```

## GitHub Actions (রিমোট রেন্ডার)
`.github/workflows/render.yml` আপনার `src/content.js` বা `src/scene.js` বদলালে স্বয়ংক্রিয়ভাবে `posts/` আপডেট করে কমিট করে। বায়ু চালাতে: GitHub এ Actions খুলে "Render posts" → Run workflow।

## নতুন ধারণা যোগ করতে
`src/content.js` এ `IDEAS` এ array-তে নতুন entry যোগ করুন:
```js
{ id: 101, pillar: "life", headline: "হেডিং...", bubble: "বুবলের কথা...",
  who: "amina", to: "dadi", eSpk: "happy", eLst: "surprised", scene: "night" }
```
তারপর `node render.mjs 101 101` দিয়ে রেন্ডার করুন।

## স্টাইল নির্দেশাবলী (Chhaya-Cut)
- এক রঙের অুটলাইন: aubergine ink #2B1D33
- প্যালেট: wall #ECDFCC, floor #B98A5C, night #27345A, lamp #FFC97A, teal #2F7F7A, mustard #E3A83B, plum #A14F63, sage #7F9A55
- চরিত্র: বড় গোল মুখ, রোদ-আভা বা বুকের কালো, গ্রাম-বাংলাদেশ পোশাক (orna, saree, kameez, lungi, gamcha)
- ফন্ট: Hind Siliguri (বাংলা + ল্যাটিন)
