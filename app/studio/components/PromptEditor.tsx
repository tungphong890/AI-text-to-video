'use client';

interface PromptEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function PromptEditor({
  label,
  value,
  onChange,
  placeholder,
  disabled,
}: PromptEditorProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-300">{label}</label>
      <textarea
        className="w-full rounded-lg border border-gray-600 bg-gray-800 p-3 text-sm text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:outline-none resize-none disabled:opacity-50"
        rows={4}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
      />
    </div>
  );
}
