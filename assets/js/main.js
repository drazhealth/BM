(function () {
  const WA_NUMBER = '6073648565';

  // Header state on scroll
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile nav
  const nav = document.getElementById('mainNav');
  const toggle = document.getElementById('navToggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  // Reveal on scroll (staggered within each parent)
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const siblings = [...e.target.parentElement.children].filter(c => c.classList.contains('reveal'));
      e.target.style.transitionDelay = Math.min(siblings.indexOf(e.target), 5) * 80 + 'ms';
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  const staticView = location.search.includes('static');
  document.querySelectorAll('.reveal').forEach(el => staticView ? el.classList.add('in') : io.observe(el));
  if (staticView) document.documentElement.style.setProperty('--static', 1);

  // CBM calculator
  const $ = id => document.getElementById(id);
  const num = id => Math.max(0, parseFloat($(id).value) || 0);
  function calc() {
    const cbm = (num('cL') / 100) * (num('cW') / 100) * (num('cH') / 100) * num('cN');
    const kg = num('cKg') * num('cN');
    $('rCbm').textContent = cbm.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    $('rKg').textContent = kg.toLocaleString('en-US', { maximumFractionDigits: 1 });
    return { cbm, kg };
  }
  ['cL', 'cW', 'cH', 'cN', 'cKg'].forEach(id => $(id).addEventListener('input', calc));
  calc();

  // Request form
  const hints = {
    ship: {
      text: '<b>التفاصيل المطلوبة:</b> مدينة الاستلام والوصول، نوع البضاعة، عدد الطرود، الوزن والأبعاد إن توفرت، وموعد الجاهزية.',
      ph: 'مثال: من بانكوك إلى جدة، مستحضرات عناية، 10 كراتين 50×40×50 سم، 12 كغ للكرتون، جاهزة خلال أسبوع.',
      label: 'شحن بضاعة'
    },
    product: {
      text: '<b>التفاصيل المطلوبة:</b> صورة أو رابط أو وصف، الكمية التقريبية، المواصفات المطلوبة، وهل تريد منتجاً جاهزاً أو بعلامتك الخاصة.',
      ph: 'مثال: سيروم فيتامين C عبوة 30 مل، 2000 قطعة، بعلامتي الخاصة.',
      label: 'البحث عن منتج أو مصنع'
    },
    parts: {
      text: '<b>التفاصيل المطلوبة:</b> رقم القطعة إن توفر، نوع السيارة وموديلها وسنة الصنع، الكمية، وصورة أو قائمة الأصناف.',
      ph: 'مثال: قاعدة محرك، رقم القطعة …، تويوتا هايلكس 2018، 50 قطعة.',
      label: 'قطع غيار'
    }
  };
  const form = $('reqForm');
  const hint = $('typeHint');
  const details = $('fDetails');
  function setType(t) {
    const r = form.querySelector(`input[name="type"][value="${t}"]`);
    if (r) r.checked = true;
    hint.innerHTML = hints[t].text;
    details.placeholder = hints[t].ph;
  }
  form.querySelectorAll('input[name="type"]').forEach(r => r.addEventListener('change', () => setType(r.value)));
  setType('ship');

  // CTA buttons preselect the request type
  document.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => {
    setType(b.dataset.type);
    if (b.id === 'cbmSend' && !details.value.trim()) {
      const { cbm, kg } = calc();
      details.value = `عدد الكراتين: ${num('cN')} — قياس الكرتون: ${num('cL')}×${num('cW')}×${num('cH')} سم — الحجم الإجمالي: ${cbm.toFixed(3)} م³ — الوزن الإجمالي: ${kg} كغ\nمدينة الاستلام: \nمدينة الوصول: \nنوع البضاعة: `;
    }
  }));

  // File label
  const files = $('fFiles');
  files.addEventListener('change', () => {
    const n = files.files.length;
    $('fileLabel').textContent = n ? (n === 1 ? files.files[0].name : `${n} ملفات محددة`) : 'إرفاق صور أو ملف';
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('formError');
    const name = $('fName'), wa = $('fWa');
    [name, wa].forEach(f => f.classList.remove('invalid'));
    const waOk = /^\+?[\d\s\-()]{8,}$/.test(wa.value.trim());
    if (!name.value.trim() || !waOk) {
      if (!name.value.trim()) name.classList.add('invalid');
      if (!waOk) wa.classList.add('invalid');
      err.textContent = 'يرجى كتابة الاسم ورقم واتساب صحيح مع مفتاح الدولة.';
      return;
    }
    err.textContent = '';
    const type = form.querySelector('input[name="type"]:checked').value;
    const fd = new FormData(form);
    const lines = [
      `طلب جديد: ${hints[type].label}`,
      `الاسم: ${fd.get('name')}`,
      fd.get('company') ? `الشركة: ${fd.get('company')}` : null,
      `واتساب: ${fd.get('wa')}`,
      '',
      `التفاصيل:\n${fd.get('details') || '-'}`,
      files.files.length ? `\n(سأرفق ${files.files.length} ملف/صورة في المحادثة)` : null
    ].filter(l => l !== null);
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
})();
