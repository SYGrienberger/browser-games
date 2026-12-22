# schakelaar

Een schuifje voor aan en uit.

```js
schakelaar(() => inst.geluid, (v) => zet("geluid", v), "Geluid")
```

`lees` geeft de stand, `zet` verandert hem en mag async zijn: het schuifje wacht erop.
