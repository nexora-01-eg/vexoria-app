# Vexoria · System 01

نظام مكافحة التسويف: خمس دروس باللهجة المصرية، مقدمة فيديو، واختبار من عشرة أسئلة. محتوى الدروس والاختبار موجود في `content.js`. التطبيق يشتغل من GitHub Pages أو من أي خادم ملفات ثابتة بدون بناء أو حزم JavaScript.

- `index.html` مقدمة الصفحة ونقطة الدخول
- `style.css` تصميم الواجهات وتدرّج الخطوط والحركة
- `app.js` الشاشات والاختبار والحفظ على نفس المتصفح
- `content.js` الدروس والأسئلة وشرح الاختيارات
- `fonts.css` الخطوط المحلية وتراخيصها

التقدّم بيتحفظ في `localStorage` على نفس الجهاز والمتصفح، مش على حساب. التطبيق ما بيجمعش بيانات ومفيش تسجيل دخول أو دفع.

## Design choices

- `ui-craft`: the black and gold portrait plate is the visual signature; primary and secondary actions have distinct treatments and keyboard focus.
- `design-laws`: one main task at a time, a connected lesson map, clear progress, and a resume point.
- `typography-expert`: Nastaliq for Arabic, Cormorant for Latin display text, Inter for Latin labels and numbers. Font files are bundled; no remote font request.
- `color-palette` and `brand-identity`: black/cream/gold UI, blue for the instructional verb in the caption and red for the important reveal. Correctness is also written out, not shown by color alone.
- `gsap-scrolltrigger`: short, one-time reveals below the fold via IntersectionObserver, native scrolling, no GSAP dependency or scroll interception. Reduced motion is respected.
- `retention-reel`: the provided short keeps its original cuts; the app gives it a single entry point with no autoplay and provides the introduction in text.
- `copywriting-skill`: one practical promise and one start button; concrete, task-based explanations without unsupported claims.
