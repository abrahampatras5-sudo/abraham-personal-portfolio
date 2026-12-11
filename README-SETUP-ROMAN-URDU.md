# Personal Portfolio + Admin System — Setup Guide (Roman Urdu)

## Package mein kya hai?
- Public multi-page website: Home, About, Services, Portfolio, Reviews, Order.
- Private admin dashboard: Orders, Services, Portfolio projects, Reviews, Website settings.
- Admin username/password login (Netlify Function + Supabase Auth).
- PKR aur USD pricing fields.
- Multiple portfolio image upload (storage quota ke mutabiq).
- Customer order database aur WhatsApp handoff.
- Supabase database schema aur Netlify deploy config.

## Zaroori baat
Yeh complete deployable starter implementation hai, lekin aapke Supabase/Netlify accounts ke baghair live database, admin login, image storage aur order inbox activate nahi ho sakte. Pehle neeche ke setup steps complete karein.

## Step 1 — Supabase project
1. https://supabase.com par free account banayein.
2. New project create karein, database password safe jagah save karein.
3. Project ke SQL Editor mein `supabase/schema.sql` ka poora code paste karke Run karein.
4. Authentication > Providers mein Email provider enabled rakhein.
5. Authentication settings mein public sign-ups disable karein.
6. Authentication > Users se apna admin user create karein. Email/password use karein. Is user ko sirf aap control karein.
7. Project Settings > API se Project URL aur anon/public key copy karein.
8. `assets/config.js` mein `SUPABASE_URL` aur `SUPABASE_ANON_KEY` replace karein.
9. `assets/config.js` mein WhatsApp number international digits ke saath likhein, misal: `923001234567` (apna actual number).

## Step 2 — Netlify
1. https://netlify.com par login karein.
2. Is ZIP ko extract karein.
3. Folder ko GitHub repository mein upload karein, phir Netlify mein Add new site > Import from Git.
   - Ya Netlify CLI se deploy karein. Is project mein Netlify Function hai, is liye simple drag-and-drop deploy ke bajaye Git/CLI use karein.
4. Netlify Site configuration > Environment variables mein yeh variables add karein:
   - `SUPABASE_URL` = Supabase Project URL
   - `SUPABASE_ANON_KEY` = Supabase anon/public key
   - `ADMIN_USERNAME` = apna private login username
   - `ADMIN_EMAIL` = wahi admin email jo Supabase Auth mein banaya
5. Deploy site.
6. Admin login password wahi hoga jo aapne Supabase Auth user banate waqt set kiya tha. Password website files mein save nahi hota.
7. `https://YOUR-SITE.netlify.app/admin/` open karke login karein.

## Step 3 — Website manage karna
- Admin > Services: services add/edit/delete; PKR aur USD price set karein.
- Admin > Portfolio: category select karein, multiple images choose karein, publish karein.
- Admin > Reviews: customer name, rating, review add karein.
- Admin > Website Settings: homepage intro, about text, contact details, WhatsApp number aur social links update karein.
- Admin > Orders: customer orders dekhein aur status update karein.

## WhatsApp order behavior
Customer form submit karta hai to pehle order Supabase database mein save hota hai. Uske baad customer ke browser/device par WhatsApp chat khulti hai aur order summary prefilled hoti hai. Customer ko WhatsApp mein Send press karna hota hai. Yeh normal wa.me flow hai; bina WhatsApp Business API setup ke website background mein aapko automatic message push nahi kar sakti.

## Security notes (zaroor parhein)
- Admin sign-up public ke liye disable rakhein.
- `SUPABASE_SERVICE_ROLE_KEY` kabhi browser config ya public repo mein mat daalein.
- Supabase anon key public browser config mein hona normal hai; RLS policies data protection provide karti hain.
- Is starter mein authenticated users ko admin tables par write access milta hai. Is liye Supabase project mein sirf aapka admin Auth user create karein, public sign-ups disable rakhein, aur admin credentials share na karein.
- Production ke liye MFA, rate limiting, spam protection/CAPTCHA aur scheduled backups enable karna recommended hai.
- Portfolio upload limit code mein fixed image count nahi; lekin Supabase free storage/bandwidth aur per-file cap apply hoti hai. SQL mein sample per-file cap 10 MB hai; dashboard mein change kar sakte hain.
- Customer attachments private bucket mein save hote hain; admin ke liye private-file signed URL viewer ko next iteration mein add karna chahiye. Order records and attachment paths are stored.

## Customization before public launch
- `Personal Name` ko apne display name se replace karein.
- `PN` initials/logo text update karein.
- Real project images add karein. Demo placeholders ko apne completed work ke taur par present na karein.
- Service descriptions, rates, contact email aur WhatsApp number verify karein.
- Website ko mobile aur desktop par test karein.
