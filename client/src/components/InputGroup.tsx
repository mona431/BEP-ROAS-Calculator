import { motion } from "framer-motion";

interface InputGroupProps {
  label: string;
  name: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  highlight?: boolean;
}

export const InputGroup = ({ label, name, value, onChange, highlight = false }: InputGroupProps) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex items-center justify-between group py-1"
  >
    <label 
      className={`text-sm font-medium transition-colors duration-200 cursor-pointer 
      ${highlight ? 'text-indigo-900 font-bold' : 'text-slate-600 group-hover:text-primary'}`}
      htmlFor={name}
    >
      {label}
    </label>
    <div className="relative w-40">
      <input
        id={name}
        type="number"
        name={name}
        value={value === 0 ? '' : value}
        onChange={onChange}
        className={`w-full pl-3 pr-8 py-2.5 text-right border rounded-xl transition-all duration-200 
          focus:ring-2 focus:outline-none text-sm font-mono tracking-tight shadow-sm
          ${highlight 
            ? 'border-indigo-200 bg-indigo-50/50 text-indigo-900 focus:ring-indigo-500/50 font-bold' 
            : 'border-slate-200 bg-white text-slate-800 focus:ring-primary/20 focus:border-primary'}`}
        placeholder="0"
      />
      <span className={`absolute right-3 top-2.5 text-sm select-none transition-colors
        ${highlight ? 'text-indigo-400' : 'text-slate-400'}`}>₩</span>
    </div>
  </motion.div>
);
