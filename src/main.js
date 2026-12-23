import { createApp, ref } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import { createPinia, defineStore } from "pinia";
import "./menu.js";
import "./reviews.js";

const endpoint = "https://formspree.io/f/xkjrrplz";
const key = "drupal-coder-contact";
function empty() {
  return { fullname: "", phone: "", email: "", message: "" };
}
function restore() {
  const draft = empty();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const name of Object.keys(draft)) {
      if (typeof saved?.[name] === "string") draft[name] = saved[name];
    }
  } catch {
    /* Браузер может запрещать локальное хранилище. */
  }
  return draft;
}
const useContact = defineStore("contact", {
  state: () => ({
    fields: restore(),
    consent: false,
    pending: false,
    status: "",
    error: false,
    visible: false,
  }),
  actions: {
    async send() {
      if (this.pending) return;
      this.pending = true;
      this.status = "";
      this.error = false;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...this.fields,
            consent: this.consent,
            tariff: this.visible ? router.currentRoute.value.query.plan : "",
          }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        this.status = "Спасибо! Заявка отправлена.";
        this.fields = empty();
        this.consent = false;
      } catch {
        this.error = true;
        this.status =
          "Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.";
      } finally {
        clearTimeout(timeout);
        this.pending = false;
      }
    },
  },
});
const ContactForm = {
  setup() {
    const store = useContact();
    function submit(event) {
      const phone = event.target.elements.phone;
      const count = phone.value.replace(/\D/g, "").length;
      if (count < 10 || count > 15) {
        phone.setCustomValidity("Введите от 10 до 15 цифр");
        phone.reportValidity();
        phone.setCustomValidity("");
        return;
      }
      store.send();
    }
    return { store, submit };
  },
  template: `<form @submit.prevent="submit" @input="store.status=''" :aria-busy="store.pending">
 <input aria-label="Ваше имя" name="fullname" autocomplete="name" v-model.trim="store.fields.fullname" placeholder="Ваше имя" required maxlength="100" pattern=".*\\p{L}.*" title="Введите имя" :disabled="store.pending">
 <input aria-label="Телефон" type="tel" name="phone" autocomplete="tel" v-model.trim="store.fields.phone" placeholder="Телефон" @input="$event.target.setCustomValidity('')" required pattern="[0-9+ \\(\\)\\-]{10,25}" title="Укажите номер с кодом города или страны" :disabled="store.pending">
 <input aria-label="E-mail" type="email" name="email" autocomplete="email" v-model.trim="store.fields.email" placeholder="E-mail" required maxlength="254" pattern=".+@.+[.].+" :disabled="store.pending">
 <textarea aria-label="Ваш комментарий" name="message" v-model="store.fields.message" placeholder="Ваш комментарий" maxlength="4000" :disabled="store.pending"></textarea>
 <label><input type="checkbox" name="consent" v-model="store.consent" required :disabled="store.pending"><span>Отправляя заявку, я даю согласие на <em>обработку своих персональных данных. *</em></span></label>
 <button type="submit" class="btn" :disabled="store.pending">{{store.pending?'Отправка…':'Свяжитесь с нами'}}</button>
 <small>Учебная форма. Используйте только тестовые данные.</small><div role="status" :class="{error:store.error}">{{store.status}}</div></form>`,
};
// Фрагмент URL работает и при размещении в подкаталоге GitHub Pages.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/request", name: "request", component: ContactForm },
    { path: "/:pathMatch(.*)*", component: ContactForm },
  ],
});
const app = createApp({
  components: { ContactForm },
  setup() {
    return { modal: ref(null), store: useContact(), close };
  },
  template: `<ContactForm/><dialog ref="modal" aria-labelledby="modal-title" @cancel.prevent="close" @click.self="close">
 <div><button type="button" class="close" aria-label="Закрыть" @click="close">×</button>
 <h2 id="modal-title">Оставить заявку на поддержку сайта</h2><ContactForm/></div></dialog>`,
});
app.use(createPinia());
app.use(router);
const root = app.mount("#forms");
const store = useContact();
store.$subscribe((mutation, state) => {
  try {
    if (Object.values(state.fields).some(Boolean))
      localStorage.setItem(key, JSON.stringify(state.fields));
    else localStorage.removeItem(key);
  } catch {
    /* Форма работает и без сохранения. */
  }
});
let trigger,
  frame,
  progress = 0;
function close() {
  if (!store.visible) return;
  if (history.state?.fromPlan) router.back();
  else router.replace("/");
}
function animate(open) {
  const panel = root.modal;
  cancelAnimationFrame(frame);
  store.visible = open;
  if (open && !panel.open) {
    panel.showModal();
    panel.querySelector("input").focus({ preventScroll: true });
  }
  const from = progress;
  const box = trigger?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 - innerWidth / 2 : 0;
  const y = box ? box.top + box.height / 2 - innerHeight / 2 : 30;
  const start = performance.now();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tick(now) {
    const t = reduce ? 1 : Math.min(1, Math.max(0, (now - start) / 300));
    progress = from + ((open ? 1 : 0) - from) * (1 - (1 - t) ** 3);
    const remaining = 1 - progress;
    panel.style.opacity = String(progress);
    panel.style.transform =
      "translate(" +
      x * remaining +
      "px," +
      y * remaining +
      "px) scale(" +
      (1 - 0.72 * remaining) +
      ")";
    if (t < 1) frame = requestAnimationFrame(tick);
    else if (!open) {
      panel.close();
      trigger?.focus({ preventScroll: true });
    }
  }
  tick(start);
}
router.afterEach((to) => {
  const open = to.name === "request";
  if (open !== store.visible) animate(open);
});
document.querySelectorAll("[data-plan]").forEach((button) =>
  button.addEventListener("click", () => {
    trigger = button;
    if (!store.pending) store.status = "";
    router.push({
      name: "request",
      query: { plan: button.dataset.plan },
      state: { fromPlan: true },
    });
  }),
);
