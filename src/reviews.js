/*jslint browser, long, this, unordered, white */
import { createApp } from "vue";
export default Object.freeze(function () {
    const reviews = [
        [
            "logo_0.png",
            "Долгие поиски единственного и неповторимого мастера на многострадальный сайт www.cielparfum.com, который был собран крайне некомпетентным программистом и раз в месяц стабильно грозил погибнуть, привели меня на сайт и, в итоге, к ребятам из Drupal-coder. И вот уже практически полгода как не проходит и дня, чтобы я не поудивлялась и не порадовалась своему везению! Починили все, что не работало - от поиска до отображения меню. Провели редизайн - не отходя от желаемого, но со своими существенными и качественными дополнениями. Осуществили ряд проектов - конкурсы, тесты и тд. А уж мелких починок и доработок - не счесть! И главное - все качественно и быстро (не взирая на не самый “быстрый” тариф). Есть вопросы - замечательный Алексей всегда подскажет, поддержит, отремонтирует и/или просто сделает с нуля. Есть задумка для реализации - замечательный Сергей обсудит и предложит идеальный вариант. Есть проблема - замечательные Надежда и Роман починят, поправят, сделают! Ребята доказали, что эта CMS - мощная и грамотная система управления. Надеюсь, что наше сотрудничество затянется надолго! Спасибо!!!",
            "С уважением, Наталья Сушкова, руководитель Отдела веб-проектов Группы компаний «Си Эль парфюм»"
        ],
        [
            "winamp.png",
            "Команда Drupal Coder вызвала только положительные впечатления!",
            "Нуреев Александр, менеджер проекта Winamp Russian Community"
        ],
        ...[
            "Раньше мы искали переписку по каждой задаче в почте. Теперь открываем один список и видим, что готово и сколько часов осталось.",
            "После обновления каталога на телефонах перестали работать фильтры. Специалисты нашли конфликт модулей и проверили исправление вместе с нами.",
            "Когда мы переезжали на новый сервер, команда заранее развернула копию сайта. Мы успели проверить оформление заказа и оплату до переключения.",
            "В редакции часто меняются сотрудники. Нам записали короткую инструкцию, как публиковать материалы и добавлять фотографии.",
            "Для новой акции понадобилась форма с выбором магазина. Нам показали прототип, а после запуска помогли настроить отчёт по заявкам.",
            "Отдельное спасибо за объяснение отчёта о скорости сайта. Теперь мы знаем, какие изображения замедляют загрузку страниц и как подготовить их к публикации."
        ].map((text) => ["", text, "Пример отзыва для учебного проекта"])
    ];
    createApp({
        data: () => ({ index: 0, start: null, reviews }),
        computed: {
            current() {
                return reviews[this.index];
            }
        },
        methods: {
            shift(n) {
                document.querySelector("#slider").style.minHeight =
                    document.querySelector("#slider").offsetHeight + "px";
                this.index = (this.index + n + reviews.length) % reviews.length;
            },
            swipe(event) {
                if (this.start === null) {
                    return;
                }
                const delta = this.start - event.changedTouches[0].clientX;
                if (Math.abs(delta) > 50) {
                    this.shift(Math.sign(delta));
                }
                this.start = null;
            }
        },
        template: `<blockquote aria-live="polite" @touchstart.passive="start=$event.touches[0].clientX" @touchend="swipe">
 <img v-if="current[0]" :src="'img/'+current[0]" alt=""><p>{{current[1]}}</p>
 <cite>{{current[2]}} <a v-if="index===0" href="https://www.cielparfum.com/">http://www.cielparfum.com/</a></cite>
 </blockquote><div class="controls" @keydown.left.prevent="shift(-1)" @keydown.right.prevent="shift(1)">
 <button type="button" aria-label="Предыдущий отзыв" @click="shift(-1)"></button>
 <div>0{{index+1}}<span> / 0{{reviews.length}}</span></div>
 <button type="button" aria-label="Следующий отзыв" @click="shift(1)"></button></div>`
    }).mount("#slider");

    window.addEventListener("resize", function () {
        document.querySelector("#slider").style.minHeight = "";
    });
});

