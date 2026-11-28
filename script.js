(function () {
  'use strict';

  var form = document.getElementById('signup-form');
  var success = document.getElementById('signup-success');
  var signup = document.getElementById('signup');
  var mobileCta = document.querySelector('.mobile-cta');
  var phone = form.elements.phone;
  var format = form.elements.format;

  // Кнопки с data-format предвыбирают формат в форме
  document.querySelectorAll('[data-format]').forEach(function (link) {
    link.addEventListener('click', function () {
      format.value = link.getAttribute('data-format');
      setError('format', '');
    });
  });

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
    // Отправка в Telegram-бот / CRM будет подключена позже
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  // Прячем мобильную кнопку, когда форма записи на экране
  if ('IntersectionObserver' in window && mobileCta) {
    new IntersectionObserver(function (entries) {
      mobileCta.classList.toggle('is-hidden', entries[0].isIntersecting);
    }).observe(signup);
  }
})();
