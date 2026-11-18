import { useId, useState } from "react";

// Illustrative foot lengths for the prototype, shared by all three models.
const sizes = [
  { eu: 36, cm: 22.5 },
  { eu: 37, cm: 23.2 },
  { eu: 38, cm: 23.8 },
  { eu: 39, cm: 24.5 },
  { eu: 40, cm: 25.2 },
  { eu: 41, cm: 25.8 },
  { eu: 42, cm: 26.5 },
  { eu: 43, cm: 27.2 },
  { eu: 44, cm: 27.8 },
  { eu: 45, cm: 28.5 },
];

export function SizePicker() {
  const name = useId();
  const [selected, select] = useState<number | null>(null);
  return (
    <div className="size-picker">
      <fieldset>
        <legend>Размер EU</legend>
        <div className="size-options">
          {sizes.map(({ eu }) => (
            <label key={eu}>
              <input
                type="radio"
                name={name}
                value={eu}
                checked={selected === eu}
                onChange={() => select(eu)}
              />
              <span>{eu}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <details>
        <summary>Как выбрать размер</summary>
        <p>
          Встаньте на лист бумаги, отметьте пятку и кончик самого длинного
          пальца. Измерьте расстояние между отметками на обеих стопах и сверьте
          большее значение с таблицей.
        </p>
        <table>
          <caption>Демонстрационная размерная сетка</caption>
          <thead>
            <tr>
              <th scope="col">EU</th>
              <th scope="col">Длина стопы, см</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map(({ eu, cm }) => (
              <tr
                key={eu}
                className={eu === selected ? "size-current" : undefined}
              >
                <th scope="row">
                  {eu}
                  {eu === selected && <span aria-label="выбран"> ✓</span>}
                </th>
                <td>{cm.toLocaleString("ru-RU")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
