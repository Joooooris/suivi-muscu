// Une rangée de gros boutons "puces" dont un seul est sélectionné à la fois.
// Plus facile à toucher qu'une liste déroulante.

interface Props<T extends string | number> {
  options: { valeur: T; libelle: string }[];
  valeur: T;
  onChange: (valeur: T) => void;
}

export default function ChoixPuces<T extends string | number>({ options, valeur, onChange }: Props<T>) {
  return (
    <div className="puces">
      {options.map((o) => (
        <button
          key={String(o.valeur)}
          type="button"
          className={o.valeur === valeur ? 'puce active' : 'puce'}
          aria-pressed={o.valeur === valeur}
          onClick={() => onChange(o.valeur)}
        >
          {o.libelle}
        </button>
      ))}
    </div>
  );
}
