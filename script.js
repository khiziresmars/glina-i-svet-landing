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

  // Оплата подарочного сертификата картой (виджет CloudPayments)
  // ВНИМАНИЕ: перед запуском указать publicId из личного кабинета CloudPayments
  // (Сайты → Настройки) и сверить номиналы в index.html с реальными ценами студии.
  var PAYMENT = {
    publicId: '', // TODO: например 'pk_0123456789abcdef'; пока пусто — оплата отключена
    widgetSrc: 'https://widget.cloudpayments.ru/bundles/cloudpayments.js',
    minAmount: 1000,
    maxAmount: 50000
  };

  var giftForm = document.getElementById('gift-form');
  if (giftForm) {
    var giftSuccess = document.getElementById('gift-success');
    var amountField = document.getElementById('gift-amount-field');
    var amountInput = giftForm.elements.amount;
    var giftTotal = giftForm.querySelector('[data-gift-total]');
    var giftButton = giftForm.querySelector('button[type="submit"]');
    var widgetPromise = null;

    var setGiftError = function (name, message) {
      var el = giftForm.querySelector('.error[data-for="' + name + '"]');
      var field = giftForm.elements[name];
      if (el) el.textContent = message;
      if (field && field.setAttribute) {
        if (message) field.setAttribute('aria-invalid', 'true');
        else field.removeAttribute('aria-invalid');
      }
    };

    var selectedNominal = function () {
      return giftForm.querySelector('input[name="nominal"]:checked');
    };

    var currentAmount = function () {
      var nominal = selectedNominal();
      var value = nominal.value === 'custom' ? amountInput.value : nominal.value;
      return Math.round(Number(value)) || 0;
    };

    var rub = function (n) {
      return n.toLocaleString('ru-RU') + ' ₽';
    };

    var updateGift = function () {
      var custom = selectedNominal().value === 'custom';
      amountField.hidden = !custom;
      if (!custom) setGiftError('amount', '');
      var amount = currentAmount();
      giftTotal.textContent = amount ? rub(amount) : '';
    };

    giftForm.querySelectorAll('input[name="nominal"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        updateGift();
        if (radio.value === 'custom') amountInput.focus();
      });
    });
    amountInput.addEventListener('input', function () {
      amountInput.value = amountInput.value.replace(/\D/g, '').slice(0, 6);
      setGiftError('amount', '');
      updateGift();
    });

    var validateGift = function () {
      var ok = true;
      var amount = currentAmount();

      if (selectedNominal().value === 'custom' &&
          (amount < PAYMENT.minAmount || amount > PAYMENT.maxAmount)) {
        setGiftError('amount', 'Укажите сумму от ' + rub(PAYMENT.minAmount) + ' до ' + rub(PAYMENT.maxAmount));
        ok = false;
      } else setGiftError('amount', '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(giftForm.elements.email.value.trim())) {
        setGiftError('email', 'Укажите e-mail — на него придёт сертификат');
        ok = false;
      } else setGiftError('email', '');

      if (!giftForm.elements.consent.checked) {
        setGiftError('consent', 'Нужно согласие с офертой, чтобы перейти к оплате');
        ok = false;
      } else setGiftError('consent', '');

      return ok;
    };

    // Скрипт виджета грузим только при первой оплате — не тормозит загрузку страницы
    var loadWidget = function () {
      if (window.cp) return Promise.resolve(window.cp);
      if (widgetPromise) return widgetPromise;
      widgetPromise = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = PAYMENT.widgetSrc;
        script.async = true;
        script.onload = function () { window.cp ? resolve(window.cp) : reject(); };
        script.onerror = function () { widgetPromise = null; reject(); };
        document.head.appendChild(script);
      });
      return widgetPromise;
    };

    giftForm.addEventListener('submit', function (e) {
      e.preventDefault();
      setGiftError('payment', '');
      if (!validateGift()) {
        var firstInvalid = giftForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (!PAYMENT.publicId) {
        setGiftError('payment', 'Онлайн-оплата скоро заработает. Пока напишите нам в Telegram — оформим сертификат вручную.');
        return;
      }

      var amount = currentAmount();
      var email = giftForm.elements.email.value.trim();
      var recipient = giftForm.elements.recipient.value.trim();
      var title = selectedNominal().getAttribute('data-title');
      var invoiceId = 'GIFT-' + Date.now().toString(36).toUpperCase();

      giftButton.disabled = true;
      loadWidget().then(function (cp) {
        var widget = new cp.CloudPayments({ language: 'ru-RU' });
        widget.pay('charge', {
          publicId: PAYMENT.publicId,
          description: 'Подарочный сертификат «Глина и Свет»: ' + title + ', ' + rub(amount),
          amount: amount,
          currency: 'RUB',
          invoiceId: invoiceId,
          accountId: email,
          email: email,
          skin: 'classic',
          data: {
            product: 'gift-certificate',
            nominal: title,
            recipient: recipient
          }
        }, {
          onSuccess: function () {
            giftSuccess.querySelector('[data-gift-email]').textContent = email;
            giftForm.hidden = true;
            giftSuccess.hidden = false;
            giftSuccess.focus();
          },
          onFail: function (reason) {
            // Пользователь просто закрыл окно — это не ошибка
            if (reason !== 'User has cancelled') {
              setGiftError('payment', 'Платёж не прошёл. Попробуйте ещё раз или другой картой.');
            }
          },
          onComplete: function () {
            giftButton.disabled = false;
          }
        });
      }).catch(function () {
        giftButton.disabled = false;
        setGiftError('payment', 'Не удалось открыть окно оплаты. Проверьте интернет и попробуйте ещё раз.');
      });
    });

    updateGift();
  }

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
