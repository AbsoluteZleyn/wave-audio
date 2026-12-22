# Wave | Headphone configurator

[Live demo / Открыть демо](https://velar-trio-lab.vshu2025.chatgpt.site/wave/)

![Wave](media/20.webp)

Accessories and trade-in both affect the final price.

**Try it**  Choose headphones, add a case and apply trade-in credit. Check the final price.

**Scope**  Illustrative pricing. 

**Built with**  React · TypeScript · React · Three.js

## Run locally

Node.js 24 and Python 3.11+. The demo uses Russian UI and fictional data.

```sh
npm ci
npm run build
npm test
python -m http.server 8080 --directory dist
```

Open http://localhost:8080. Publish the contents of dist on a static host. Keep private credentials outside the web build.

## Конфигуратор наушников

Вместе с аксессуарами и обменом меняется конечная цена.

Выберите наушники, добавьте футляр и задайте стоимость старой пары. Проверьте итог в форме.

Предварительный расчёт на тестовых ценах. Данные демонстрационные. Для локального запуска выполните команды выше.
