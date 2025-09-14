export const Spinner = () => {
  return (
    <div className="flex justify-center items-center p-8">
      <div data-testid="spinner" className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-600"></div>
    </div>
  );
};
