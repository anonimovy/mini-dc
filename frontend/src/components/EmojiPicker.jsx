import { useState } from "react";

const EMOJIS = ["😀","😂","😎","❤️","👍","🎉","🔥","😢","😡","🙏","🥳","💯"];

export default function EmojiPicker({ onSelect }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setVisible(!visible)}
        className="px-2 py-1 bg-gray-700 rounded hover:bg-gray-600 transition"
      >
        😃
      </button>

      {visible && (
        <div className="absolute bottom-10 left-0 bg-gray-800 text-white p-2 rounded shadow-lg grid grid-cols-6 gap-2 z-50">
          {EMOJIS.map((emoji, idx) => (
            <button
              key={idx}
              className="hover:bg-gray-700 p-1 rounded transition"
              onClick={() => {
                onSelect(emoji);
                setVisible(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
