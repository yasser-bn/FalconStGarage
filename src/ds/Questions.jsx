import Icon from "./Icon";

/** Questions as native disclosures: they work before, and without, JavaScript. */
export default function Questions({ items, name }) {
  return (
    <div className="questions">
      {items.map(({ question, answer }, index) => (
        <details key={question} name={name} open={index === 0}>
          <summary><h3>{question}</h3><Icon name="chevron-down" size={20} strokeWidth={1.75} /></summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
