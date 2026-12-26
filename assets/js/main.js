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
  const EN = document.documentElement.lang === 'en';
  const T = EN ? {
    err: 'Please enter your name and a valid WhatsApp number with country code.',
    noFile: 'Attach photos or a file',
    nFiles: n => `${n} files selected`,
    cbm: (n, l, w, h, c, k) => `Cartons: ${n} — Carton size: ${l}×${w}×${h} cm — Total volume: ${c} m³ — Total weight: ${k} kg\nPickup city: \nDestination city: \nType of goods: `,
    msg: { head: 'New request', name: 'Name', company: 'Company', wa: 'WhatsApp', details: 'Details', files: n => `(I will attach ${n} file(s)/photo(s) in the chat)` }
  } : {
    err: 'يرجى كتابة الاسم ورقم واتساب صحيح مع مفتاح الدولة.',
    noFile: 'إرفاق صور أو ملف',
    nFiles: n => `${n} ملفات محددة`,
    cbm: (n, l, w, h, c, k) => `عدد الكراتين: ${n} — قياس الكرتون: ${l}×${w}×${h} سم — الحجم الإجمالي: ${c} م³ — الوزن الإجمالي: ${k} كغ\nمدينة الاستلام: \nمدينة الوصول: \nنوع البضاعة: `,
    msg: { head: 'طلب جديد', name: 'الاسم', company: 'الشركة', wa: 'واتساب', details: 'التفاصيل', files: n => `(سأرفق ${n} ملف/صورة في المحادثة)` }
  };
  const hints = EN ? {
    ship: {
      text: '<b>Details needed:</b> pickup and destination cities, type of goods, number of packages, weight and dimensions if available, and ready date.',
      ph: 'e.g. Bangkok to Jeddah, care products, 10 cartons 50×40×50 cm, 12 kg each, ready in one week.',
      label: 'Ship goods'
    },
    product: {
      text: '<b>Details needed:</b> photo, link or description, approximate quantity, required specifications, and whether you want a ready-made product or your own brand.',
      ph: 'e.g. Vitamin C serum, 30 ml bottle, 2,000 units, under my own brand.',
      label: 'Product or factory search'
    },
    parts: {
      text: '<b>Details needed:</b> part number if available, vehicle make, model and year, quantity, and a photo or list of items.',
      ph: 'e.g. Engine mount, part no. …, Toyota Hilux 2018, 50 pcs.',
      label: 'Auto parts'
    }
  } : {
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
      details.value = T.cbm(num('cN'), num('cL'), num('cW'), num('cH'), cbm.toFixed(3), kg);
    }
  }));

  // File label
  const files = $('fFiles');
  files.addEventListener('change', () => {
    const n = files.files.length;
    $('fileLabel').textContent = n ? (n === 1 ? files.files[0].name : T.nFiles(n)) : T.noFile;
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
      err.textContent = T.err;
      return;
    }
    err.textContent = '';
    const type = form.querySelector('input[name="type"]:checked').value;
    const fd = new FormData(form);
    const lines = [
      `${T.msg.head}: ${hints[type].label}`,
      `${T.msg.name}: ${fd.get('name')}`,
      fd.get('company') ? `${T.msg.company}: ${fd.get('company')}` : null,
      `${T.msg.wa}: ${fd.get('wa')}`,
      '',
      `${T.msg.details}:\n${fd.get('details') || '-'}`,
      files.files.length ? `\n${T.msg.files(files.files.length)}` : null
    ].filter(l => l !== null);
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
})();
