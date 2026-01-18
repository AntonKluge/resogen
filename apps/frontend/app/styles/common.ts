export const commonStyles = {
  container:
    'border-2 border-black rounded-xl shadow-[0_0_15px_rgba(0,0,0,0.2)]',
  panel: 'border-2 border-black rounded-xl p-0.5 mb-2 m-4 bg-transparent',
  iframe:
    'w-full h-full rounded-xl border-2 border-black bg-black min-h-[500px] shadow-[0_0_15px_rgba(0,0,0,0.2)] mt-1',
  editorContainer: 'flex-grow shadow-[0_0_15px_rgba(0,0,0,0.1)]',
  title: 'font-bold text-xl inline-block',
  titleContainer:
    'absolute top-0 left-1 -translate-y-5 bg-white px-1 group border-2 border-black rounded-lg',
} as const;
