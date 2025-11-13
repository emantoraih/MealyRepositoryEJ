import { useState } from 'react';

interface Tab {
  label: string;
  content: string;
}

interface TabsProps {
  tabs: Tab[];
}

export default function Tabs({ tabs }: TabsProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6 border-b border-white/30">
        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            className={`px-6 py-3 font-bold uppercase transition-colors relative ${
              activeIndex === index
                ? 'text-[var(--accent)]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            {tab.label}
            {activeIndex === index && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]" />
            )}
          </button>
        ))}
      </div>

      <div className="bg-white/90 backdrop-blur-sm rounded-lg p-6 md:p-8 shadow-sm">
        <p className="text-gray-900 leading-relaxed whitespace-pre-line font-medium">
          {tabs[activeIndex].content}
        </p>
      </div>
    </div>
  );
}
