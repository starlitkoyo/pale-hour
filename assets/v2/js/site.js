/* PALE HOUR — renewal preview: 共通スクリプト（外部送信・保存なし） */
(function () {
  "use strict";
  var bar = document.querySelector(".preview-bar");
  function setBar() {
    var h = bar ? bar.getBoundingClientRect().bottom : 0;
    document.documentElement.style.setProperty("--bar-h", Math.max(0, h) + "px");
  }
  setBar();
  window.addEventListener("scroll", setBar, { passive: true });
  window.addEventListener("resize", setBar);

  /* モバイルメニュー */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Menu";
      setBar();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        btn.textContent = "Menu";
        btn.focus();
      }
    });
  }

  /* 問い合わせフォーム：
     プレビュー（body[data-mode=preview]）では送信しない。
     本番では旧サイトと同じGoogleフォームへ隠しiframe（gform_sink）経由でPOST。
     種別はGoogleフォームに項目がないので本文の先頭に【種別】として合成する。 */
  var form = document.getElementById("contactForm");
  if (form) {
    var prod = document.body.getAttribute("data-mode") === "prod";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = document.getElementById("formResult");
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (!prod) {
        out.textContent = "プレビューのため送信していません。本番では既存のGoogleフォームに届きます。";
        out.focus();
        return;
      }
      var type = document.getElementById("c-type");
      var body = document.getElementById("c-body");
      body.value = "【種別】" + type.options[type.selectedIndex].text + "\n\n" + body.value.trim();
      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      form.submit();
      form.reset();
      if (window.gtag) window.gtag("event", "contact_submit");
      out.textContent = "送信ありがとうございます。内容を確認のうえ、順にご返信します。お急ぎの場合はメール（info@pale-hour.com）へどうぞ。";
      out.focus();
    });
  }
})();
