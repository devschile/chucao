# Common pitfalls

- **Invented API:** An unlisted tag is not a Chucao component. Say so, then fall back to a real component or semantic HTML. Check the linked component README for the exact prop, event, or slot name.
- **Wrong event:** Do not treat all components as native controls or assume all emit the same `detail`. For example, `ch-button` emits `chClick`, while `ch-combobox` emits `chFilter` for queries and `chChange` for committed values.
- **Incorrect form wiring:** Put `name` and `value` on the form-associated custom element where supported. Submit with `FormData` and confirm the browser sends the documented value shape.
- **Slots and shadow styling:** Check each README for supported slots. For example, `ch-table` totals use native `<tr>` rows in its `footer` slot. Do not reach into shadow roots or copy token values into CSS.
- **Wrong input type:** Use the component's documented property for typed inputs. For instance, set `ch-combobox` options as an array via a property, not a string attribute.
