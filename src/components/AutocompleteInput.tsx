import { useEffect, useId, useState } from "react";

export interface AutocompleteOption {
  value: string;
  label: string;
}

interface AutocompleteInputProps {
  id?: string;
  name?: string;
  listId?: string;
  value: string;
  options: readonly AutocompleteOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  className?: string;
}

export function AutocompleteInput({ id, name, listId, value, options, onChange, placeholder, required, maxLength, className }: AutocompleteInputProps) {
  const generatedId = useId().replace(/:/g, "");
  const resolvedOption = options.find(option => option.value === value);
  const [inputValue, setInputValue] = useState(resolvedOption?.label ?? value);
  const [selectedValue, setSelectedValue] = useState(value);
  const resolvedListId = listId ?? `${generatedId}-suggestions`;
  const normalizedInput = inputValue.trim().toLocaleLowerCase();
  const visibleOptions = options
    .filter(option => !normalizedInput || `${option.label} ${option.value}`.toLocaleLowerCase().includes(normalizedInput))
    .slice(0, 10);

  useEffect(() => {
    setInputValue(resolvedOption?.label ?? value);
    setSelectedValue(value);
  }, [resolvedOption?.label, value]);

  function handleChange(nextInput: string) {
    setInputValue(nextInput);
    const normalized = nextInput.trim().toLocaleLowerCase();
    const option = options.find(candidate => candidate.value.toLocaleLowerCase() === normalized || candidate.label.toLocaleLowerCase() === normalized);
    onChange(option?.value ?? nextInput);
    setSelectedValue(option?.value ?? nextInput);
  }

  function handleBlur() {
    onChange(selectedValue || inputValue);
  }

  return <>
    <input
      id={id}
      className={className}
      list={resolvedListId}
      value={inputValue}
      onChange={event => handleChange(event.target.value)}
      onBlur={handleBlur}
      placeholder={placeholder}
      required={required}
      maxLength={maxLength}
    />
    {name && <input type="hidden" name={name} value={selectedValue} />}
    <datalist id={resolvedListId}>{visibleOptions.map(option => <option key={option.value} value={option.label} label={option.value} />)}</datalist>
  </>;
}
