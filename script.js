(function () {
  'use strict';

  var form = document.getElementById('signup-form');
  var success = document.getElementById('signup-success');
  var signup = document.getElementById('signup');
  var mobileCta = document.querySelector('.mobile-cta');
  var phone = form.elements.phone;
  var format = form.elements.format;

  // Все ссылки на #signup ведут к форме: если заявка уже отправлена,
  // снова показываем форму вместо сообщения «Спасибо»
  document.querySelectorAll('a[href="#signup"]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (form.hidden) {
        success.hidden = true;
        form.hidden = false;
      }
    });
  });

  // Кнопки с data-format предвыбирают формат в форме
  document.querySelectorAll('[data-format]').forEach(function (link) {
    link.addEventListener('click', function () {
      format.value = link.getAttribute('data-format');
      setError('format', '');
    });
  });

  // Квиз «Какой мастер-класс вам подойдёт»
  var quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    // ВНИМАНИЕ: цены условные — заменить на реальные цены студии.
    var quizFormats = {
      lepka: {
        title: 'Лепка руками',
        why: 'Самый спокойный и медитативный вариант.',
        duration: '2 часа',
        items: '1–2 изделия (тарелка, пиала, подставка)',
        price: '2 500 ₽', // TODO: заменить на реальную цену
        format: 'Лепка'
      },
      krug: {
        title: 'Гончарный круг',
        why: 'Немного азарта и тот самый «эффект из фильмов». Самый популярный формат.',
        duration: '3 часа',
        items: '1–2 чашки или пиалы',
        price: '3 500 ₽', // TODO: заменить на реальную цену
        format: 'Гончарный круг'
      }
    };

    var steps = quiz.querySelectorAll('[data-step]');
    var result = quiz.querySelector('[data-quiz-result]');
    var answers = [];

    function showStep(index) {
      steps.forEach(function (step, i) { step.hidden = i !== index; });
      result.hidden = true;
      steps[index].focus();
    }

    function showResult() {
      // Первый вопрос весит больше; при равенстве решает он же
      var score = 0;
      answers.forEach(function (a, i) {
        var weight = i === 0 ? 2 : 1;
        if (a === 'krug') score += weight;
        if (a === 'lepka') score -= weight;
      });
      var key = score > 0 ? 'krug' : score < 0 ? 'lepka' : answers[0];
      var data = quizFormats[key];

      result.querySelector('[data-result="title"]').textContent = data.title;
      result.querySelector('[data-result="why"]').textContent = data.why;
      result.querySelector('[data-result="duration"]').textContent = data.duration;
      result.querySelector('[data-result="items"]').textContent = data.items;
      result.querySelector('[data-result="price"]').textContent = data.price;
      result.querySelector('[data-result="cta"]').setAttribute('data-format', data.format);

      steps.forEach(function (step) { step.hidden = true; });
      result.hidden = false;
      result.focus();
    }

    steps.forEach(function (step, i) {
      step.querySelectorAll('[data-answer]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          answers[i] = btn.getAttribute('data-answer');
          if (i < steps.length - 1) showStep(i + 1);
          else showResult();
        });
      });
    });

    quiz.querySelector('[data-quiz-restart]').addEventListener('click', function () {
      answers = [];
      showStep(0);
    });
  }

  // Маска телефона: +7 (XXX) XXX-XX-XX
  function formatPhone(value) {
    var digits = value.replace(/\D/g, '');
    if (value.indexOf('+7') === 0) {
      digits = digits.slice(1); // уже есть код страны
    } else if (digits.length === 11 && /^[78]/.test(digits)) {
      digits = digits.slice(1); // вставили номер вида 8XXXXXXXXXX
    }
    digits = digits.slice(0, 10);

    var out = '+7';
    if (digits.length > 0) out += ' (' + digits.slice(0, 3);
    if (digits.length >= 3) out += ')';
    if (digits.length > 3) out += ' ' + digits.slice(3, 6);
    if (digits.length > 6) out += '-' + digits.slice(6, 8);
    if (digits.length > 8) out += '-' + digits.slice(8, 10);
    return out;
  }

  phone.addEventListener('focus', function () {
    if (!phone.value) phone.value = '+7';
    // курсор в конец, чтобы ввод шёл после +7
    setTimeout(function () {
      var end = phone.value.length;
      phone.setSelectionRange(end, end);
    }, 0);
  });

  phone.addEventListener('input', function () {
    phone.value = formatPhone(phone.value);
  });

  phone.addEventListener('blur', function () {
    if (phone.value === '+7') phone.value = '';
  });

  // Валидация
  function setError(name, message) {
    var el = form.querySelector('.error[data-for="' + name + '"]');
    var field = form.elements[name];
    if (el) el.textContent = message;
    if (field) {
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var ok = true;

    if (!form.elements.name.value.trim()) {
      setError('name', 'Пожалуйста, укажите имя');
      ok = false;
    } else setError('name', '');

    if (phone.value.replace(/\D/g, '').length !== 11) {
      setError('phone', 'Укажите номер полностью: +7 и 10 цифр');
      ok = false;
    } else setError('phone', '');

    if (!format.value) {
      setError('format', 'Выберите формат');
      ok = false;
    } else setError('format', '');

    if (!form.elements.consent.checked) {
      setError('consent', 'Нужно ваше согласие, чтобы мы могли связаться');
      ok = false;
    } else setError('consent', '');

    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) {
      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    // Открываем черновик письма с данными заявки; сами ничего не отправляем
    var body = [
      'Имя: ' + form.elements.name.value.trim(),
      'Телефон: ' + phone.value,
      'Формат: ' + format.value,
      'Желаемая дата: ' + (form.elements.date.value.trim() || '—')
    ].join('\n');
    window.location.href = 'mailto:zapis@glina-i-svet.example' +
      '?subject=' + encodeURIComponent('Заявка на мастер-класс') +
      '&body=' + encodeURIComponent(body);

    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  // Мягкое проявление блоков при прокрутке, один раз (без JS всё видно сразу)
  if ('IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var revealItems = document.querySelectorAll('.section:not(.hero) > .container > :not(.success)');
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    revealItems.forEach(function (el) {
      el.classList.add('reveal');
      revealer.observe(el);
    });
    document.documentElement.classList.add('reveal-ready');
  }

  // Прячем мобильную кнопку, когда форма записи на экране
  if ('IntersectionObserver' in window && mobileCta) {
    new IntersectionObserver(function (entries) {
      mobileCta.classList.toggle('is-hidden', entries[0].isIntersecting);
    }).observe(signup);
  }
})();
