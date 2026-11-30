#!/bin/sh
# يعيد بناء كل الموقع بالترتيب الصحيح ثم تمريرات SEO. تشغيل: sh scripts/build_all.sh
cd "$(dirname "$0")/.." || exit 1
for b in home studio business library accounting claude_academy cv ecommerce office meet sx sw extras req map account paths wa quiz museum utils tools_hub; do
  python3 scripts/build_$b.py >/dev/null 2>&1 || echo "FAILED: build_$b"
done
python3 scripts/update_sitemap.py
python3 scripts/merge_invoice.py
python3 scripts/merge_removed.py
python3 scripts/seo_boost.py >/dev/null
python3 scripts/seo_apps.py
python3 scripts/seo_pass.py
python3 scripts/rename_studio.py
python3 scripts/seo_max.py
python3 scripts/seo_security.py
python3 scripts/seo_extra.py
python3 scripts/build_email_seo.py
python3 scripts/update_sitemap.py
python3 scripts/build_site_index.py
