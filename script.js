(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Phone preview ---------- */
  const screens = {
    shop:     { name: 'Your Shop',    title: 'New in store',             items: ['New arrivals', 'Best sellers', 'Track my order'],     cta: 'Add to cart',      toast: 'New order placed' },
    coaching: { name: 'Your Classes', title: 'Learn with confidence',    items: ['Courses', 'Batch timings', 'Study material'],         cta: 'Enrol now',        toast: 'New student enrolled' },
    clinic:   { name: 'Your Clinic',  title: 'Care when you need it',    items: ['Our doctors', 'Clinic timings', 'Patient information'], cta: 'Book a visit',   toast: 'New visit booked' },
    bakery:   { name: 'Your Bakery',  title: 'Baked fresh every day',    items: ['Birthday cakes', 'Cupcakes', 'Breads'],               cta: 'Order a cake',     toast: 'New cake order' },
    salon:    { name: 'Your Salon',   title: 'Look your best today',     items: ['Haircut', 'Bridal styling', 'Hair spa'],              cta: 'Book appointment', toast: 'New booking received' },
    nails:    { name: 'Your Studio',  title: 'Fresh sets, made for you', items: ['Gel polish', 'Nail extensions', 'Custom art'],        cta: 'Pick a time',      toast: 'New appointment' },
  };
  const keys = Object.keys(screens);
  const stage = $('.stage'), app = $('#app'), toast = $('#toast'), chips = $$('.chips button');
  let current = 'shop', swap;

  function show(key) {
    if (key === current) return;
    current = key;
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.key === key));
    app.classList.add('out');
    clearTimeout(swap);
    swap = setTimeout(() => {
      const s = screens[key];
      stage.dataset.key = key;
      $('.app-bar b', app).textContent = s.name;
      $('.app-title', app).textContent = s.title;
      $('.app-btn', app).textContent = s.cta;
      $('.app-art use', app).setAttribute('href', '#art-' + key);
      $$('li', app).forEach((li, i) => { li.textContent = s.items[i]; });
      toast.textContent = s.toast;
      app.classList.remove('out');
      app.classList.add('in');
      toast.classList.remove('pop');
      void app.offsetWidth; // restart the animations
      app.classList.remove('in');
      toast.classList.add('pop');
    }, calm ? 0 : 220);
  }

  // Cycles by itself until the visitor picks a business
  const auto = calm ? null : setInterval(() => {
    if (!document.hidden) show(keys[(keys.indexOf(current) + 1) % keys.length]);
  }, 3600);
  chips.forEach(c => c.addEventListener('click', () => { clearInterval(auto); show(c.dataset.key); }));

  if (!calm && matchMedia('(hover: hover)').matches) {
    const phone = $('.phone');
    $('.hero').addEventListener('pointermove', e => {
      phone.style.setProperty('--ry', (e.clientX / innerWidth - .5) * 26 + 'deg');
      phone.style.setProperty('--rx', (.5 - e.clientY / innerHeight) * 16 + 'deg');
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const seen = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--wait', i * 0.08 + 's');
      e.target.classList.add('seen');
      seen.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  $$('.rise').forEach(el => seen.observe(el));

  /* ---------- Gmail link ---------- */
  // Phones open their mail app; computers open Gmail in the browser
  if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
    $$('a[href*="mail.google.com"]').forEach(mail => {
      const q = new URL(mail.href).searchParams;
      mail.href = 'mailto:' + q.get('to') + '?subject=' + encodeURIComponent(q.get('su')) + '&body=' + encodeURIComponent(q.get('body'));
      mail.removeAttribute('target');
    });
  }

  /* ---------- Inquiry form (switched off, see index.html) ----------
  const form = $('#form'), status = $('#status'), button = $('button', form);

  $$('[data-business]').forEach(a => a.addEventListener('click', () => {
    form.elements.business.value = a.dataset.business;
  }));

  function say(text, type, link) {
    status.className = 'status full ' + type;
    status.textContent = text;
    if (link) {
      const a = document.createElement('a');
      a.href = link; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Send it on WhatsApp instead';
      status.append(' ', a);
    }
  }

  function whatsapp(d) {
    const lines = ['Hi Snyovate, I have an inquiry.', 'Name: ' + d.get('name'), 'Phone: ' + d.get('phone'),
      'Business: ' + d.get('business'), 'Need: ' + d.get('need')];
    if (d.get('email')) lines.push('Email: ' + d.get('email'));
    if (d.get('message')) lines.push(d.get('message'));
    return 'https://wa.me/919607264203?text=' + encodeURIComponent(lines.join('\n'));
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);

    // Email needs a web server, so it can't work from a file opened on your computer
    if (location.protocol === 'file:') {
      say('This is a preview, so the email was not sent. It will work once the site is on your hosting.', 'bad', whatsapp(data));
      return;
    }

    button.disabled = true;
    button.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: data });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error);
      form.reset();
      say('Thanks! Your inquiry has been sent. We\'ll be in touch soon.', 'ok');
    } catch {
      say('Your inquiry could not be sent. Please try again.', 'bad', whatsapp(data));
    } finally {
      button.disabled = false;
      button.textContent = 'Send inquiry';
    }
  });
  */
})();
