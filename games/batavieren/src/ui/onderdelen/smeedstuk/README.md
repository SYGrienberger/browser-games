# smeedstuk

Een ding dat onder handen genomen wordt: gereedschap slaat erop, en daarna zie je groot wat er beter werd.

```js
const A = smeedstuk({ beeld: canvas, gereedschap: "hamer", naam: "Gladius", kleur: "#e4dcc6" });
A.slag(["#fff", "#ffd84a"], 0);                       // een klap met vonken; de tweede en derde zijn harder
A.af({ beeld, kleur: "#ffe0a0", van: "Lv 3", naar: "Lv 4", regels: [["schade", "20–32", "22–35"]], extra: "Hij glanst nu!" });
```

Het hoort in een `menukaart` (`schermen/winkel/smeedkaart.js`). Getallen vergelijken zonder dit moment: `stattabel`.
